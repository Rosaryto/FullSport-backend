import { v2 as cloudinary } from "cloudinary";

// B04 · Imágenes: datos de la cuenta de Cloudinary (van en el .env)
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

export default cloudinary;