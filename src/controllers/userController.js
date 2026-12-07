import User from "../models/User.js";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";

// Obtener perfil del usuario autenticado
export const getUserProfile = async (req, res) => {
  try {
    // Selección explícita de campos públicos: nunca se devuelven
    // password, códigos ni tokens de recuperación
    const usuario = await User.findById(req.userId).select(
      "_id nombre apellido email rol emailVerificado createdAt"
    );

    if (!usuario) {
      return res.status(404).json({
        mensaje: "Usuario no encontrado",
      });
    }

    return res.status(200).json({
      mensaje: "Perfil obtenido correctamente",
      usuario,
    });

  } catch (error) {
    console.error("Error al obtener perfil:", error);

    return res.status(500).json({
      mensaje: "Error interno del servidor",
    });
  }
};

export const listarUsuarios = async (req, res) => {
  try {
    const usuarios = await User.find().select(
      "_id nombre apellido email rol activo createdAt"
    );
    return res.status(200).json(usuarios);
  } catch (error) {
    console.error("Error al listar usuarios:", error);
    return res.status(500).json({ mensaje: "Error al listar los usuarios" });
  }
};

export const cambiarEstadoUsuario = async (req, res) => {
  try {
    const { id } = req.params;
    const { activo } = req.body ?? {};

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ mensaje: "ID de usuario inválido" });
    }

    if (typeof activo !== "boolean") {
      return res.status(400).json({ mensaje: "El estado no es válido" });
    }

    const usuario = await User.findById(id);

    if (!usuario) {
      return res.status(404).json({ mensaje: "Usuario no encontrado" });
    }

    if (usuario.rol === "admin") {
      return res
        .status(403)
        .json({ mensaje: "No se puede suspender a un administrador" });
    }

    usuario.activo = activo;
    await usuario.save();

    return res.status(200).json({
      mensaje: activo ? "Usuario reactivado" : "Usuario suspendido",
    });
  } catch (error) {
    console.error("Error al cambiar el estado del usuario:", error);
    return res.status(500).json({ mensaje: "Error al cambiar el estado" });
  }
};

export const crearAdministrador = async (req, res) => {
  try {
    const { nombre, apellido, email, password } = req.body;
    const emailNormalizado = email.trim().toLowerCase();

    const existe = await User.findOne({ email: emailNormalizado });

    if (existe) {
      return res
        .status(400)
        .json({ mensaje: "Este correo electrónico ya está registrado" });
    }

    const nuevoAdmin = new User({
      nombre,
      apellido,
      email: emailNormalizado,
      password: await bcrypt.hash(password, 10),
      rol: "admin",
      emailVerificado: true,
    });

    await nuevoAdmin.save();

    return res.status(201).json({ mensaje: "Administrador creado" });
  } catch (error) {
    console.error("Error al crear administrador:", error);
    return res.status(500).json({ mensaje: "Error al crear el administrador" });
  }
};