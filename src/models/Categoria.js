import mongoose, { Schema } from "mongoose";

// B02 · Categorías
const categoriaSchema = new Schema(
  {
    nombre: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      minLength: 3,
      maxLength: 40,
    },
    descripcion: {
      type: String,
      trim: true,
      maxLength: 300,
    },
  },
  { timestamps: true }
);

const Categoria = mongoose.model("Categoria", categoriaSchema);

export default Categoria;