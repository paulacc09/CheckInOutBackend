import { pool } from "../database.js";

export async function calcularAsistenciaDia(trabajadorId, fecha) {

  // 1️⃣ Jornada activa
  const [jornadas] = await pool.query(`
    SELECT *
    FROM jornadas
    WHERE trabajador_id = ?
      AND activo = 1
  `, [trabajadorId]);

  if (jornadas.length === 0) {
    return { aplica: false };
  }

  const jornada = jornadas[0];

  // 2️⃣ Ver si ese día trabaja
  const diaSemana = new Date(fecha)
    .toLocaleDateString("es-CO", { weekday: "long" })
    .toUpperCase();

  if (!jornada.dias_semana.includes(diaSemana)) {
    return { aplica: false };
  }

  // 3️⃣ Novedades
  const [novedades] = await pool.query(`
    SELECT *
    FROM novedades
    WHERE trabajador_id = ?
      AND aprobado = 1
      AND ? BETWEEN fecha_inicio AND fecha_fin
  `, [trabajadorId, fecha]);

  if (novedades.length > 0) {
    return {
      aplica: true,
      estado: "JUSTIFICADO",
      novedad: novedades[0].tipo
    };
  }

  // 4️⃣ Marcajes
  const [marcajes] = await pool.query(`
    SELECT *
    FROM marcajes
    WHERE trabajador_id = ?
      AND fecha = ?
    ORDER BY hora
  `, [trabajadorId, fecha]);

  if (marcajes.length === 0) {
    return {
      aplica: true,
      estado: "AUSENTE"
    };
  }

  const entrada = marcajes.find(m => m.tipo === "ENTRADA");
  const salida = marcajes.find(m => m.tipo === "SALIDA");

  if (!entrada || !salida) {
    return {
      aplica: true,
      estado: "INCOMPLETO"
    };
  }

  return {
    aplica: true,
    estado: "ASISTIO",
    hora_entrada: entrada.hora,
    hora_salida: salida.hora,
    jornada_entrada: jornada.hora_entrada,
    jornada_salida: jornada.hora_salida
  };
}
