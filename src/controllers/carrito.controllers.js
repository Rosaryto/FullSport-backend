import { isValidObjectId } from "mongoose";
import Carrito from "../models/Carrito.js";
import Producto from "../models/Producto.js";


const buscarOCrearCarrito = async (usuarioId) => {
  let carrito = await Carrito.findOne({ usuario: usuarioId });

  if (!carrito) {
    carrito = new Carrito({ usuario: usuarioId, items: [] });
    await carrito.save();
  }

  return carrito;
};

const POPULATE_CARRITO = {
  path: "items.producto",
  select: "nombre precio imagen stock categoria",
  populate: { path: "categoria", select: "nombre" },
};

export const obtenerCarrito = async (req, res) => {
  try {
    const carrito = await buscarOCrearCarrito(req.userId);
    await carrito.populate(POPULATE_CARRITO);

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
    const carrito = await buscarOCrearCarrito(req.userId);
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

    const carrito = await Carrito.findOne({ usuario: req.userId });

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
    await carrito.populate(POPULATE_CARRITO);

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

    const carrito = await Carrito.findOne({ usuario: req.userId });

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
    await carrito.populate(POPULATE_CARRITO);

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

    if (!isValidObjectId(productoId)) {
      return res.status(400).json({ mensaje: "producto no encontrado" });
    }

    const producto = await Producto.findById(productoId);
    if (!producto) {
      return res.status(400).json({ mensaje: "producto no encontrado" });
    }

    const cantidadNormalizada = Number(cantidad);
    if (!Number.isInteger(cantidadNormalizada) || cantidadNormalizada < 1) {
      return res.status(400).json({
        mensaje: "la cantidad debe ser un numero mayor o igual a 1",
      });
    }

    if (producto.stock < 1) {
      return res.status(400).json({ mensaje: "El producto no tiene stock" });
    }

    const carrito = await buscarOCrearCarrito(req.userId);

    const item = carrito.items.find(
      (item) => item.producto.toString() === String(productoId),
    );

    const cantidadActual = item ? item.cantidad : 0;
    if (cantidadActual + cantidadNormalizada > producto.stock) {
      return res.status(400).json({
        mensaje: `Stock insuficiente. Disponible: ${producto.stock}`,
      });
    }

    if (item) {
      item.cantidad += cantidadNormalizada;
    } else {
      carrito.items.push({ producto: productoId, cantidad: cantidadNormalizada });
    }

    await carrito.save();
    await carrito.populate(POPULATE_CARRITO);

    res.status(200).json(carrito);
  } catch (error) {
    res.status(500).json({
      mensaje: "Error al agregar al carrito",
      error: error.message,
    });
  }
};
