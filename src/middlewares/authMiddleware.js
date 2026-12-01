export const authenticate = (req, res, next) => {
  const usuarioId = req.headers["x-user-id"];

  if (!usuarioId) {
    return res.status(401).json({ mensaje: "No autorizado" });
  }

  req.user = { id: usuarioId };
  next();
};
