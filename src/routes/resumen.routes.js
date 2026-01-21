import express from "express";
import { resumenDiarioPorObra } from "../services/resumen.service.js";
import { authMiddleware } from "../middlewares/auth.middleware.js";
import { roleMiddleware } from "../middlewares/roles.middleware.js";

const router = express.Router();

router.get(
  "/obra/:obraId/:fecha",
  authMiddleware,
  roleMiddleware(["ADMIN", "ENCARGADO", "INSPECTOR"]),
  async (req, res) => {

    const { obraId, fecha } = req.params;
    const resumen = await resumenDiarioPorObra(obraId, fecha);

    res.json(resumen);
  }
);

export default router;
