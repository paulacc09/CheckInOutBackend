import { pool } from "../database.js";

export async function evaluarJornada(trabajadorId, fecha) {

  // 1️⃣ Jornada real
  const [real] = await pool.query(
    `
    SELECT *
    FROM jornadas_reales
    WHERE trabajador_id = ? AND fecha = ?
    `,
    [trabajadorId, fecha]
  );

  if (real.length === 0) {
    await registrarEvento(trabajadorId, fecha, "FALTA", 0, "No se registró asistencia");
    return;
  }

  // 2️⃣ Jornada configurada
  const [config] = await pool.query(
    `
    SELECT *
    FROM jornadas
    WHERE trabajador_id = ?
      AND activo = 1
    `,
    [trabajadorId]
  );

  if (config.length === 0) return;

  const jornada = config[0];
  const jornadaReal = real[0];

  // 3️⃣ Tardanza
  const tolerancia = 5;
  const entradaEsperada = toMinutes(jornada.hora_entrada);
  const entradaReal = toMinutes(jornadaReal.hora_entrada);

  if (entradaReal > entradaEsperada + tolerancia) {
    const minutos = entradaReal - entradaEsperada;
    await registrarEvento(
      trabajadorId,
      fecha,
      "LLEGADA_TARDE",
      minutos,
      `Llegó ${minutos} min tarde`
    );
  }

  // 4️⃣ Horas extra
  const salidaEsperada = toMinutes(jornada.hora_salida);
  const salidaReal = toMinutes(jornadaReal.hora_salida);

  if (salidaReal > salidaEsperada) {
    const minutos = salidaReal - salidaEsperada;
    await registrarEvento(
      trabajadorId,
      fecha,
      "HORA_EXTRA",
      minutos,
      `Trabajó ${minutos} min extra`
    );
  }

  // 5️⃣ Asistencia normal
  await registrarEvento(
    trabajadorId,
    fecha,
    "ASISTENCIA_NORMAL",
    jornadaReal.minutos_trabajados,
    "Jornada completa"
  );
}

async function registrarEvento(
  trabajadorId,
  fecha,
  tipo,
  minutos,
  descripcion
) {
  await pool.query(
    `
    INSERT INTO eventos_laborales
    (trabajador_id, fecha, tipo, minutos, descripcion)
    VALUES (?, ?, ?, ?, ?)
    ON DUPLICATE KEY UPDATE
      minutos = VALUES(minutos),
      descripcion = VALUES(descripcion)
    `,
    [trabajadorId, fecha, tipo, minutos, descripcion]
  );
}

function toMinutes(hora) {
  const [h, m] = hora.split(":").map(Number);
  return h * 60 + m;
}
