import mongoose from "mongoose";

// Evita que los mensajes de error filtren credenciales del URI
const sanitizarError = (error) =>
  String(error?.message ?? error).replace(/\/\/[^@\s]*@/g, "//***@");

const conectarBD = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.info("Base de datos conectada");
  } catch (error) {
    console.error(
      "No se pudo conectar con la base de datos:",
      sanitizarError(error)
    );
    // Sin base de datos no se continúa el arranque
    process.exit(1);
  }
};

// Registro de eventos de conexión sin exponer credenciales
mongoose.connection.on("error", (error) => {
  console.error("Error de MongoDB:", sanitizarError(error));
});

mongoose.connection.on("disconnected", () => {
  console.warn("MongoDB se desconectó");
});

mongoose.connection.on("reconnected", () => {
  console.info("MongoDB se reconectó");
});

conectarBD();
