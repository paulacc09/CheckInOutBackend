import { pool } from "../database.js";
import { calcularAsistenciaDia } from "./asistencia.service.js";

export async function resumenDiarioPorObra(obraId, fecha) {

  const [trabajadores] = await pool.query(`
    SELECT trabajador_id
    FROM trabajadores
    WHERE obra = ?
      AND activo = 1
  `, [obraId]);

  let resumen = {
    fecha,
    total: trabajadores.length,
    asistieron: 0,
    ausentes: 0,
    justificados: 0,
    incompletos: 0
  };

  for (const t of trabajadores) {
    const r = await calcularAsistenciaDia(t.trabajador_id, fecha);

    if (!r.aplica) continue;

    if (r.estado === "ASISTIO") resumen.asistieron++;
    if (r.estado === "AUSENTE") resumen.ausentes++;
    if (r.estado === "JUSTIFICADO") resumen.justificados++;
    if (r.estado === "INCOMPLETO") resumen.incompletos++;
  }

  return resumen;
}
