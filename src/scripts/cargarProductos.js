import mongoose from "mongoose";
import Producto from "../models/Producto.js";

const catalogo = [
  ["Mancuernas de 5 kg (par)", "Pesas", 38900, 12],
  ["Pesa rusa de 8 kg", "Pesas", 39500, 4],
  ["Disco olímpico de 10 kg", "Pesas", 45000, 3],
  ["Remera técnica Dry", "Ropa deportiva", 24500, 18],
  ["Calza deportiva", "Ropa deportiva", 27900, 2],
  ["Short de entrenamiento", "Ropa deportiva", 21900, 12],
  ["Top deportivo", "Ropa deportiva", 19900, 9],
  ["Buzo deportivo", "Ropa deportiva", 44900, 5],
  ["Set de bandas elásticas", "Elásticos", 18000, 0],
  ["Banda de resistencia alta", "Elásticos", 10900, 8],
  ["Minibanda de tela", "Elásticos", 8200, 1],
  ["Colchoneta de yoga", "Entrenamiento", 22500, 10],
  ["Cuerda para saltar", "Entrenamiento", 11500, 6],
  ["Rodillo de masaje", "Entrenamiento", 19900, 0],
  ["Guantes de gimnasio", "Accesorios deportivos", 16500, 7],
  ["Botella deportiva", "Accesorios deportivos", 14900, 20],
  ["Tobilleras con peso", "Entrenamiento", 24900, 3],
  ["Mochila deportiva", "Accesorios deportivos", 35900, 6],
];

try {
  if (!process.env.MONGO_URI) throw new Error("Configurá MONGO_URI antes de cargar el catálogo");
  await mongoose.connect(process.env.MONGO_URI);
  const resultado = await Producto.bulkWrite(catalogo.map(([nombre, categoria, precio, stock], indice) => ({
    updateOne: {
      filter: { _id: `f050000000000000000000${(indice + 1).toString(16).padStart(2, "0")}` },
      update: { $setOnInsert: { nombre, categoria, precio, stock, createdAt: new Date(), updatedAt: new Date() } },
      upsert: true,
      timestamps: false,
    },
  })));
  console.info(`Productos nuevos: ${resultado.upsertedCount}`);
} finally {
  await mongoose.disconnect();
}
