import crypto from "crypto";
import Busqueda from "../models/Busqueda.js";

const EXCEPCIONES = ["lunes", "martes", "miercoles", "jueves", "viernes"];
const VENTANA_MS = 10 * 60 * 1000;
const TREINTA_DIAS_MS = 30 * 24 * 60 * 60 * 1000;

const normalizar = (texto) =>
  texto
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim()
    .split(" ")
    .map((palabra) =>
      palabra.length > 4 && palabra.endsWith("s") && !EXCEPCIONES.includes(palabra)
        ? palabra.slice(0, -1)
        : palabra,
    )
    .join(" ");

const visitanteDe = (req) => {
  const ip =
    req.get("cf-connecting-ip") ||
    (req.get("x-forwarded-for") || "").split(",")[0].trim() ||
    req.ip;
  const datos = `${process.env.JWT_SECRET ?? ""}|${ip}|${req.get("user-agent") ?? ""}`;
  return crypto.createHash("sha256").update(datos).digest("hex").slice(0, 32);
};

async function registrarBusqueda(texto, req) {
  if (req.query.registrar === "false") return;
  const limpio = texto.trim().replace(/\s+/g, " ");
  if (limpio.length < 2 || limpio.length > 120) return;
  try {
    await Busqueda.create({
      termino: normalizar(limpio),
      texto: limpio.charAt(0).toUpperCase() + limpio.slice(1),
      visitante: visitanteDe(req),
      ventana: Math.floor(Date.now() / VENTANA_MS),
    });
  } catch (error) {
    if (error?.code !== 11000) throw error;
  }
}

async function populares(req, res) {
  if (req.query.registrar === "false") return res.json({ terminos: [] });
  const limite = Math.min(Math.max(Number(req.query.limite) || 4, 1), 10);
  const desde = new Date(Date.now() - TREINTA_DIAS_MS);
  const candidatos = await Busqueda.aggregate([
    { $match: { fecha: { $gte: desde } } },
    { $group: { _id: { termino: "$termino", texto: "$texto" }, veces: { $sum: 1 }, ultima: { $max: "$fecha" } } },
    { $sort: { veces: -1, ultima: -1 } },
    { $group: { _id: "$_id.termino", veces: { $sum: "$veces" }, texto: { $first: "$_id.texto" } } },
    { $sort: { veces: -1, _id: 1 } },
    { $limit: 30 },
  ]);
  const palabras = (texto) => texto.split(" ");
  const ordenados = [...candidatos].sort(
    (a, b) =>
      b.veces - a.veces ||
      palabras(b._id).length - palabras(a._id).length ||
      a._id.localeCompare(b._id),
  );
  const botones = [];
  for (const candidato of ordenados) {
    const propias = palabras(candidato._id);
    const repetido = botones.some((boton) => {
      const otras = palabras(boton._id);
      return propias.every((palabra) => otras.includes(palabra)) ||
        otras.every((palabra) => propias.includes(palabra));
    });
    if (!repetido) botones.push(candidato);
    if (botones.length >= limite) break;
  }
  return res.json({
    terminos: botones.map((item) => ({
      termino: item._id,
      texto: item.texto,
      veces: item.veces,
    })),
  });
}

export { registrarBusqueda, populares, normalizar };
