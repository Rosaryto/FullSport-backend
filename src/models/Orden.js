import mongoose, { Schema } from "mongoose";

const itemOrdenSchema = new Schema({
  producto: {
    type: Schema.Types.ObjectId,
    ref: "Producto",
    required: true,
  },
  nombreProducto: {
    type: String,
    required: true,
  },
  precioUnitario: {
    type: Number,
    required: true,
  },
  cantidad: {
    type: Number,
    required: true,
    min: 1,
  },
  imagen: {
    type: String,
  },
});

const ordenSchema = new Schema(
  {
    usuario: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    items: [itemOrdenSchema],
    montoTotal: {
      type: Number,
      required: true,
      min: 0,
    },
    estado: {
      type: String,
      enum: ["pendiente", "aprobado", "rechazado", "cancelado"],
      default: "pendiente",
    },
    preferenceId: {
      type: String,
    },
    paymentId: {
      type: String,
    },
  },
  { timestamps: true }
);

const Orden = mongoose.model("Orden", ordenSchema);

export default Orden;
