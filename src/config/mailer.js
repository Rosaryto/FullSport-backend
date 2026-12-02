// Logo del correo (se sirve desde la carpeta public del back en Render)
const logoUrl = "https://fullsport-backend.onrender.com/img/fullsport-logo-email.png";

// Envía un correo usando la API de Brevo
const enviarCorreo = async (email, asunto, html) => {
  const respuesta = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: {
      "api-key": process.env.BREVO_API_KEY,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      sender: { name: "FULL SPORT", email: process.env.BREVO_SENDER },
      to: [{ email }],
      subject: asunto,
      htmlContent: html,
    }),
  });

  const datos = await respuesta.json();

  if (!respuesta.ok) {
    throw new Error(datos.message);
  }

  return datos;
};

const colores = {
  negro: "#0B0B0C",
  lima: "#D4FF3A",
  hueso: "#F4F4F1",
  coral: "#FF5A36",
  gris: "#A1A1A6",
  blanco: "#FFFFFF",
};

// Plantilla general de los correos
const plantillaCorreo = (titulo, contenido) => `
<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>FULL SPORT</title>
</head>

<body style="
  margin: 0;
  padding: 25px 10px;
  background-color: ${colores.hueso};
  font-family: Arial, Helvetica, sans-serif;
  color: ${colores.negro};
">

  <table
    width="100%"
    cellpadding="0"
    cellspacing="0"
    border="0"
    role="presentation"
    style="background-color: ${colores.hueso};"
  >
    <tr>
      <td align="center">

        <table
          width="100%"
          cellpadding="0"
          cellspacing="0"
          border="0"
          role="presentation"
          style="
            max-width: 560px;
            background-color: ${colores.blanco};
          "
        >

          <!-- Encabezado -->
          <tr>
            <td
              align="center"
              style="
                background-color: ${colores.negro};
                padding: 30px 20px;
              "
            >
              <img
                src="${logoUrl}"
                alt="FULL SPORT"
                width="220"
                style="
                  display: block;
                  width: 220px;
                  max-width: 100%;
                  height: auto;
                  border: 0;
                "
              >
            </td>
          </tr>

          <!-- Contenido -->
          <tr>
            <td
              style="
                padding: 35px 30px;
                background-color: ${colores.blanco};
              "
            >

              <p style="
                margin: 0 0 12px;
                color: ${colores.coral};
                font-size: 11px;
                font-weight: bold;
                letter-spacing: 2px;
              ">
                FULL SPORT · TU TIENDA DEPORTIVA
              </p>

              <h1 style="
                margin: 0 0 22px;
                color: ${colores.negro};
                font-family: Impact, 'Arial Narrow', Arial, sans-serif;
                font-size: 30px;
                line-height: 1.15;
                font-weight: bold;
                text-transform: uppercase;
              ">
                ${titulo}
              </h1>

              ${contenido}

            </td>
          </tr>

          <!-- Pie de página -->
          <tr>
            <td
              align="center"
              style="
                padding: 25px 20px;
                background-color: ${colores.negro};
              "
            >

              <p style="
                margin: 0;
                color: ${colores.blanco};
                font-size: 13px;
                font-weight: bold;
                letter-spacing: 1px;
              ">
                FULL SPORT
              </p>

              <p style="
                margin: 8px 0 0;
                color: ${colores.gris};
                font-size: 12px;
                line-height: 1.6;
              ">
                Tu tienda online deportiva.
              </p>

              <p style="
                margin: 14px 0 0;
                color: ${colores.lima};
                font-size: 10px;
                font-weight: bold;
                letter-spacing: 2px;
              ">
                SUPERÁ TUS LÍMITES
              </p>

            </td>
          </tr>

        </table>

      </td>
    </tr>
  </table>

</body>
</html>
`;

