import mongoose from "mongoose";

// Formato de correo electrónico aceptado por el modelo
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const userSchema = new mongoose.Schema(
  {
    nombre: {
      type: String,
      required: [true, "El nombre es obligatorio"],
      trim: true,
      maxlength: [60, "El nombre no puede superar los 60 caracteres"],
    },

    apellido: {
      type: String,
      required: [true, "El apellido es obligatorio"],
      trim: true,
      maxlength: [60, "El apellido no puede superar los 60 caracteres"],
    },

    email: {
      type: String,
      required: [true, "El correo electrónico es obligatorio"],
      unique: true,
      lowercase: true,
      trim: true,
      maxlength: [100, "El correo electrónico no puede superar los 100 caracteres"],
      match: [
        EMAIL_REGEX,
        "El correo electrónico no tiene un formato válido",
      ],
    },

    password: {
      type: String,
      required: [true, "La contraseña es obligatoria"],
      minlength: 8,
    },

    // Rol y estado de la cuenta
    rol: {
      type: String,
      enum: ["admin", "cliente"],
      default: "cliente",
    },

    activo: {
      type: Boolean,
      default: true,
    },

    // Verificación del correo electrónico
    emailVerificado: {
      type: Boolean,
      default: false,
    },

    codigoVerificacion: {
      type: String,
      default: null,
    },

    codigoVerificacionExpira: {
      type: Date,
      default: null,
    },

    // Recuperación de contraseña
    codigoRecuperacion: {
      type: String,
      default: null,
    },

    codigoRecuperacionExpira: {
      type: Date,
      default: null,
    },

    tokenRecuperacion: {
      type: String,
      default: null,
    },

    tokenRecuperacionExpira: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

const User = mongoose.model("User", userSchema);

export default User;