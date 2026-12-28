import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { format } from 'date-fns';
import { es } from 'date-fns/locale';
import { formatShortDateEs } from './dateUtils';

/**
 * Genera y descarga un informe PDF en español con el resumen estadístico
 * y el detalle completo de los registros del periodo seleccionado.
 */
export function generateStatsPdf({ range, metrics, records, actividadesById, userEmail }) {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const generatedAt = format(new Date(), "d 'de' MMMM 'de' yyyy, HH:mm", { locale: es });

  // Encabezado principal
  doc.setFillColor(79, 70, 229); // Índigo #4F46E5
  doc.rect(0, 0, pageWidth, 34, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.text('HMFK — Informe de Estadísticas', 14, 15);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10.5);
  doc.text(`Periodo: ${range.label}`, 14, 23);

  doc.setFontSize(8.5);
  doc.setTextColor(224, 231, 255);
  const metaLine = userEmail
    ? `Generado el ${generatedAt} · Cuenta: ${userEmail}`
    : `Generado el ${generatedAt}`;
  doc.text(metaLine, 14, 29.5);

  // Tarjetas de resumen KPI
  const kpiY = 42;
  const kpiGap = 3;
  const kpis = [
    { label: 'Total veces', value: String(metrics.total) },
    {
      label: 'Con porno',
      value: `${metrics.totalPorno ?? 0} (${metrics.porcentajePorno ?? 0}%)`,
    },
    { label: 'Media semanal', value: String(metrics.mediaSemanal) },
    { label: 'Media mensual', value: String(metrics.mediaMensual) },
    {
      label: 'Más frecuente',
      value: metrics.actividadMasFrecuente ? metrics.actividadMasFrecuente.nombre : '—',
    },
  ];
  const kpiWidth = (pageWidth - 28 - kpiGap * (kpis.length - 1)) / kpis.length;

  kpis.forEach((kpi, index) => {
    const x = 14 + index * (kpiWidth + kpiGap);
    doc.setFillColor(248, 250, 252);
    doc.setDrawColor(226, 232, 240);
    doc.roundedRect(x, kpiY, kpiWidth, 20, 2.5, 2.5, 'FD');

    doc.setTextColor(100, 116, 139);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.5);
    doc.text(kpi.label, x + 2.5, kpiY + 6.5);

    doc.setTextColor(15, 23, 42);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10.5);
    const clippedValue = kpi.value.length > 14 ? `${kpi.value.slice(0, 13)}…` : kpi.value;
    doc.text(clippedValue, x + 2.5, kpiY + 15);
  });

  let nextY = kpiY + 28;

  // Tabla 1: Distribución por qué se hizo
  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text('Resumen por qué se hizo', 14, nextY);

  if (metrics.distribucionActividades.length > 0) {
    autoTable(doc, {
      startY: nextY + 3,
      head: [['Qué se hizo', 'Veces', 'Porcentaje']],
      body: metrics.distribucionActividades.map((item) => [
        item.nombre,
        String(item.cantidad),
        `${item.porcentaje}%`,
      ]),
      styles: {
        font: 'helvetica',
        fontSize: 9.5,
        cellPadding: 3,
        textColor: [30, 41, 59],
      },
      headStyles: {
        fillColor: [79, 70, 229],
        textColor: [255, 255, 255],
        fontStyle: 'bold',
      },
      alternateRowStyles: {
        fillColor: [248, 250, 252],
      },
      margin: { left: 14, right: 14 },
    });
    nextY = doc.lastAutoTable.finalY + 10;
  } else {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(100, 116, 139);
    doc.text('No se registraron datos en el periodo seleccionado.', 14, nextY + 7);
    nextY += 15;
  }

  // Tabla 2: Detalle de observaciones
  if (nextY > 245) {
    doc.addPage();
    nextY = 18;
  }

  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text(`Detalle de registros (${records.length})`, 14, nextY);

  if (records.length > 0) {
    autoTable(doc, {
      startY: nextY + 3,
      head: [['Fecha', 'Hora', 'Qué se hizo', 'Porno', 'Observaciones']],
      body: records.map((rec) => {
        const actMeta = rec.actividadId ? actividadesById?.get(rec.actividadId) : null;
        const nombre = actMeta?.nombre || rec.actividadNombre || rec.personaNombre || 'Sin categoría';
        return [
          formatShortDateEs(rec.fecha),
          rec.hora || '—',
          nombre,
          rec.porno ? 'Sí' : 'No',
          rec.descripcion || 'Sin observaciones',
        ];
      }),
      styles: {
        font: 'helvetica',
        fontSize: 9,
        cellPadding: 3,
        textColor: [30, 41, 59],
        overflow: 'linebreak',
      },
      headStyles: {
        fillColor: [30, 41, 59],
        textColor: [255, 255, 255],
        fontStyle: 'bold',
      },
      columnStyles: {
        0: { cellWidth: 23 },
        1: { cellWidth: 16 },
        2: { cellWidth: 34 },
        3: { cellWidth: 16 },
        4: { cellWidth: 'auto' },
      },
      alternateRowStyles: {
        fillColor: [248, 250, 252],
      },
      margin: { left: 14, right: 14 },
    });
  } else {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(100, 116, 139);
    doc.text('No hay registros individuales que mostrar en este rango.', 14, nextY + 7);
  }

  // Numeración de páginas en pie de página
  const totalPages = doc.getNumberOfPages();
  for (let i = 1; i <= totalPages; i += 1) {
    doc.setPage(i);
    const pageHeight = doc.internal.pageSize.getHeight();
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(148, 163, 184);
    doc.text(
      `HMFK — Registro y Estadísticas Personales · Página ${i} de ${totalPages}`,
      pageWidth / 2,
      pageHeight - 8,
      { align: 'center' }
    );
  }

  const fileName = `hmfk-informe-${range.startIso}_${range.endIso}.pdf`;
  doc.save(fileName);
  return fileName;
}
