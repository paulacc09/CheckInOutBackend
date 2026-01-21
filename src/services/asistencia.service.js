import { pool } from "../database.js";

/**
 * 📌 Registrar marcaje (MANUAL o BIOMETRICO)
 * Decide automáticamente ENTRADA / SALIDA
 */
export async function registrarMarcaje({
  trabajador_id,
  fecha,
  hora,
  origen
}) {
  const [rows] = await pool.query(
    `
    SELECT tipo
    FROM marcajes
    WHERE trabajador_id = ?
      AND fecha = ?
    ORDER BY hora DESC
    LIMIT 1
    `,
    [trabajador_id, fecha]
  );

  let tipo;

  if (rows.length === 0) {
    tipo = "ENTRADA";
  } else if (rows[0].tipo === "ENTRADA") {
    tipo = "SALIDA";
  } else {
    throw new Error("Marcaje duplicado");
  }

  await pool.query(
    `
    INSERT INTO marcajes
    (trabajador_id, fecha, hora, tipo, origen, estado)
    VALUES (?, ?, ?, ?, ?, 'VALIDO')
    `,
    [trabajador_id, fecha, hora, tipo, origen]
  );

  return { tipo };
}

/**
 * 📌 Calcular asistencia de un día
 */
export async function calcularAsistenciaDia(trabajadorId, fecha) {

  // 1️⃣ Jornada activa
  const [jornadas] = await pool.query(
    `
    SELECT *
    FROM jornadas
    WHERE trabajador_id = ?
      AND activo = 1
    `,
    [trabajadorId]
  );

  if (jornadas.length === 0) {
    return { aplica: false };
  }

  const jornada = jornadas[0];

  // 2️⃣ Día de la semana
  const diaSemana = new Date(fecha)
    .toLocaleDateString("es-CO", { weekday: "long" })
    .toUpperCase();

  if (!jornada.dias_semana.includes(diaSemana)) {
    return { aplica: false };
  }

  // 3️⃣ Novedades
  const [novedades] = await pool.query(
    `
    SELECT *
    FROM novedades
    WHERE trabajador_id = ?
      AND aprobado = 1
      AND ? BETWEEN fecha_inicio AND fecha_fin
    `,
    [trabajadorId, fecha]
  );

  if (novedades.length > 0) {
    return {
      aplica: true,
      estado: "JUSTIFICADO",
      novedad: novedades[0].tipo
    };
  }

  // 4️⃣ Marcajes del día
  const [marcajes] = await pool.query(
    `
    SELECT tipo, hora
    FROM marcajes
    WHERE trabajador_id = ?
      AND fecha = ?
      AND estado = 'VALIDO'
    ORDER BY hora
    `,
    [trabajadorId, fecha]
  );

  if (marcajes.length === 0) {
    return { aplica: true, estado: "AUSENTE" };
  }

  const entrada = marcajes.find(m => m.tipo === "ENTRADA");
  const salida = marcajes.find(m => m.tipo === "SALIDA");

  // 5️⃣ Incompletos / errores
  if (!entrada && salida) {
    return { aplica: true, estado: "ERROR" };
  }

  if (entrada && !salida) {
    return {
      aplica: true,
      estado: "INCOMPLETO",
      hora_entrada: entrada.hora
    };
  }

  // 6️⃣ Control de horarios
  const entradaTarde = entrada.hora > jornada.hora_entrada;
  const salidaTemprana = salida.hora < jornada.hora_salida;

  if (entradaTarde || salidaTemprana) {
    return {
      aplica: true,
      estado: "JORNADA_INCOMPLETA",
      hora_entrada: entrada.hora,
      hora_salida: salida.hora
    };
  }

  // 7️⃣ Jornada correcta
  return {
    aplica: true,
    estado: "ASISTIO",
    hora_entrada: entrada.hora,
    hora_salida: salida.hora,
    jornada_entrada: jornada.hora_entrada,
    jornada_salida: jornada.hora_salida
  };
}
