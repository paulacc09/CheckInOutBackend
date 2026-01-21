import { pool } from "../database.js";

/**
 * 📋 Auditoría automática de acciones
 */
export function auditoriaMiddleware(accion) {
  return (req, res, next) => {

    res.on("finish", async () => {
      try {
        // Solo auditar respuestas exitosas
        if (res.statusCode < 200 || res.statusCode >= 400) return;

        await pool.query(
          `
          INSERT INTO auditoria
          (usuario_id, rol, accion, ip, dispositivo)
          VALUES (?, ?, ?, ?, ?)
          `,
          [
            req.user?.id || null,
            req.user?.rol || "SYSTEM",
            accion,
            req.ip,
            req.headers["x-dispositivo-codigo"] || "WEB"
          ]
        );

      } catch (error) {
        console.error("Error auditoría:", error.message);
      }
    });

    next();
  };
}
