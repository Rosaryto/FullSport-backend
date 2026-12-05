import mongoose from "mongoose";
import Producto from "../models/Producto.js";
import Categoria from "../models/Categoria.js";
import { registrarBusqueda, normalizar } from "./busquedas.controllers.js";

const distancia = (a, b) => {
  if (a === b) return 0;
  if (Math.abs(a.length - b.length) > 1) return 2;
  let anterior = Array.from({ length: b.length + 1 }, (_, indice) => indice);
  for (let fila = 1; fila <= a.length; fila++) {
    const actual = [fila];
    for (let columna = 1; columna <= b.length; columna++) {
      actual[columna] = Math.min(
        anterior[columna] + 1,
        actual[columna - 1] + 1,
        anterior[columna - 1] + (a[fila - 1] === b[columna - 1] ? 0 : 1),
      );
    }
    anterior = actual;
  }
  return anterior[b.length];
};

const distante = (palabra, otra) => {
  if (distancia(palabra, otra) <= 1) return true;
  for (let largo = palabra.length - 1; largo <= palabra.length + 1; largo++) {
    if (largo >= 3 && largo <= otra.length && distancia(palabra, otra.slice(0, largo)) <= 1) {
      return true;
    }
  }
  return false;
};

const mismoGenero = (palabra, otras) =>
  palabra.length >= 5 &&
  /[ao]$/.test(palabra) &&
  otras.some(
    (otra) =>
      palabra.length === otra.length &&
      /[ao]$/.test(otra) &&
      palabra.slice(0, -1) === otra.slice(0, -1),
  );

async function listar(req, res) {
  const { pagina = "1", limite = "15", termino = "", categoria, destacado, orden } = req.query;
  const cantidad = Number(limite);
  const inicio = (Number(pagina) - 1) * cantidad;

  const texto = termino.trim();
  const filtro = {};
  if (categoria) filtro.categoria = categoria;
  if (destacado !== undefined) filtro.destacado = destacado === "true" ? true : { $ne: true };
  const ordenes = {
    relevancia: { destacado: -1, createdAt: -1, _id: -1 },
    precio_asc: { precio: 1, _id: 1 },
    precio_desc: { precio: -1, _id: -1 },
    nombre_asc: { nombre: 1, _id: 1 },
    nombre_desc: { nombre: -1, _id: -1 },
  };
  const sort = ordenes[orden] ?? { createdAt: -1, _id: -1 };
  let consulta = Producto.find(filtro).sort(sort);
  if (orden === "nombre_asc" || orden === "nombre_desc") {
    consulta = consulta.collation({ locale: "es", strength: 2 });
  }

  let productos;
  let total;
  if (!texto) {
    [productos, total] = await Promise.all([
      consulta.skip(inicio).limit(cantidad).populate("categoria", "nombre").lean(),
      Producto.countDocuments(filtro),
    ]);
  } else {
    const docs = await consulta.populate("categoria", "nombre").lean();
    const palabras = normalizar(texto).split(" ").filter(Boolean);
    const candidatos = docs.map((doc) => {
      const nombre = normalizar(doc.nombre ?? "");
      const cat = normalizar(
        typeof doc.categoria === "string" ? doc.categoria : (doc.categoria?.nombre ?? ""),
      );
      return { doc, nombre, cat, palabras: nombre.split(" ").concat(cat.split(" ")) };
    });
    let filtrados = candidatos.filter((candidato) =>
      palabras.every(
        (palabra) =>
          candidato.nombre.includes(palabra) ||
          candidato.cat.includes(palabra) ||
          mismoGenero(palabra, candidato.palabras),
      ),
    );
    if (!filtrados.length) {
      filtrados = candidatos.filter((candidato) =>
        palabras.every((palabra) =>
          palabra.length < 4
            ? candidato.palabras.includes(palabra)
            : candidato.palabras.some((otra) => distante(palabra, otra)),
        ),
      );
    }
    total = filtrados.length;
    productos = filtrados.slice(inicio, inicio + cantidad).map((candidato) => candidato.doc);
  }

  if (texto && Number(pagina) === 1 && total > 0) {
    registrarBusqueda(texto, req).catch((error) =>
      console.error("No se pudo registrar la búsqueda:", error.message),
    );
  }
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
