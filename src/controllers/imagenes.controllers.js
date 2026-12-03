import cloudinary from "../helpers/cloudinary.js";

// B04 · Imágenes: sube el archivo a Cloudinary y devuelve el link
export const subirImagenProducto = async (req, res) => {
  try {
    const resultado = await new Promise((resolve, reject) => {
      const subida = cloudinary.uploader.upload_stream(
        { folder: "fullsport/productos" },
        (error, respuesta) => (error ? reject(error) : resolve(respuesta))
      );
      subida.end(req.file.buffer);
    });

    res.status(201).json({ url: resultado.secure_url });
  } catch (error) {
    console.error(error);
    res.status(500).json({ mensaje: "No se pudo subir la imagen" });
  }
};