// Bloque visual para mostrar el código de seguridad
const bloqueCodigo = (codigo) => `
  <table
    width="100%"
    cellpadding="0"
    cellspacing="0"
    border="0"
    role="presentation"
    style="
      margin: 25px 0;
      background-color: ${colores.negro};
      border-bottom: 4px solid ${colores.lima};
    "
  >
    <tr>
      <td
        align="center"
        style="padding: 24px 10px;"
      >

        <p style="
          margin: 0 0 12px;
          color: ${colores.gris};
          font-size: 11px;
          font-weight: bold;
          letter-spacing: 2px;
        ">
          TU CÓDIGO DE SEGURIDAD
        </p>

        <p style="
          margin: 0;
          color: ${colores.lima};
          font-family: 'Courier New', monospace;
          font-size: 34px;
          font-weight: bold;
          letter-spacing: 7px;
        ">
          ${codigo}
        </p>

      </td>
    </tr>
  </table>
`;

// Comprueba que esté cargada la clave de Brevo
export const verificarConexionCorreo = async () => {
  if (process.env.BREVO_API_KEY && process.env.BREVO_SENDER) {
    console.log("Correo con Brevo configurado correctamente");
  } else {
    console.error("Falta BREVO_API_KEY o BREVO_SENDER en el .env");
  }
};

// Envía el código de verificación del registro
export const enviarCodigoVerificacion = async (email, codigo) => {
  try {
    const contenido = `
      <p style="
        margin: 0 0 15px;
        font-size: 15px;
        line-height: 1.7;
      ">
        ¡Te damos la bienvenida a <strong>FULL SPORT</strong>!
      </p>

      <p style="
        margin: 0 0 15px;
        color: ${colores.gris};
        font-size: 15px;
        line-height: 1.7;
      ">
        Gracias por registrarte. Para activar tu cuenta,
        ingresá el siguiente código de verificación:
      </p>

      ${bloqueCodigo(codigo)}

      <p style="
        margin: 0 0 15px;
        color: ${colores.gris};
        font-size: 13px;
        line-height: 1.7;
      ">
        Este código tiene una validez de
        <strong style="color: ${colores.negro};">
          15 minutos
        </strong>.
      </p>

      <p style="
        margin: 0;
        color: ${colores.negro};
        font-size: 13px;
        line-height: 1.7;
      ">
        Si no solicitaste este registro, podés ignorar este correo.
      </p>
    `;

    const resultado = await enviarCorreo(
      email,
      "Verificá tu cuenta | FULL SPORT",
      plantillaCorreo("¡Bienvenido a FULL SPORT!", contenido)
    );

    console.log("Correo de verificación enviado:", resultado.messageId);

    return resultado;

  } catch (error) {
    console.error("Error al enviar el correo:", error.message);
    throw error;
  }
};

// Envía el código para recuperar la contraseña
export const enviarCodigoRecuperacion = async (email, codigo) => {
  try {
    const contenido = `
      <p style="
        margin: 0 0 15px;
        font-size: 15px;
        line-height: 1.7;
      ">
        Recibimos una solicitud para restablecer tu contraseña.
      </p>

      <p style="
        margin: 0 0 15px;
        color: ${colores.gris};
        font-size: 15px;
        line-height: 1.7;
      ">
        Utilizá el siguiente código para continuar con el proceso:
      </p>

      ${bloqueCodigo(codigo)}

      <p style="
        margin: 0 0 15px;
        color: ${colores.gris};
        font-size: 13px;
        line-height: 1.7;
      ">
        Este código tiene una validez de
        <strong style="color: ${colores.negro};">
          5 minutos
        </strong>.
      </p>

      <p style="
        margin: 0;
        color: ${colores.negro};
        font-size: 13px;
        line-height: 1.7;
      ">
        Si no solicitaste recuperar tu contraseña,
        podés ignorar este correo.
      </p>
    `;

    const resultado = await enviarCorreo(
      email,
      "Recuperación de contraseña | FULL SPORT",
      plantillaCorreo("Recuperá tu contraseña", contenido)
    );

    console.log("Correo de recuperación enviado:", resultado.messageId);

    return resultado;

  } catch (error) {
    console.error(
      "Error al enviar el correo de recuperación:",
      error.message
    );

    throw error;
  }
};

export default enviarCorreo;
