import { pool } from "../database.js";



export async function origenMarcajeMiddleware(req, res, next) {
  try {
    const ip = req.ip.replace("::ffff:", "");
    const codigoDispositivo = req.headers["x-dispositivo-codigo"];

    // 1️⃣ Validar dispositivo
    if (!codigoDispositivo) {
      return res.status(403).json({
        error: "Dispositivo no autorizado"
      });
    }

    const [rows] = await pool.query(
      `SELECT * FROM dispositivos
       WHERE codigo = ? AND activo = 1`,
      [codigoDispositivo]
    );

    if (rows.length === 0) {
      return res.status(403).json({
        error: "Dispositivo inválido"
      });
    }

    // 2️⃣ Guardar info del origen
    req.dispositivo = rows[0];
    req.origenMarcaje =
        rows[0].tipo === "BIOMETRICO" ? "BIOMETRICO" : "MOVIL";


    next();

  } catch (error) {
    console.error("Error origen marcaje:", error);
    res.status(500).json({ error: "Error validando origen" });
  }
}
