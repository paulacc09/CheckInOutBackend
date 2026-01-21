import { pool } from "../database.js";

export async function reporteMensualObra(obraId, mes) {

  const [rows] = await pool.query(`
    SELECT
      t.nombres,
      t.apellidos,
      COUNT(CASE WHEN m.tipo = 'ENTRADA' THEN 1 END) AS asistencias
    FROM trabajadores t
    LEFT JOIN marcajes m
      ON m.trabajador_id = t.trabajador_id
     AND DATE_FORMAT(m.fecha, '%Y-%m') = ?
    WHERE t.obra = ?
    GROUP BY t.trabajador_id
  `, [mes, obraId]);

  return rows;
}
