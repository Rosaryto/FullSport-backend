import mongoose, { Schema } from "mongoose";

// B08 · Favoritos: cada usuario tiene una sola lista con los productos que marcó
const favoritoSchema = new Schema(
  {
    usuario: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },
    productos: [
      {
        type: Schema.Types.ObjectId,
        ref: "Producto",
      },
    ],
  },
  { timestamps: true }
);

const Favorito = mongoose.model("Favorito", favoritoSchema);

export default Favorito;
