import { pool } from "../database.js";

export function auditoriaMiddleware(accion) {
  return async (req, res, next) => {

    res.on("finish", async () => {
      try {
        // Solo auditar si el usuario está autenticado
        if (!req.user) return;

        // Solo si la acción fue exitosa
        if (res.statusCode >= 200 && res.statusCode < 400) {
          await pool.query(
            `INSERT INTO auditoria (usuario_id, accion)
             VALUES (?, ?)`,
            [req.user.id, accion]
          );
        }
      } catch (error) {
        console.error("Error auditoría:", error.message);
      }
    });

    next();
  };
}
