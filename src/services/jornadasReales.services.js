import { pool } from "../database.js";

export async function calcularJornadaReal(trabajadorId, fecha) {

  // 1️⃣ Obtener marcajes del día
  const [marcajes] = await pool.query(
    `
    SELECT hora, tipo
    FROM marcajes
    WHERE trabajador_id = ?
      AND fecha = ?
    ORDER BY hora
    `,
    [trabajadorId, fecha]
  );

  if (marcajes.length < 2) {
    return {
      estado: "INCOMPLETA"
    };
  }

  const entrada = marcajes.find(m => m.tipo === "ENTRADA");
  const salida = [...marcajes].reverse().find(m => m.tipo === "SALIDA");

  if (!entrada || !salida) {
    return {
      estado: "ERROR"
    };
  }

  // 2️⃣ Calcular minutos trabajados
  const entradaMin = toMinutes(entrada.hora);
  const salidaMin = toMinutes(salida.hora);

  const minutosTrabajados = salidaMin - entradaMin;

  // 3️⃣ Guardar jornada real
  await pool.query(
    `
    INSERT INTO jornadas_reales
    (trabajador_id, fecha, hora_entrada, hora_salida, minutos_trabajados)
    VALUES (?, ?, ?, ?, ?)
    ON DUPLICATE KEY UPDATE
      hora_entrada = VALUES(hora_entrada),
      hora_salida = VALUES(hora_salida),
      minutos_trabajados = VALUES(minutos_trabajados)
    `,
    [
      trabajadorId,
      fecha,
      entrada.hora,
      salida.hora,
      minutosTrabajados
    ]
  );

  return {
    estado: "OK",
    minutosTrabajados
  };
}

function toMinutes(hora) {
  const [h, m] = hora.split(":").map(Number);
  return h * 60 + m;
}
