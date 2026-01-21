import { pool } from "../database.js";

export async function permisoMarcaje(req, res, next) {
  const { rol, id } = req.user;
  const { trabajador_id } = req.body;

  // ADMIN e INSPECTOR siempre pueden
  if (rol === "ADMIN" || rol === "INSPECTOR") {
    return next();
  }

  // ENCARGADO → validar inspector
  if (rol === "ENCARGADO") {

    // Obra del trabajador
    const [[trabajador]] = await pool.query(
      `SELECT obra FROM trabajadores WHERE trabajador_id = ?`,
      [trabajador_id]
    );

    if (!trabajador) {
      return res.status(404).json({ error: "Trabajador no existe" });
    }

    // ¿Hay inspector activo en esa obra?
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

    // ✔️ No hay inspector → puede marcar
    return next();
  }

  return res.status(403).json({
    error: "No tienes permiso para marcar asistencia"
  });
}
