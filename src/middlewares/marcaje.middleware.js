import { pool } from "../database.js";

export async function permisoMarcaje(req, res, next) {
  try {
    const { rol } = req.user;
    const { trabajador_id } = req.body;

    // ADMIN e INSPECTOR siempre pueden
    if (rol === "ADMIN" || rol === "INSPECTOR") {
      return next();
    }

    // ENCARGADO → validar inspector
    if (rol === "ENCARGADO") {

      const [[trabajador]] = await pool.query(
        `SELECT obra FROM trabajadores WHERE trabajador_id = ?`,
        [trabajador_id]
      );

      if (!trabajador) {
        return res.status(404).json({ error: "Trabajador no existe" });
      }

      const [inspectores] = await pool.query(
        `
        SELECT t.trabajador_id
        FROM trabajadores t
        JOIN usuarios u ON u.usuario_id = t.usuario_id
        WHERE t.obra = ?
          AND t.rol = 'INSPECTOR'
          AND u.activo = 1
        `,
        [trabajador.obra]
      );

      if (inspectores.length > 0) {
        return res.status(403).json({
          error: "Hay un inspector asignado a esta obra"
        });
      }

      return next();
    }

    return res.status(403).json({
      error: "No tienes permiso para marcar asistencia"
    });

  } catch (error) {
    console.error("Error permiso marcaje:", error);
    res.status(500).json({ error: "Error validando permiso de marcaje" });
  }
}
