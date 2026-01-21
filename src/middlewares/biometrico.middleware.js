import { pool } from "../database.js";

export async function validarBiometrico(req, res, next) {

  const ip = req.ip;
  const codigo = req.headers["x-device-code"];

  if (!codigo) {
    return res.status(401).json({ error: "Dispositivo no identificado" });
  }

  const [rows] = await pool.query(
    `
    SELECT *
    FROM dispositivos
    WHERE codigo = ? AND activo = 1
    `,
    [codigo]
  );

  if (rows.length === 0) {
    return res.status(403).json({ error: "Dispositivo no autorizado" });
  }

  req.dispositivo = rows[0];
  next();
}
