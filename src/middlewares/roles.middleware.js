// 👑 Solo ADMIN
export function adminMiddleware(req, res, next) {
  if (req.user.rol !== "ADMIN") {
    return res.status(403).json({
      error: "Acceso denegado: solo ADMIN"
    });
  }
  next();
}

// 🎭 Roles dinámicos
export function roleMiddleware(rolesPermitidos) {
  return (req, res, next) => {
    if (!rolesPermitidos.includes(req.user.rol)) {
      return res.status(403).json({
        error: "No tienes permiso para esta acción"
      });
    }
    next();
  };
}




