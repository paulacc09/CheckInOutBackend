import { pool } from "../database.js";

export async function crearJornada({
  trabajador_id,
  hora_entrada,
  hora_salida,
  dias_semana
}) {

  // 1️⃣ Desactivar jornada activa previa
  await pool.query(
    `
    UPDATE jornadas
    SET activo = 0
    WHERE trabajador_id = ? AND activo = 1
    `,
    [trabajador_id]
  );

  // 2️⃣ Crear nueva jornada
  await pool.query(
    `
    INSERT INTO jornadas
    (trabajador_id, hora_entrada, hora_salida, dias_semana)
    VALUES (?, ?, ?, ?)
    `,
    [
      trabajador_id,
      hora_entrada,
      hora_salida,
      dias_semana.join(",") // SET
    ]
  );
}

export async function obtenerJornadas(trabajadorId) {
  const [rows] = await pool.query(
    `
    SELECT *
    FROM jornadas
    WHERE trabajador_id = ?
    ORDER BY creado_en DESC
    `,
    [trabajadorId]
  );

  return rows;
}

export async function desactivarJornada(jornadaId) {
  await pool.query(
    `
    UPDATE jornadas
    SET activo = 0
    WHERE jornada_id = ?
    `,
    [jornadaId]
  );
}
