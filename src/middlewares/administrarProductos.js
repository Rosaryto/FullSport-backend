import { createHash, timingSafeEqual } from "node:crypto";

const hash = (texto) => createHash("sha256").update(texto).digest();

export default function administrarProductos(req, res, next) {
  const tokenConfigurado = process.env.PRODUCTOS_ADMIN_TOKEN?.trim();
  if (!tokenConfigurado) return res.status(503).json({ mensaje: "Administración de productos sin configurar" });

  const coincidencia = /^Bearer ([^\s]+)$/i.exec(req.get("authorization") ?? "");
  if (!coincidencia || !timingSafeEqual(hash(coincidencia[1]), hash(tokenConfigurado))) {
    res.set("WWW-Authenticate", 'Bearer realm="productos"');
    return res.status(401).json({ mensaje: "Acceso de administrador requerido" });
  }
  next();
}
