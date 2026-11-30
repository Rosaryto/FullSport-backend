import mongoose from "mongoose";
import Producto from "../models/Producto.js";

const campos = new Set(["nombre", "categoria", "descripcion", "precio", "stock", "imagen"]);
const camposTexto = ["nombre", "categoria", "descripcion", "imagen"];

function validarDatos(req, res, next) {
  const datos = req.body;
  if (!datos || typeof datos !== "object" || Array.isArray(datos) || !Object.keys(datos).length ||
      Object.keys(datos).some((campo) => !campos.has(campo)) ||
      camposTexto.some((campo) => campo in datos && typeof datos[campo] !== "string") ||
      ["precio", "stock"].some((campo) => campo in datos && !Number.isFinite(datos[campo]))) {
    return res.status(400).json({ mensaje: "Revisá los campos del producto" });
  }
  next();
}

function validarId(req, res, next) {
  if (!mongoose.isObjectIdOrHexString(req.params.id)) {
    return res.status(400).json({ mensaje: "Identificador de producto inválido" });
  }
  next();
}

async function listar(req, res) {
  const { pagina = "1", limite = "15", termino = "" } = req.query;
  const esEntero = (valor) => typeof valor === "string" && /^\d+$/.test(valor) && Number.isSafeInteger(Number(valor));
  if (!esEntero(pagina) || Number(pagina) < 1 || !esEntero(limite) ||
      Number(limite) < 1 || Number(limite) > 100 || typeof termino !== "string" || termino.length > 120) {
    return res.status(400).json({ mensaje: "Parámetros de búsqueda inválidos" });
  }

  const cantidad = Number(limite);
  const inicio = (Number(pagina) - 1) * cantidad;
  if (!Number.isSafeInteger(inicio)) return res.status(400).json({ mensaje: "Página inválida" });

  const texto = termino.trim();
  const buscarTexto = { $regex: texto.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), $options: "i" };
  const filtro = texto ? { $or: [{ nombre: buscarTexto }, { categoria: buscarTexto }] } : {};
  const [productos, total] = await Promise.all([
    Producto.find(filtro).sort({ createdAt: -1, _id: -1 }).skip(inicio).limit(cantidad).lean(),
    Producto.countDocuments(filtro),
  ]);
  return res.json({ productos, total, totalPaginas: Math.ceil(total / cantidad) });
}

async function obtener(req, res) {
  const producto = await Producto.findById(req.params.id).lean();
  if (!producto) return res.status(404).json({ mensaje: "Producto no encontrado" });
  return res.json(producto);
}

async function crear(req, res) {
  const producto = await Producto.create(req.body);
  return res.status(201).json(producto);
}

async function modificar(req, res) {
  const producto = await Producto.findByIdAndUpdate(req.params.id, { $set: req.body }, {
    returnDocument: "after",
    runValidators: true,
  });
  if (!producto) return res.status(404).json({ mensaje: "Producto no encontrado" });
  return res.json(producto);
}

async function eliminar(req, res) {
  const producto = await Producto.findByIdAndDelete(req.params.id);
  if (!producto) return res.status(404).json({ mensaje: "Producto no encontrado" });
  return res.sendStatus(204);
}

function manejarError(error, req, res, next) {
  if (res.headersSent) return next(error);
  if (error instanceof mongoose.Error.ValidationError) {
    const errores = Object.fromEntries(Object.entries(error.errors).map(([campo, detalle]) => [campo, detalle.message]));
    return res.status(400).json({ mensaje: "Producto inválido", errores });
  }
  console.error("Error en el catálogo:", error);
  return res.status(500).json({ mensaje: "No se pudo completar la operación del catálogo" });
}

export { listar, obtener, crear, modificar, eliminar, validarDatos, validarId, manejarError };
