import multer from "multer";

// B04 · Imágenes: recibe un solo archivo en el campo "imagen"
const tiposPermitidos = ["image/jpeg", "image/png", "image/webp"];

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 2 * 1024 * 1024 }, // 2 MB
  fileFilter: (req, archivo, cb) => {
    if (tiposPermitidos.includes(archivo.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error("TIPO_NO_PERMITIDO"));
    }
  },
}).single("imagen");

const subirImagen = (req, res, next) => {
  upload(req, res, (error) => {
    if (error?.code === "LIMIT_FILE_SIZE") {
      return res.status(400).json({ mensaje: "La imagen supera los 2 MB" });
    }
    if (error?.message === "TIPO_NO_PERMITIDO") {
      return res.status(400).json({ mensaje: "La imagen tiene que ser JPG, PNG o WEBP" });
    }
    if (error) {
      return res.status(400).json({ mensaje: "No se pudo leer la imagen" });
    }
    if (!req.file) {
      return res.status(400).json({ mensaje: "Falta la imagen" });
    }
    next();
  });
};

export default subirImagen;