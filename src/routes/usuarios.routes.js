import express from "express";
import { pool } from "../database.js";
import bcrypt from "bcrypt";

import { authMiddleware } from "../middlewares/auth.middleware.js";
import { adminMiddleware } from "../middlewares/roles.middleware.js";

const router = express.Router();

// 📋 Listar usuarios
router.get(
  "/",
  authMiddleware,
  adminMiddleware,
  async (req, res) => {
    const [rows] = await pool.query(
      "SELECT usuario_id, email, rol, activo FROM usuarios"
    );
    res.json(rows);
  }
);

// 👑 Crear usuario
router.post(
  "/",
  authMiddleware,
  adminMiddleware,
  async (req, res) => {
    const { email, password, rol } = req.body;

    const passwordHash = await bcrypt.hash(password, 10);

    await pool.query(
      `INSERT INTO usuarios (email, password_hash, rol)
       VALUES (?, ?, ?)`,
      [email, passwordHash, rol]
    );

    res.status(201).json({ mensaje: "Usuario creado" });
  }
);

export default router;
