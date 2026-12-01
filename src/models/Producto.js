import mongoose from "mongoose";

const productoSchema = new mongoose.Schema({
  nombre: { type: String, required: true, trim: true, maxlength: 120 },
  categoria: { type: mongoose.Schema.Types.ObjectId, ref: "Categoria", required: true },
  destacado: { type: Boolean, default: false },
  descripcion: { type: String, trim: true, maxlength: 1000, default: "" },
  precio: { type: Number, required: true, min: 0 },
  stock: {
    type: Number, required: true, min: 0,
    validate: { validator: Number.isSafeInteger, message: "El stock debe ser un entero" },
  },
  imagen: {
    type: String, trim: true, default: "", maxlength: 2048,
    validate: {
      validator: (valor) => !valor || URL.canParse(valor) && ["http:", "https:"].includes(new URL(valor).protocol),
      message: "La imagen debe ser una URL HTTP o HTTPS",
    },
  },
}, { timestamps: true });

export default mongoose.model("Producto", productoSchema);
