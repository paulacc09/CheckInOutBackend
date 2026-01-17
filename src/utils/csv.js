export function generarCSVAsistencia(rows, res) {
  let csv = "Obra,Trabajador,Fecha,Hora,Tipo\n";

  rows.forEach(r => {
    csv += `${r.obra},"${r.nombres} ${r.apellidos}",${r.fecha},${r.hora},${r.tipo}\n`;
  });

  res.setHeader("Content-Type", "text/csv");
  res.setHeader("Content-Disposition", "attachment; filename=asistencia.csv");

  res.send(csv);
}
