import { randomUUID } from "node:crypto";
import { MercadoPagoConfig, Order } from "mercadopago";
import Carrito from "../models/Carrito.js";
import Orden from "../models/orden.js";
import User from "../models/User.js";





// Mercado Pago solo acepta URLs http(s) en picture_url. Los datos legacy
// del catálogo guardan valores como "calza", que no son URLs válidas.
const esUrlValida = (valor) =>
  typeof valor === "string" &&
  URL.canParse(valor) &&
  ["http:", "https:"].includes(new URL(valor).protocol);

export const crearOrdenPago = async (req, res) => {
  try {
    const carrito = await Carrito.findOne({ usuario: req.userId })
      .populate("items.producto", "nombre precio imagen")
      

    if (!carrito || carrito.items.length === 0) {
      return res.status(400).json({ mensaje: "El carrito está vacío" });
    }

  const productoInexistente = carrito.items.some((item )=> !item.producto);
  if(productoInexistente){
    return res.status(400).json({mensaje : "el carrito contiene productos que ya no existen "})
  };


    const montoTotal =  carrito.items.reduce(
      (acumulado, item) => acumulado + item.producto.precio * item.cantidad,
      0,
    );


    if (montoTotal <= 0) {
      return res.status(400).json({
        mensaje: "El monto total de la orden debe ser mayor a cero",
      });
    }

    // Orden interna en MongoDB (registro propio de la compra).
    const ordenLocal = await Orden.create({
      usuario: req.userId,
      items: carrito.items.map(({producto, cantidad})=> ({producto: producto._id,
        nombre: producto.nombre ,
        precioUnitario : producto.precio,
        cantidad,
        imagen: producto.imagen 
       })),
      montoTotal,
      estado: "pendiente",
    });

const cliente = new MercadoPagoConfig({
  accessToken: process.env.MP_ACCESS_TOKEN,

});

const orderMP = new Order(cliente);







    const usuario = await User.findById(req.userId).select("email");
  

    // Orden de Mercado Pago (Checkout Pro vía Orders API). En modo manual
    // la API devuelve checkout_url para redirigir al comprador.
    const body = {
      type: "online",
      processing_mode: "manual",
      total_amount: montoTotal.toFixed(2),
      currency: "ARS",
      external_reference: ordenLocal._id.toString(),

      items: carrito.items.map(({producto, cantidad}) => ({
        external_code: producto._id.toString(),
        title: producto.nombre,
        unit_price: producto.precio.toFixed(2),
        quantity: cantidad,
        picture_url:producto.imagen,
      })),
      config: {
        online: {
          success_url: `${process.env.FRONTEND_URL}/pago/exito`,
          failure_url: `${process.env.FRONTEND_URL}/pago/error`,
          pending_url: `${process.env.FRONTEND_URL}/pago/pendiente`,
          auto_return: "approved",
        },
      },
    };

    const respuestaMP = await orderMP.create({
      body,
      requestOptions: { idempotencyKey: randomUUID() },
    });

    // Guardamos el id de la orden de Mercado Pago en la orden local.
    ordenLocal.ordenIdMP= respuestaMP.id;
    await ordenLocal.save();

    res.status(200).json(respuestaMP);
  } catch (error) {
    console.error("Error al crear la orden de pago:", error);

    res.status(500).json({
      mensaje: "Error al crear la orden de pago",
      error: error.message,
    });
  }
};
