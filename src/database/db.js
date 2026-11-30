import mongoose from "mongoose";

export async function conectarBD() {
  const uri = process.env.MONGO_URI?.trim();
  if (!uri) throw new Error("Configurá MONGO_URI en el archivo .env del backend.");

  await mongoose.connect(uri);
  console.info("Base de datos conectada");
}

export function desconectarBD() {
  return mongoose.disconnect();
}
