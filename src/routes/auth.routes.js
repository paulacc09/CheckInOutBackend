import express from "express";
import { pool } from "../database.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

const router = express.Router();

// 🔐 LOGIN
router.post("/login", async (req, res) => {
  const { email, password } = req.body;

  const [users] = await pool.query(
    "SELECT * FROM usuarios WHERE email = ? AND activo = 1",
    [email]
  );

  if (users.length === 0) {
    return res.status(401).json({ error: "Usuario no existe" });
  }

  const user = users[0];
  const valido = await bcrypt.compare(password, user.password_hash);

  if (!valido) {
    return res.status(401).json({ error: "Contraseña incorrecta" });
  }

  const token = jwt.sign(
    { id: user.usuario_id, rol: user.rol },
    process.env.JWT_SECRET,
    { expiresIn: "8h" }
  );

  res.json({
    token,
    usuario: {
      id: user.usuario_id,
      email: user.email,
      rol: user.rol
    }
  });
});

export default router;
