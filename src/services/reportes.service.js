import { pool } from "../database.js";
import { crearNotificacion } from "./notificaciones.service.js";

export async function revisarVencimientos() {
  console.log("⏰ Revisando vencimientos de certificaciones...");

  const [rows] = await pool.query(`
    SELECT c.certificacion_id, c.tipo, c.fecha_vencimiento,
           t.trabajador_id, t.nombres, t.apellidos
    FROM certificaciones_trabajador c
    JOIN trabajadores t ON t.trabajador_id = c.trabajador_id
    WHERE c.fecha_vencimiento <= DATE_ADD(CURDATE(), INTERVAL 15 DAY)
      AND c.activo = 1
  `);

  if (rows.length === 0) return;

  const [usuarios] = await pool.query(`
    SELECT usuario_id
    FROM usuarios
    WHERE rol IN ('ADMIN','ENCARGADO')
      AND activo = 1
  `);

  const usuariosIds = usuarios.map(u => u.usuario_id);

  for (const item of rows) {
    await crearNotificacion({
      tipo: "VENCIMIENTO_CERTIFICACION",
      titulo: "Certificación por vencer",
      mensaje: `La certificación ${item.tipo} de ${item.nombres} ${item.apellidos}
vence el ${item.fecha_vencimiento}`,
      referencia_id: item.certificacion_id,
      usuarios: usuariosIds
    });
  }
}

router.get(
  "/mensual",
  authMiddleware,
  roleMiddleware(["ADMIN", "INSPECTOR"]),
  async (req, res) => {

    const { obra, mes, formato = "json" } = req.query;
    const data = await reporteMensualObra(obra, mes);

    if (formato === "csv") return generarCSVAsistencia(data, res);
    if (formato === "pdf") return generarPDFAsistencia(data, res);

    res.json(data);
  }
);
