import express from "express";
import { pool } from "../database.js";
import { authMiddleware } from "../middlewares/auth.js";
import { roleMiddleware } from "../middlewares/roles.js";

const router = express.Router();

router.get(
  "/",
  authMiddleware,
  roleMiddleware(["ADMIN"]),
  async (req, res) => {

    const [rows] = await pool.query(
      `
      SELECT a.fecha, a.accion, a.ip, a.dispositivo,
             u.email, a.rol
      FROM auditoria a
      LEFT JOIN usuarios u ON u.usuario_id = a.usuario_id
      ORDER BY a.fecha DESC
      LIMIT 300
      `
    );

    res.json(rows);
  }
);

export default router;
