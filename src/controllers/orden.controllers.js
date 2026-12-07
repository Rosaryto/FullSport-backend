import { randomUUID } from "node:crypto";
import mongoose from "mongoose";
import {
  MercadoPagoConfig,
  Order,
  WebhookSignatureValidator,

} from "mercadopago";
import Carrito from "../models/Carrito.js";
import Orden from "../models/Orden.js";
import Producto from "../models/Producto.js";


const ENVIO_GRATIS_DESDE = Number(process.env.ENVIO_GRATIS_DESDE ?? 100000);
const COSTO_ENVIO = Number(process.env.COSTO_ENVIO ?? 6500);

const CAMPOS_DOMICILIO = [
  "nombre",
  "telefono",
  "direccion",
  "ciudad",
  "provincia",
  "codigoPostal",
];

export const crearOrdenPago = async (req, res) => {
  try {
    const { tipoEnvio = "domicilio", datosEnvio = {} } = req.body ?? {};

    if (!["domicilio", "retiro"].includes(tipoEnvio)) {
      return res.status(400).json({ mensaje: "Tipo de envío inválido" });
    }

    if (tipoEnvio === "domicilio") {
      const faltantes = CAMPOS_DOMICILIO.filter((campo) => {
        const valor = datosEnvio?.[campo];
        return typeof valor !== "string" || valor.trim() === "";
      });

      if (faltantes.length > 0) {
        return res.status(400).json({
          mensaje: `Completá los datos de envío: ${faltantes.join(", ")}`,
        });
      }
    }

    const datosEnvioNormalizados = {
      nombre: String(datosEnvio?.nombre ?? "").trim(),
      telefono: String(datosEnvio?.telefono ?? "").trim(),
      direccion: String(datosEnvio?.direccion ?? "").trim(),
      ciudad: String(datosEnvio?.ciudad ?? "").trim(),
      provincia: String(datosEnvio?.provincia ?? "").trim(),
      codigoPostal: String(datosEnvio?.codigoPostal ?? "").trim(),
    };

    const carrito = await Carrito.findOne({ usuario: req.userId }).populate(
      "items.producto",
      "nombre precio imagen stock",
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

    const sinStock = carrito.items.find((item) => item.cantidad > item.producto.stock);
    if (sinStock) {
      return res.status(400).json({
        mensaje: `No hay stock suficiente de ${sinStock.producto.nombre}`,
      });
    }

    const subtotal = carrito.items.reduce(
      (acumulado, item) => acumulado + item.producto.precio * item.cantidad,
      0,
    );

    if (subtotal <= 0) {
      return res.status(400).json({
        mensaje: "El monto total de la orden debe ser mayor a cero",
      });
    }

    const costoEnvio =
      tipoEnvio === "retiro" || subtotal >= ENVIO_GRATIS_DESDE
        ? 0
        : COSTO_ENVIO;
    const montoTotal = subtotal + costoEnvio;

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
      subtotal,
      costoEnvio,
      montoTotal,
      tipoEnvio,
      datosEnvio: datosEnvioNormalizados,
      estado: "pendiente",
    });

    const cliente = new MercadoPagoConfig({
      accessToken: process.env.MP_ACCESS_TOKEN,
    });

    const orderMP = new Order(cliente);

    const body = {
      type: "online",
      processing_mode: "manual",
      total_amount: montoTotal.toFixed(2),
      currency: "ARS",
      external_reference: ordenLocal._id.toString(),

      items: [
        ...carrito.items.map(({ producto, cantidad }) => ({
          external_code: producto._id.toString(),
          title: producto.nombre,
          unit_price: producto.precio.toFixed(2),
          quantity: cantidad,
          picture_url: producto.imagen,
        })),
        ...(costoEnvio > 0
          ? [
              {
                external_code: "ENVIO",
                title: "Envío a domicilio",
                unit_price: costoEnvio.toFixed(2),
                quantity: 1,
              },
            ]
          : []),
      ],
      config: {
        online: {
          success_url: `${process.env.FRONTEND_URL}/pago/exito?orden=${ordenLocal._id}`,
          failure_url: `${process.env.FRONTEND_URL}/pago/error?orden=${ordenLocal._id}`,
          pending_url: `${process.env.FRONTEND_URL}/pago/pendiente?orden=${ordenLocal._id}`,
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

export const listarOrdenes = async (req, res) => {
  try {
    const ordenes = await Orden.find({ usuario: req.userId })
      .sort({ createdAt: -1 })
      .lean();

    return res.status(200).json({ ordenes });
  } catch (error) {
    console.error("Error al listar las órdenes:", error);

    return res.status(500).json({
      mensaje: "Error al listar las órdenes",
      error: error.message,
    });
  }
};

export const obtenerOrden = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ mensaje: "ID de orden inválido" });
    }

    const orden = await Orden.findOne({
      _id: id,
      usuario: req.userId,
    }).lean();

    if (!orden) {
      return res.status(404).json({ mensaje: "Orden no encontrada" });
    }

    return res.status(200).json(orden);
  } catch (error) {
    console.error("Error al obtener la orden:", error);

    return res.status(500).json({
      mensaje: "Error al obtener la orden",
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
      // Se descuenta una sola vez, aunque el aviso llegue repetido
      if (ordenLocal.estado !== "aprobado") {
        for (const item of ordenLocal.items) {
          const producto = await Producto.findById(item.producto);
          if (producto) {
            producto.stock = Math.max(0, producto.stock - item.cantidad);
            await producto.save();
          }
        }
      }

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
