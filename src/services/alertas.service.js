import { pool } from "../database.js";
import { calcularAsistenciaDia } from "./asistencia.service.js";
import { crearNotificacion } from "./notificaciones.service.js";

export async function alertarAusencias(fecha) {

  const [trabajadores] = await pool.query(`
    SELECT t.trabajador_id, t.nombres, t.apellidos
    FROM trabajadores t
    WHERE activo = 1
  `);

  const [usuarios] = await pool.query(`
    SELECT usuario_id
    FROM usuarios
    WHERE rol IN ('ADMIN','INSPECTOR')
      AND activo = 1
  `);

  const destinatarios = usuarios.map(u => u.usuario_id);

  for (const t of trabajadores) {
    const r = await calcularAsistenciaDia(t.trabajador_id, fecha);

    if (r.estado === "AUSENTE") {
      await crearNotificacion({
        tipo: "ASISTENCIA",
        titulo: "Trabajador ausente",
        mensaje: `${t.nombres} ${t.apellidos} no registró asistencia`,
        referencia_id: t.trabajador_id,
        usuarios: destinatarios
      });
    }
  }
}
