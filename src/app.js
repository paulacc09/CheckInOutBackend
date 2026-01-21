import express from "express";
import cors from "cors";

import authRoutes from "./routes/auth.routes.js";
import usuariosRoutes from "./routes/usuarios.routes.js";
import trabajadoresRoutes from "./routes/trabajadores.routes.js";
import novedadesRoutes from "./routes/novedades.routes.js";
import certificacionesRoutes from "./routes/certificaciones.routes.js";
import notificacionesRoutes from "./routes/notificaciones.routes.js";
import reportesRoutes from "./routes/reportes.routes.js";
import marcajesRoutes from "./routes/marcajes.routes.js";
import jornadasRoutes from "./routes/jornadas.routes.js";
import asistenciaRoutes from "./routes/asistencia.routes.js";
import resumenRoutes from "./routes/resumen.routes.js";
import auditoriaRoutes from "./routes/auditoria.routes.js";



import { iniciarCronAlertas } from "./cron/alertas.cron.js";
import { iniciarCronVencimientos } from "./cron/vencimientos.cron.js";
import { registrarAuditoria } from "../services/auditoria.service.js";




const app = express();

app.use(cors());
app.use(express.json());

app.use("/auth", authRoutes);
app.use("/usuarios", usuariosRoutes);
app.use("/trabajadores", trabajadoresRoutes);
app.use("/novedades", novedadesRoutes);
app.use("/certificaciones", certificacionesRoutes);
app.use("/notificaciones", notificacionesRoutes);
app.use("/reportes", reportesRoutes);
app.use("/marcajes", marcajesRoutes);
app.use("/jornadas", jornadasRoutes);
app.use("/asistencia", asistenciaRoutes);
app.use("/resumen", resumenRoutes);
app.use("/auditoria", auditoriaRoutes);


app.get("/", (req, res) => {
  res.send("API CheckInOut funcionando");
});

iniciarCronAlertas();
iniciarCronVencimientos();
await registrarAuditoria(req.user.id, "Creó una certificación");


app.listen(3000, () => {
  console.log("Servidor corriendo en puerto 3000");
});
