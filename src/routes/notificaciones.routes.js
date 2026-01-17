import express from "express";
import { pool } from "../database.js";
import { authMiddleware } from "../middlewares/auth.middleware.js";

const router = express.Router();

// 📬 Ver notificaciones
router.get(
  "/",
  authMiddleware,
  async (req, res) => {
    const [rows] = await pool.query(
      `
      SELECT n.notificacion_id, n.titulo, n.mensaje, nu.leida, n.creado_en
      FROM notificaciones_usuario nu
      JOIN notificaciones n ON n.notificacion_id = nu.notificacion_id
      WHERE nu.usuario_id = ?
      ORDER BY n.creado_en DESC
      `,
      [req.user.id]
    );

    res.json(rows);
  }
);

export default router;
