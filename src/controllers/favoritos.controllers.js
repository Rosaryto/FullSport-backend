import Favorito from "../models/Favorito.js";

// El usuario siempre sale del token (req.userId lo carga authMiddleware),
// así nadie puede ver ni cambiar los favoritos de otra persona.

// Devuelve los productos favoritos del usuario con todos sus datos
export const obtenerFavoritos = async (req, res) => {
  try {
    const favoritos = await Favorito.findOne({ usuario: req.userId }).populate(
      "productos"
    );

    // Si el admin borró un producto, populate lo devuelve como null: se descarta
    const productos = favoritos
      ? favoritos.productos.filter((producto) => producto !== null)
      : [];

    return res.status(200).json({
      productos,
      cantidad: productos.length,
    });
  } catch (error) {
    console.error("Error al obtener favoritos:", error);
    return res.status(500).json({
      mensaje: "No se pudieron obtener los favoritos",
    });
  }
};

// Suma un producto a la lista (si el usuario no tiene lista, se crea)
export const agregarFavorito = async (req, res) => {
  try {
    let favoritos = await Favorito.findOne({ usuario: req.userId });

    if (!favoritos) {
      favoritos = new Favorito({ usuario: req.userId, productos: [] });
    }

    const yaEstaba = favoritos.productos.some(
      (producto) => producto.toString() === req.params.id
    );

    if (yaEstaba) {
      return res.status(200).json({
        mensaje: "El producto ya estaba en favoritos",
        cantidad: favoritos.productos.length,
      });
    }

    favoritos.productos.push(req.params.id);
    await favoritos.save();

    return res.status(201).json({
      mensaje: "Producto agregado a favoritos",
      cantidad: favoritos.productos.length,
    });
  } catch (error) {
    console.error("Error al agregar favorito:", error);
    return res.status(500).json({
      mensaje: "No se pudo agregar el producto a favoritos",
    });
  }
};

// Saca un producto de la lista
export const quitarFavorito = async (req, res) => {
  try {
    const favoritos = await Favorito.findOne({ usuario: req.userId });

    const estaEnLaLista =
      favoritos &&
      favoritos.productos.some(
        (producto) => producto.toString() === req.params.id
      );

    if (!estaEnLaLista) {
      return res.status(404).json({
        mensaje: "El producto no está en tus favoritos",
      });
    }

    favoritos.productos = favoritos.productos.filter(
      (producto) => producto.toString() !== req.params.id
    );
    await favoritos.save();

    return res.status(200).json({
      mensaje: "Producto quitado de favoritos",
      cantidad: favoritos.productos.length,
    });
  } catch (error) {
    console.error("Error al quitar favorito:", error);
    return res.status(500).json({
      mensaje: "No se pudo quitar el producto de favoritos",
    });
  }
};
