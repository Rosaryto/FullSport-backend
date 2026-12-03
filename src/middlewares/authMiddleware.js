import jwt from "jsonwebtoken";
import User from "../models/User.js";

// Verifica la autenticación del usuario
const authMiddleware = async (req, res, next) => {
  let decoded;

  try {
    const token = req.cookies?.token;

    if (!token) {
      return res.status(401).json({
        mensaje: "No se proporcionó un token de autenticación",
      });
    }

    decoded = jwt.verify(token, process.env.JWT_SECRET);
  } catch (error) {
    return res.status(401).json({
      mensaje: "Token inválido o expirado",
    });
  }

  try {
    // Revalida contra la base de datos: el usuario debe existir,
    // estar activo y el rol se toma de la BD (no del token)
    const usuario = await User.findById(decoded.id).select("rol activo");

    if (!usuario || !usuario.activo) {
      return res.status(401).json({
        mensaje: "La sesión ya no es válida",
      });
    }

    req.userId = usuario._id;
    req.userRol = usuario.rol;

    next();
  } catch (error) {
    console.error("Error al validar la sesión:", error);

    return res.status(500).json({
      mensaje: "Error interno del servidor",
    });
  }
};

// Verifica los permisos de administrador
export const adminMiddleware = (req, res, next) => {
  if (req.userRol !== "admin") {
    return res.status(403).json({
      mensaje: "No tenés permisos para acceder a este recurso",
    });
  }

  next();
};

export default authMiddleware;
