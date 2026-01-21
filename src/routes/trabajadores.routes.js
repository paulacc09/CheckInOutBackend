import express from "express";
import { pool } from "../database.js";
import { authMiddleware } from "../middlewares/auth.middleware.js";
import { roleMiddleware } from "../middlewares/roles.middleware.js";

const router = express.Router();

// 📋 Listar trabajadores
router.get(
  "/",
  authMiddleware,
  roleMiddleware(["ADMIN", "ENCARGADO", "INSPECTOR"]),
  async (req, res) => {
    const [rows] = await pool.query(
      "SELECT * FROM trabajadores WHERE activo = 1"
    );
    res.json(rows);
  }
);

// ➕ Crear trabajador
router.post(
  "/",
  authMiddleware,
  roleMiddleware(["ADMIN", "ENCARGADO"]),
  auditoriaMiddleware("Creó un trabajador"),
  async (req, res) => {
    const { usuario_id, cedula, nombres, apellidos, cargo } = req.body;

    await pool.query(
      `INSERT INTO trabajadores
      (usuario_id, cedula, nombres, apellidos, cargo)
      VALUES (?, ?, ?, ?, ?)`,
      [usuario_id, cedula, nombres, apellidos, cargo]
    );

    res.status(201).json({ mensaje: "Trabajador creado" });
  }
);

export default router;
