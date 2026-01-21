import express from "express";
import { pool } from "../database.js";
import { authMiddleware } from "../middlewares/auth.js";
import { roleMiddleware } from "../middlewares/roles.js";
import { origenMarcajeMiddleware } from "../middlewares/origenMarcaje.middleware.js";
import { auditoriaMiddleware } from "../middlewares/auditoria.middleware.js";
import { validarBiometrico } from "../middlewares/biometrico.middleware.js";


const router = express.Router();

// ENTRADA
router.post(
  "/entrada",
  authMiddleware,
  permisoMarcaje,
  async (req, res) => {
    try {
      const { trabajador_id, origen = "MANUAL" } = req.body;

      if (!trabajador_id) {
        return res.status(400).json({ error: "trabajador_id requerido" });
      }

      const [trabajador] = await pool.query(
        `SELECT activo FROM trabajadores WHERE trabajador_id = ?`,
        [trabajador_id]
      );

      if (trabajador.length === 0 || !trabajador[0].activo) {
        return res.status(404).json({ error: "Trabajador no válido" });
      }

      const [entradaHoy] = await pool.query(
        `SELECT 1 FROM marcajes
         WHERE trabajador_id = ?
         AND fecha = CURDATE()
         AND tipo = 'ENTRADA'`,
        [trabajador_id]
      );

      if (entradaHoy.length > 0) {
        return res.status(409).json({
          error: "Ya existe una entrada hoy"
        });
      }

      await pool.query(
        `INSERT INTO marcajes
         (trabajador_id, fecha, hora, tipo, origen)
         VALUES (?, CURDATE(), CURTIME(), 'ENTRADA', ?)`,
        [trabajador_id, origen]
      );

      res.status(201).json({ mensaje: "Entrada registrada" });

    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Error al registrar entrada" });
    }
  }
);

// SALIDA
router.post(
  "/salida",
  authMiddleware,
  permisoMarcaje,
  async (req, res) => {
    try {
      const { trabajador_id, origen = "MANUAL" } = req.body;

      const [entrada] = await pool.query(
        `SELECT hora FROM marcajes
         WHERE trabajador_id = ?
         AND fecha = CURDATE()
         AND tipo = 'ENTRADA'`,
        [trabajador_id]
      );

      if (entrada.length === 0) {
        return res.status(409).json({
          error: "No hay entrada hoy"
        });
      }

      const [salidaHoy] = await pool.query(
        `SELECT 1 FROM marcajes
         WHERE trabajador_id = ?
         AND fecha = CURDATE()
         AND tipo = 'SALIDA'`,
        [trabajador_id]
      );

      if (salidaHoy.length > 0) {
        return res.status(409).json({
          error: "Ya existe una salida hoy"
        });
      }

      await pool.query(
        `INSERT INTO marcajes
         (trabajador_id, fecha, hora, tipo, origen)
         VALUES (?, CURDATE(), CURTIME(), 'SALIDA', ?)`,
        [trabajador_id, origen]
      );

      res.status(201).json({ mensaje: "Salida registrada" });

    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Error al registrar salida" });
    }
  }
);

// CONSULTAR
router.get(
  "/trabajador/:id",
  authMiddleware,
  roleMiddleware(["ADMIN", "ENCARGADO", "INSPECTOR"]),
  async (req, res) => {
    const { id } = req.params;

    const [rows] = await pool.query(
      `SELECT fecha, hora, tipo, origen
       FROM marcajes
       WHERE trabajador_id = ?
       ORDER BY fecha DESC, hora DESC`,
      [id]
    );

    res.json(rows);
  }
);

//BIOMETRICO
router.post(
  "/",
  authMiddleware,
  roleMiddleware(["ADMIN", "INSPECTOR", "ENCARGADO"]),
  origenMarcajeMiddleware,
  auditoriaMiddleware("Registró marcaje"),
  async (req, res) => {

    const { trabajador_id, tipo } = req.body;

    await pool.query(
      `INSERT INTO marcajes
       (trabajador_id, fecha, hora, tipo, origen)
       VALUES (?, CURDATE(), CURTIME(), ?, ?)`,
      [
        trabajador_id,
        tipo,
        req.origenMarcaje
      ]
    );

    res.status(201).json({
      mensaje: "Marcaje registrado",
      origen: req.origenMarcaje
    });
  }
);


/**
 * 📌 MARCAJE DESDE BIOMÉTRICO
 * Solo dispositivos autorizados
 */
router.post(
  "/marcaje",
  validarBiometrico,
  async (req, res) => {
    try {
      const {
        trabajador_id,
        tipo, // ENTRADA | SALIDA
        fecha,
        hora
      } = req.body;

      // 1️⃣ Validaciones básicas
      if (!trabajador_id || !tipo || !fecha || !hora) {
        return res.status(400).json({
          error: "Faltan datos obligatorios"
        });
      }

      // 2️⃣ Insertar marcaje
      await pool.query(
        `
        INSERT INTO marcajes
        (trabajador_id, fecha, hora, tipo, origen)
        VALUES (?, ?, ?, ?, 'BIOMETRICO')
        `,
        [trabajador_id, fecha, hora, tipo]
      );

      res.status(201).json({
        mensaje: "Marcaje registrado desde biométrico"
      });

    } catch (error) {
      console.error(error);
      res.status(500).json({
        error: "Error al registrar marcaje"
      });
    }
  }
);

export default router;
