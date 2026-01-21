import { pool } from "../database.js";

function calcularHoras(entrada, salida) {
  let inicio = new Date(`1970-01-01T${entrada}`);
  let fin = new Date(`1970-01-01T${salida}`);

  if (fin < inicio) {
    fin.setDate(fin.getDate() + 1); // cruce de día
  }

  return (fin - inicio) / (1000 * 60 * 60);
}

export async function reporteTrabajadorRango(trabajador_id, desde, hasta) {

  const [rows] = await pool.query(
    `
    SELECT fecha, tipo, hora
    FROM marcajes
    WHERE trabajador_id = ?
      AND fecha BETWEEN ? AND ?
      AND estado = 'VALIDO'
    ORDER BY fecha, hora
    `,
    [trabajador_id, desde, hasta]
  );

  const dias = {};

  for (const r of rows) {
    const dia = r.fecha.toISOString().split("T")[0];
    dias[dia] ??= {};
    dias[dia][r.tipo] = r.hora;
  }

  const resultado = [];

  for (const [fecha, d] of Object.entries(dias)) {
    if (d.ENTRADA && d.SALIDA) {
      resultado.push({
        fecha,
        estado: "OK",
        horas: Number(calcularHoras(d.ENTRADA, d.SALIDA).toFixed(2))
      });
    } else {
      resultado.push({
        fecha,
        estado: "INCOMPLETO",
        horas: 0
      });
    }
  }

  return resultado;
}

export async function reporteObraRango(obra, desde, hasta) {

  const [rows] = await pool.query(
    `
    SELECT t.trabajador_id, t.nombres, t.apellidos,
           m.fecha, m.tipo, m.hora
    FROM trabajadores t
    JOIN marcajes m ON m.trabajador_id = t.trabajador_id
    WHERE t.obra = ?
      AND m.fecha BETWEEN ? AND ?
      AND m.estado = 'VALIDO'
    ORDER BY t.trabajador_id, m.fecha, m.hora
    `,
    [obra, desde, hasta]
  );

  const data = {};

  for (const r of rows) {
    data[r.trabajador_id] ??= {
      trabajador: `${r.nombres} ${r.apellidos}`,
      dias: {}
    };

    const dia = r.fecha.toISOString().split("T")[0];
    data[r.trabajador_id].dias[dia] ??= {};
    data[r.trabajador_id].dias[dia][r.tipo] = r.hora;
  }

  // cálculo
  for (const t of Object.values(data)) {
    for (const d of Object.values(t.dias)) {
      d.horas = d.ENTRADA && d.SALIDA
        ? calcularHoras(d.ENTRADA, d.SALIDA)
        : 0;
    }
  }

  return data;
}

