import express from "express";
import { pool } from "../database.js";
import { authMiddleware } from "../middlewares/auth.middleware.js";
import { roleMiddleware } from "../middlewares/roles.middleware.js";

const router = express.Router();

router.post(
  "/",
  authMiddleware,
  roleMiddleware(["ADMIN", "ENCARGADO"]),
  async (req, res) => {
    const {
      trabajador_id,
      tipo,
      fecha_inicio,
      fecha_fin,
      descripcion
    } = req.body;

    await pool.query(
      `INSERT INTO novedades
       (trabajador_id, tipo, fecha_inicio, fecha_fin, descripcion, creado_por)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        trabajador_id,
        tipo,
        fecha_inicio,
        fecha_fin,
        descripcion,
        req.user.id
      ]
    );

    res.status(201).json({ mensaje: "Novedad registrada" });
  }
);

export default router;
