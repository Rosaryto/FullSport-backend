import mongoose, { Schema } from "mongoose";

const itemSchema = new Schema({
  producto: {
    type: Schema.Types.ObjectId,
    ref: "Producto",
    required: true,
  },
  nombre: {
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
    items: [itemSchema],
    subtotal: {
      type: Number,
      required: true,
      min: 0,
    },
    costoEnvio: {
      type: Number,
      default: 0,
      min: 0,
    },
    montoTotal: {
      type: Number,
      required: true,
      min: 0,
    },
    tipoEnvio: {
      type: String,
      enum: ["domicilio", "retiro"],
      default: "domicilio",
    },
    datosEnvio: {
      nombre: { type: String, trim: true, default: "" },
      telefono: { type: String, trim: true, default: "" },
      direccion: { type: String, trim: true, default: "" },
      ciudad: { type: String, trim: true, default: "" },
      provincia: { type: String, trim: true, default: "" },
      codigoPostal: { type: String, trim: true, default: "" },
    },
    estado: {
      type: String,
      enum: ["pendiente", "aprobado", "rechazado", "cancelado"],
      default: "pendiente",
    },
    ordenIdMP: {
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
