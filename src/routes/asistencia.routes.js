import express from "express";
import { calcularAsistenciaDia } from "../services/asistencia.service.js";
import { authMiddleware } from "../middlewares/auth.middleware.js";
import { roleMiddleware } from "../middlewares/roles.middleware.js";

const router = express.Router();

// 📊 Asistencia por día
router.get(
  "/:trabajadorId/:fecha",
  authMiddleware,
  roleMiddleware(["ADMIN", "ENCARGADO", "INSPECTOR"]),
  async (req, res) => {

    const { trabajadorId, fecha } = req.params;

    const resultado = await calcularAsistenciaDia(trabajadorId, fecha);

    res.json(resultado);
  }
);

export default router;
