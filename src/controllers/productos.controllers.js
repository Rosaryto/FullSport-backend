import mongoose from "mongoose";
import Producto from "../models/Producto.js";
import Categoria from "../models/Categoria.js";

async function listar(req, res) {
  const { pagina = "1", limite = "15", termino = "", categoria, destacado, orden } = req.query;
  const cantidad = Number(limite);
  const inicio = (Number(pagina) - 1) * cantidad;

  const texto = termino.trim();
  const buscarTexto = { $regex: texto.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), $options: "i" };
  const filtro = {};
  if (categoria) filtro.categoria = categoria;
  if (destacado !== undefined) filtro.destacado = destacado === "true" ? true : { $ne: true };
  if (texto) {
    const categorias = await Categoria.find({ nombre: buscarTexto }).distinct("_id");
    filtro.$or = [{ nombre: buscarTexto }, { categoria: { $in: categorias } }];
  }
  const ordenes = {
    relevancia: { destacado: -1, createdAt: -1, _id: -1 },
    precio_asc: { precio: 1, _id: 1 },
    precio_desc: { precio: -1, _id: -1 },
    nombre_asc: { nombre: 1, _id: 1 },
    nombre_desc: { nombre: -1, _id: -1 },
  };
  const sort = ordenes[orden] ?? { createdAt: -1, _id: -1 };
  let consulta = Producto.find(filtro).sort(sort).skip(inicio).limit(cantidad);
  if (orden === "nombre_asc" || orden === "nombre_desc") {
    consulta = consulta.collation({ locale: "es", strength: 2 });
  }
  const [productos, total] = await Promise.all([
    consulta.populate("categoria", "nombre").lean(),
    Producto.countDocuments(filtro),
  ]);
  return res.json({
    productos: productos.map((producto) => ({ ...producto, destacado: producto.destacado ?? false })),
    total,
    totalPaginas: Math.ceil(total / cantidad),
  });
}

async function obtener(req, res) {
  const producto = await Producto.findById(req.params.id).populate("categoria", "nombre");
  if (!producto) return res.status(404).json({ mensaje: "Producto no encontrado" });
  return res.json(producto);
}

async function crear(req, res) {
  if (!(await Categoria.exists({ _id: req.body.categoria }))) {
    return res.status(400).json({ mensaje: "La categoría no existe" });
  }
  const producto = await Producto.create(req.body);
  await producto.populate("categoria", "nombre");
  return res.status(201).json(producto);
}

async function modificar(req, res) {
  if (req.body.categoria !== undefined && !(await Categoria.exists({ _id: req.body.categoria }))) {
    return res.status(400).json({ mensaje: "La categoría no existe" });
  }
  const producto = await Producto.findByIdAndUpdate(req.params.id, { $set: req.body }, {
    returnDocument: "after",
    runValidators: true,
  }).populate("categoria", "nombre");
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

export { listar, obtener, crear, modificar, eliminar, manejarError };
