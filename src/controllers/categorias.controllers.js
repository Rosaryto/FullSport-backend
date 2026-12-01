import mongoose from "mongoose";
import Categoria from "../models/Categoria.js";

// B02 · Categorías
const productos = () => mongoose.connection.collection("productos");

export const listarCategorias = async (req, res) => {
  try {
    const categorias = await Categoria.find().sort({ nombre: 1 });
    res.status(200).json(categorias);
  } catch (error) {
    console.error(error);
    res.status(500).json({ mensaje: "Error al listar las categorías" });
  }
};

export const obtenerCategoria = async (req, res) => {
  try {
    const categoria = await Categoria.findById(req.params.id);
    if (!categoria) {
      return res.status(404).json({ mensaje: "Categoría no encontrada" });
    }
    res.status(200).json(categoria);
  } catch (error) {
    console.error(error);
    res.status(500).json({ mensaje: "Error al obtener la categoría" });
  }
};

export const crearCategoria = async (req, res) => {
  try {
    const categoria = new Categoria(req.body);
    await categoria.save();
    res.status(201).json(categoria);
  } catch (error) {
    console.error(error);
    if (error.code === 11000) {
      return res.status(400).json({ mensaje: "Ya existe una categoría con ese nombre" });
    }
    res.status(500).json({ mensaje: "Error al crear la categoría" });
  }
};

export const editarCategoria = async (req, res) => {
  try {
    const categoria = await Categoria.findById(req.params.id);
    if (!categoria) {
      return res.status(404).json({ mensaje: "Categoría no encontrada" });
    }

    const nombreAnterior = categoria.nombre;
    categoria.nombre = req.body.nombre;
    categoria.descripcion = req.body.descripcion;
    await categoria.save();

    // Si cambió el nombre, los productos de esa categoría también se actualizan
    await productos().updateMany(
      { categoria: nombreAnterior },
      { $set: { categoria: categoria.nombre } }
    );

    res.status(200).json(categoria);
  } catch (error) {
    console.error(error);
    if (error.code === 11000) {
      return res.status(400).json({ mensaje: "Ya existe una categoría con ese nombre" });
    }
    res.status(500).json({ mensaje: "Error al editar la categoría" });
  }
};

export const borrarCategoria = async (req, res) => {
  try {
    const categoria = await Categoria.findById(req.params.id);
    if (!categoria) {
      return res.status(404).json({ mensaje: "Categoría no encontrada" });
    }

    // No se puede borrar si todavía tiene productos
    const cantidad = await productos().countDocuments({ categoria: categoria.nombre });
    if (cantidad > 0) {
      return res.status(400).json({ mensaje: "La categoría todavía tiene productos" });
    }

    await Categoria.findByIdAndDelete(req.params.id);
    res.status(200).json({ mensaje: "Categoría borrada" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ mensaje: "Error al borrar la categoría" });
  }
};