import { pool } from "../database.js";
import { crearNotificacion } from "./notificaciones.service.js";

export async function revisarVencimientos() {
  const [certificaciones] = await pool.query(`
    SELECT c.certificacion_id, c.tipo, c.fecha_vencimiento,
           t.nombres, t.apellidos
    FROM certificaciones_trabajador c
    JOIN trabajadores t ON t.trabajador_id = c.trabajador_id
    WHERE c.fecha_vencimiento <= DATE_ADD(CURDATE(), INTERVAL 15 DAY)
      AND c.activo = 1
  `);

  if (certificaciones.length === 0) return;

  const [usuarios] = await pool.query(`
    SELECT usuario_id
    FROM usuarios
    WHERE rol IN ('ADMIN','ENCARGADO')
      AND activo = 1
  `);

  const usuariosIds = usuarios.map(u => u.usuario_id);

  for (const c of certificaciones) {
    await crearNotificacion({
      tipo: "VENCIMIENTO_CERTIFICACION",
      titulo: "Certificación por vencer",
      mensaje: `La certificación ${c.tipo} de ${c.nombres} ${c.apellidos}
vence el ${c.fecha_vencimiento}`,
      referencia_id: c.certificacion_id,
      usuarios: usuariosIds
    });
  }
}
