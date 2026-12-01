import mongoose from "mongoose";

// ============================================================
// DATOS DE PRUEBA tomados de FullSport-frontend
// (src/datosProductosCarrito/ProductoCarrito.ts).
// Solo para probar el carrito. No usar en producción.
// ============================================================

const productoSchema = new mongoose.Schema(
  {
    nombreProducto: {
      type: String,
      required: true,
      trim: true,
    },
    descripcion: {
      type: String,
      default: "",
      trim: true,
    },
    precio: {
      type: Number,
      required: true,
      min: 0,
    },
    imagen: {
      type: String,
      default: "",
    },
    imagenes: {
      type: [String],
      default: [],
    },
    categorias: {
      type: [String],
      default: [],
    },
    caracteristicas: {
      type: [String],
      default: [],
    },
    stock: {
      type: Number,
      default: 0,
      min: 0,
    },
    activo: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.model("Producto", productoSchema);