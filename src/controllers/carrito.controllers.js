import { isValidObjectId } from "mongoose";
import Carrito from "../models/carrito.model.js";
import Producto from "../models/producto.model.js";


const buscarOCrearCarrito = async (usuarioId) => {
  let carrito = await Carrito.findOne({ usuario: usuarioId });

  if (!carrito) {
    carrito = new Carrito({ usuario: usuarioId, items: [] });
    await carrito.save();
  }

  return carrito;
};

const obtenerModeloProducto = async () => {
  const { default: Producto } = await import("../models/producto.model.js");
  return Producto;
};

export const obtenerCarrito = async (req, res) => {
  try {
    const carrito = await buscarOCrearCarrito(req.user.id);
    await obtenerModeloProducto();
    await carrito.populate("items.producto", "nombreProducto precio imagen");

    res.status(200).json(carrito);
  } catch (error) {
    res.status(500).json({
      mensaje: "Error al obtener el carrito",
      error: error.message,
    });
  }
};

export const vaciarCarrito = async (req, res) => {
  try {
    const carrito = await buscarOCrearCarrito(req.user.id);
    carrito.items = [];
    await carrito.save();

    res.status(200).json({
      mensaje: "Carrito vaciado correctamente",
      carrito,
    });
  } catch (error) {
    res.status(500).json({
      mensaje: "Error al vaciar el carrito",
      error: error.message,
    });
  }
};

export const eliminarProductoDelCarrito = async (req, res) => {
  try {
    const { productoId } = req.params;

    if (!isValidObjectId(productoId)) {
      return res.status(400).json({ mensaje: "ID de producto inválido" });
    }

    const carrito = await Carrito.findOne({ usuario: req.user.id });

    if (!carrito) {
      return res.status(404).json({ mensaje: "Carrito no encontrado" });
    }

    const indice = carrito.items.findIndex(
      (item) => item.producto.toString() === String(productoId)
    );

    if (indice === -1) {
      return res
        .status(404)
        .json({ mensaje: "El carrito esta vacio" });
    }

    carrito.items.splice(indice, 1);
    await carrito.save();
    await carrito.populate("items.producto", "nombreProducto precio imagen");

    res.status(200).json(carrito);
  } catch (error) {
    res.status(500).json({
      mensaje: "Error al eliminar el producto del carrito",
      error: error.message,
    });
  }
};

export const restarUnidadDelCarrito = async (req, res) => {
  try {
    const { productoId } = req.params;

    if (!isValidObjectId(productoId)) {
      return res.status(400).json({ mensaje: "ID de producto inválido" });
    }

    const carrito = await Carrito.findOne({ usuario: req.user.id });

    if (!carrito) {
      return res.status(404).json({ mensaje: "Carrito no encontrado" });
    }

    const indice = carrito.items.findIndex(
      (item) => item.producto.toString() === String(productoId)
    );

    if (indice === -1) {
      return res
        .status(404)
        .json({ mensaje: "El producto no está en el carrito" });
    }

    if (carrito.items[indice].cantidad > 1) {
      carrito.items[indice].cantidad -= 1;
    } else {
      carrito.items.splice(indice, 1);
    }

    await carrito.save();
    await carrito.populate("items.producto", "nombreProducto precio imagen");

    res.status(200).json(carrito);
  } catch (error) {
    res.status(500).json({
      mensaje: "Error al restar una unidad del carrito",
      error: error.message,
    });
  }
};

export const agregarAlCarrito = async (req, res) => {
  try {
    const { productoId, cantidad = 1 } = req.body;

    const Producto = await obtenerModeloProducto();
    const producto = await Producto.findById(productoId);

    if (!producto || !isValidObjectId(productoId)) {
      return res.status(400).json({ mensaje: "producto no encontrado" });
    }


    const cantidadNormalizada= Number(cantidad);
    if(!Number.isInteger(cantidadNormalizada)|| cantidadNormalizada < 1) {
      return res.status(400) .json({mensaje: "la cantidad debe ser un numero mayor o igual a 1"})
    }


    const carrito = await buscarOCrearCarrito(req.user.id);

    const item = carrito.items.find((item) => item.producto.toString() === String(productoId)
    );

    if (item) {
      item.cantidad += cantidadNormalizada;
    } else {
      carrito.items.push({ producto: productoId, cantidad: cantidadNormalizada });
    }

    await carrito.save();
    await carrito.populate("items.producto", "nombreProducto precio imagen");

    res.status(200).json(carrito);
  } catch (error) {
    res.status(500).json({
      mensaje: "Error al agregar al carrito",
      error: error.message,
    });
  }
};
