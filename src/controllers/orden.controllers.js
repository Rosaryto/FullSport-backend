import { randomUUID } from "node:crypto";
import mongoose from "mongoose";
import {
  MercadoPagoConfig,
  Order,
  WebhookSignatureValidator,
  InvalidWebhookSignatureError,
} from "mercadopago";
import Carrito from "../models/Carrito.js";
import Orden from "../models/Orden.js";
import User from "../models/User.js";

// Mercado Pago solo acepta URLs http(s) en picture_url. Los datos legacy
// del catálogo guardan valores como "calza", que no son URLs válidas.
const esUrlValida = (valor) =>
  typeof valor === "string" &&
  URL.canParse(valor) &&
  ["http:", "https:"].includes(new URL(valor).protocol);

export const crearOrdenPago = async (req, res) => {
  try {
    const carrito = await Carrito.findOne({ usuario: req.userId }).populate(
      "items.producto",
      "nombre precio imagen",
    );

    if (!carrito || carrito.items.length === 0) {
      return res.status(400).json({ mensaje: "El carrito está vacío" });
    }

    const productoInexistente = carrito.items.some((item) => !item.producto);
    if (productoInexistente) {
      return res
        .status(400)
        .json({ mensaje: "el carrito contiene productos que ya no existen " });
    }

    const montoTotal = carrito.items.reduce(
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
      items: carrito.items.map(({ producto, cantidad }) => ({
        producto: producto._id,
        nombre: producto.nombre,
        precioUnitario: producto.precio,
        cantidad,
        imagen: producto.imagen,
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

      items: carrito.items.map(({ producto, cantidad }) => ({
        external_code: producto._id.toString(),
        title: producto.nombre,
        unit_price: producto.precio.toFixed(2),
        quantity: cantidad,
        picture_url: producto.imagen,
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
    ordenLocal.ordenIdMP = respuestaMP.id;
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

export const recibirWebhook = async (req, res) => {
  try {
    const idEvento =
      req.body?.data?.id ?? req.query?.["data.id"] ?? req.query?.id;

    const tipoEvento =
      req.body?.type ?? req.body?.action ?? req.query?.topic ?? req.query?.type;

    const secretoWebhook = process.env.MP_WEBHOOK_SECRET;

    if (!secretoWebhook) {
      console.error("Webhook: falta configurar MP_WEBHOOK_SECRET");
      return res.status(500).json({ mensaje: "Webhook mal configurado" });
    }

    const dataIdFirmado =
      typeof idEvento === "string" ? idEvento.toLowerCase() : idEvento;

    WebhookSignatureValidator.validate({
      xSignature: req.headers["x-signature"],
      xRequestId: req.headers["x-request-id"],
      dataId: dataIdFirmado,
      secret: secretoWebhook,
    });

    const esEventoOrden =
      typeof tipoEvento === "string" &&
      (tipoEvento === "order" || tipoEvento.startsWith("order."));

    if (!esEventoOrden || !idEvento) {
      return res.sendStatus(200);
    }

    const cliente = new MercadoPagoConfig({
      accessToken: process.env.MP_ACCESS_TOKEN,
    });
    const orderMP = new Order(cliente);

    const ordenMP = await orderMP.get({ id: String(idEvento) });

    const pagos = ordenMP.transactions?.payments ?? [];
    const pagoAprobado = pagos.find(
      (p) =>
        ["approved", "processed"].includes(p.status) ||
        p.status_detail === "accredited",
    );
    const pagoRechazado = pagos.find((p) => p.status === "rejected");
    const pagoCancelado = pagos.find((p) =>
      ["cancelled", "canceled"].includes(p.status),
    );
    const ordenPagada = ordenMP.status === "processed" || Boolean(pagoAprobado);

    const externalReference =
      ordenMP.external_reference ?? req.body?.data?.external_reference;
    const filtros = [{ ordenIdMP: String(ordenMP.id ?? idEvento) }];
    if (mongoose.isValidObjectId(externalReference)) {
      filtros.push({ _id: externalReference });
    }

    const ordenLocal = await Orden.findOne({ $or: filtros });
    if (!ordenLocal) {
      console.warn("Webhook: orden local no encontrada", idEvento);
      return res.sendStatus(200);
    }

    if (ordenPagada) {
      ordenLocal.estado = "aprobado";
      ordenLocal.paymentId = pagoAprobado?.id ?? pagos[0]?.id;
      await ordenLocal.save();

      await Carrito.findOneAndUpdate(
        { usuario: ordenLocal.usuario },
        { $set: { items: [] } },
      );
    } else if (pagoRechazado || ordenMP.status === "failed") {
      ordenLocal.estado = "rechazado";
      await ordenLocal.save();
    } else if (
      pagoCancelado ||
      ["canceled", "expired"].includes(ordenMP.status)
    ) {
      ordenLocal.estado = "cancelado";
      await ordenLocal.save();
    }

    return res.sendStatus(200);
  } catch (error) {
    console.error("Error al procesar el webhook de Mercado Pago:", error);
    if (!res.headersSent) {
      return res.status(500).json({ mensaje: "Error al procesar el webhook" });
    }
  }
};
