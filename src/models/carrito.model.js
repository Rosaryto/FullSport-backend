import mongoose from "mongoose";

const itemCarritoSchema = new mongoose.Schema({
  producto: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "producto",
    required: true,
  },
  cantidad: {
    type: Number,
    default: 1,
    min: 1,
  },
});

const carritoSchema = new mongoose.Schema(
  {
    usuario: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "usuario",
      unique: true,
      required: true,
    },
    items: [itemCarritoSchema],
  },
  {
    timestamps: true,
  }
);

export default mongoose.model("carrito", carritoSchema);
