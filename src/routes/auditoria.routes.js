import express from "express";
import { pool } from "../database.js";
import { authMiddleware } from "../middlewares/auth.middleware.js";
import { adminMiddleware } from "../middlewares/roles.middleware.js";

const router = express.Router();

router.get(
  "/",
  authMiddleware,
  adminMiddleware,
  async (req, res) => {
    const [rows] = await pool.query(`
      SELECT a.accion, a.fecha_hora, u.email
      FROM auditoria a
      JOIN usuarios u ON u.usuario_id = a.usuario_id
      ORDER BY a.fecha_hora DESC
      LIMIT 200
    `);

    res.json(rows);
  }
);

export default router;
