import { pool } from "../database.js";

export async function crearNotificacion({
  tipo,
  titulo,
  mensaje,
  referencia_id,
  usuarios
}) {
  const [result] = await pool.query(
    `INSERT INTO notificaciones (tipo, titulo, mensaje, referencia_id)
     VALUES (?, ?, ?, ?)`,
    [tipo, titulo, mensaje, referencia_id]
  );

  const notificacionId = result.insertId;

  for (const usuarioId of usuarios) {
    await pool.query(
      `INSERT INTO notificaciones_usuario
       (notificacion_id, usuario_id)
       VALUES (?, ?)`,
      [notificacionId, usuarioId]
    );
  }
}
