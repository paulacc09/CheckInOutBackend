import { pool } from "../database.js";

export async function registrarAuditoria(usuarioId, accion) {
  await pool.query(
    `
    INSERT INTO auditoria (usuario_id, accion)
    VALUES (?, ?)
    `,
    [usuarioId, accion]
  );
}
