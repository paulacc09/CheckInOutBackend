import PDFDocument from "pdfkit";

export function generarPDFAsistencia(rows, res) {
  const doc = new PDFDocument({ margin: 30 });

  res.setHeader("Content-Type", "application/pdf");
  res.setHeader("Content-Disposition", "attachment; filename=asistencia.pdf");

  doc.pipe(res);

  doc.fontSize(18).text("Reporte de Asistencia", { align: "center" });
  doc.moveDown();

  rows.forEach(r => {
    doc.text(`${r.obra} | ${r.nombres} ${r.apellidos} | ${r.fecha} ${r.hora}`);
  });

  doc.end();
}
