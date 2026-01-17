import express from "express";
import cors from "cors";

import authRoutes from "./routes/auth.routes.js";
import usuariosRoutes from "./routes/usuarios.routes.js";
import trabajadoresRoutes from "./routes/trabajadores.routes.js";
import novedadesRoutes from "./routes/novedades.routes.js";
import certificacionesRoutes from "./routes/certificaciones.routes.js";
import notificacionesRoutes from "./routes/notificaciones.routes.js";
import reportesRoutes from "./routes/reportes.routes.js";

import { iniciarCronVencimientos } from "./cron/vencimientos.cron.js";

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

app.get("/", (req, res) => {
  res.send("API CheckInOut funcionando");
});

iniciarCronVencimientos();

app.listen(3000, () => {
  console.log("Servidor corriendo en puerto 3000");
});
