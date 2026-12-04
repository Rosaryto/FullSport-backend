import { body, param, query, validationResult } from "express-validator";

const campos = ["nombre", "categoria", "descripcion", "precio", "stock", "imagen", "destacado"];
const esEnteroPositivo = (valor) =>
  typeof valor === "string" && /^\d+$/.test(valor) &&
  Number.isSafeInteger(Number(valor)) && Number(valor) >= 1;

const responderErrores = (mensaje) => (req, res, next) => {
  if (!validationResult(req).isEmpty()) return res.status(400).json({ mensaje });
  next();
};

export const validarBusqueda = [
  query("pagina").optional().custom(esEnteroPositivo),
  query("limite").optional().custom((valor) => esEnteroPositivo(valor) && Number(valor) <= 100),
  query("termino").optional().isString().bail().custom((valor) => valor.length <= 120),
  query("categoria").optional().custom((valor) => valor === "" || /^[a-f\d]{24}$/i.test(typeof valor === "string" ? valor : "")),
  query("destacado").optional().custom((valor) => valor === "true" || valor === "false"),
  query("orden").optional().isIn(["relevancia", "precio_asc", "precio_desc", "nombre_asc", "nombre_desc"]),
  query("pagina").custom((pagina, { req }) =>
    Number.isSafeInteger((Number(pagina ?? 1) - 1) * Number(req.query.limite ?? 15))
  ),
  responderErrores("Parámetros de búsqueda inválidos"),
];

export const validarId = [
  param("id").isMongoId(),
  responderErrores("Identificador de producto inválido"),
];

const texto = (campo, maximo, requerido = false) => {
  const cadena = body(campo).isString().bail().trim().isLength({ min: requerido ? 1 : 0, max: maximo });
  return requerido ? cadena : cadena.optional();
};

export const validarDatos = (parcial) => {
  const nombre = texto("nombre", 120, true);
  const categoria = body("categoria").isString().bail().isMongoId();
  const precio = body("precio").custom((valor) => Number.isFinite(valor) && valor >= 0);
  const stock = body("stock").custom((valor) => Number.isSafeInteger(valor) && valor >= 0);

  return [
    body().custom((datos) => {
      if (!datos || typeof datos !== "object" || Array.isArray(datos)) return false;
      const claves = Object.keys(datos);
      return claves.length > 0 && claves.every((campo) => campos.includes(campo));
    }).bail({ level: "request" }),
    ...[nombre, categoria, precio, stock].map((cadena) => parcial ? cadena.optional() : cadena),
    body("destacado").optional().custom((valor) => typeof valor === "boolean"),
    texto("descripcion", 1000),
    texto("imagen", 2048).bail().custom((valor) =>
      valor === "" || URL.canParse(valor) && ["http:", "https:"].includes(new URL(valor).protocol)
    ),
    responderErrores("Revisá los campos del producto"),
  ];
};
