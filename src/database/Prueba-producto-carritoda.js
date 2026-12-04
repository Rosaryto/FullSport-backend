// ============================================================
// DATOS DE PRUEBA tomados de FullSport-frontend
// (src/datosProductosCarrito/ProductoCarrito.ts).
// Solo para probar el carrito. No usar en producción.
// ============================================================

import mongoose from "mongoose";
import Producto from "../models/producto.model.js";

const productosPrueba = [
  // Producto de prueba tomado del front
  {
    nombreProducto: "Mancuernas 5 kg (par)",
    descripcion: "Producto de prueba inventado para el carrito.",
    precio: 38900,
    imagen: "mancuerna",
    imagenes: ["mancuerna"],
    categorias: ["Pesas"],
    caracteristicas: [],
    stock: 20,
    activo: true,
  },
  // Producto de prueba tomado del front
  {
    nombreProducto: "Calza deportiva",
    descripcion: "Producto de prueba inventado para el carrito.",
    precio: 27900,
    imagen: "calza",
    imagenes: ["calza"],
    categorias: ["Ropa"],
    caracteristicas: [],
    stock: 2,
    activo: true,
  },
  // Producto de prueba tomado del front
  {
    nombreProducto: "Set de bandas elásticas",
    descripcion: "Producto de prueba inventado para el carrito.",
    precio: 18000,
    imagen: "banda",
    imagenes: ["banda"],
    categorias: ["Elásticos"],
    caracteristicas: [],
    stock: 15,
    activo: true,
  },
];

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.info("Base de datos conectada para el seed");

    for (const producto of productosPrueba) {
      const resultado = await Producto.findOneAndUpdate(
        { nombreProducto: producto.nombreProducto },
        producto,
        { upsert: true, new: true, setDefaultsOnInsert: true }
      );

      console.info(`${resultado.nombreProducto}: ${resultado._id}`);
    }

    console.info("Seed de productos de prueba finalizado");
  } catch (error) {
    console.error("Error al ejecutar el seed:", error);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
    console.info("Conexión cerrada");
  }
};

seed();