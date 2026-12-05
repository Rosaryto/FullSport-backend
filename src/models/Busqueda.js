import mongoose from "mongoose";

const busquedaSchema = new mongoose.Schema({
  termino: { type: String, required: true, maxlength: 120 },
  texto: { type: String, required: true, maxlength: 120 },
  visitante: { type: String, required: true },
  ventana: { type: Number, required: true },
  fecha: { type: Date, default: Date.now, expires: 30 * 24 * 60 * 60 },
});

busquedaSchema.index({ termino: 1, fecha: -1 });
busquedaSchema.index({ termino: 1, visitante: 1, ventana: 1 }, { unique: true });

export default mongoose.model("Busqueda", busquedaSchema);
