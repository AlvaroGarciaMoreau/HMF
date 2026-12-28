import {
  addDays,
  addMonths,
  addWeeks,
  addYears,
  differenceInCalendarDays,
  eachDayOfInterval,
  eachMonthOfInterval,
  endOfMonth,
  endOfWeek,
  endOfYear,
  format,
  isSameDay,
  isSameMonth,
  isToday,
  parseISO,
  startOfMonth,
  startOfWeek,
  startOfYear,
  subMonths,
  subWeeks,
  subYears,
} from 'date-fns';
import { es } from 'date-fns/locale';

const WEEK_OPTIONS = { weekStartsOn: 1, locale: es };

/**
 * Convierte un objeto Date a cadena ISO local YYYY-MM-DD sin desfases de zona horaria.
 */
export function toIsoDate(date = new Date()) {
  return format(date, 'yyyy-MM-dd');
}

/**
 * Parsea una cadena ISO YYYY-MM-DD a Date local segura.
 */
export function fromIsoDate(isoString) {
  if (!isoString || typeof isoString !== 'string') {
    return new Date();
  }
  const parsed = parseISO(isoString);
  return Number.isNaN(parsed.getTime()) ? new Date() : parsed;
}

/**
 * Capitaliza la primera letra de una cadena en español (ej. "diciembre 2026" -> "Diciembre 2026").
 */
export function capitalizeEs(text) {
  if (!text) return '';
  return text.charAt(0).toUpperCase() + text.slice(1);
}

export function formatMonthYear(date) {
  return capitalizeEs(format(date, "MMMM 'de' yyyy", { locale: es }));
}

export function formatFullDateEs(dateOrIso) {
  const date = typeof dateOrIso === 'string' ? fromIsoDate(dateOrIso) : dateOrIso;
  return capitalizeEs(format(date, "EEEE, d 'de' MMMM 'de' yyyy", { locale: es }));
}

export function formatShortDateEs(dateOrIso) {
  const date = typeof dateOrIso === 'string' ? fromIsoDate(dateOrIso) : dateOrIso;
  return format(date, 'dd/MM/yyyy', { locale: es });
}

export function formatMediumDateEs(dateOrIso) {
  const date = typeof dateOrIso === 'string' ? fromIsoDate(dateOrIso) : dateOrIso;
  return format(date, "d 'de' MMM, yyyy", { locale: es });
}

/**
 * Devuelve todas las celdas (Lunes a Domingo) para pintar el mes en calendario.
 */
export function getCalendarDays(monthDate) {
  const monthStart = startOfMonth(monthDate);
  const monthEnd = endOfMonth(monthDate);
  const gridStart = startOfWeek(monthStart, WEEK_OPTIONS);
  const gridEnd = endOfWeek(monthEnd, WEEK_OPTIONS);

  return eachDayOfInterval({ start: gridStart, end: gridEnd }).map((date) => ({
    date,
    iso: toIsoDate(date),
    dayNumber: format(date, 'd'),
    inCurrentMonth: isSameMonth(date, monthDate),
    isToday: isToday(date),
  }));
}

export function isSameIsoDay(isoA, isoB) {
  return Boolean(isoA && isoB && isSameDay(fromIsoDate(isoA), fromIsoDate(isoB)));
}

/**
 * Calcula el rango [startDate, endDate] y su etiqueta legible en español según el tipo de filtro.
 */
export function getPeriodRange(mode, anchorDate, customStartIso, customEndIso) {
  const safeAnchor = anchorDate instanceof Date ? anchorDate : new Date();

  if (mode === 'semanal') {
    const start = startOfWeek(safeAnchor, WEEK_OPTIONS);
    const end = endOfWeek(safeAnchor, WEEK_OPTIONS);
    return {
      start,
      end,
      startIso: toIsoDate(start),
      endIso: toIsoDate(end),
      label: `Semana del ${format(start, "d 'de' MMM", { locale: es })} al ${format(end, "d 'de' MMM 'de' yyyy", { locale: es })}`,
    };
  }

  if (mode === 'mensual') {
    const start = startOfMonth(safeAnchor);
    const end = endOfMonth(safeAnchor);
    return {
      start,
      end,
      startIso: toIsoDate(start),
      endIso: toIsoDate(end),
      label: formatMonthYear(safeAnchor),
    };
  }

  if (mode === 'anual') {
    const start = startOfYear(safeAnchor);
    const end = endOfYear(safeAnchor);
    return {
      start,
      end,
      startIso: toIsoDate(start),
      endIso: toIsoDate(end),
      label: `Año ${format(safeAnchor, 'yyyy')}`,
    };
  }

  // Modo 'personalizado'
  const rawStart = customStartIso ? fromIsoDate(customStartIso) : startOfMonth(safeAnchor);
  const rawEnd = customEndIso ? fromIsoDate(customEndIso) : endOfMonth(safeAnchor);
  const start = rawStart <= rawEnd ? rawStart : rawEnd;
  const end = rawStart <= rawEnd ? rawEnd : rawStart;

  return {
    start,
    end,
    startIso: toIsoDate(start),
    endIso: toIsoDate(end),
    label: `Del ${formatShortDateEs(start)} al ${formatShortDateEs(end)}`,
  };
}

export function shiftAnchorDate(mode, anchorDate, direction) {
  if (mode === 'semanal') {
    return direction > 0 ? addWeeks(anchorDate, 1) : subWeeks(anchorDate, 1);
  }
  if (mode === 'mensual') {
    return direction > 0 ? addMonths(anchorDate, 1) : subMonths(anchorDate, 1);
  }
  if (mode === 'anual') {
    return direction > 0 ? addYears(anchorDate, 1) : subYears(anchorDate, 1);
  }
  return anchorDate;
}

/**
 * Agrupa los registros en cubos temporales listos para Recharts según el periodo elegido.
 */
export function buildTimelineSeries(mode, range, records) {
  const countsByIso = new Map();
  for (const rec of records) {
    countsByIso.set(rec.fecha, (countsByIso.get(rec.fecha) || 0) + 1);
  }

  if (mode === 'semanal') {
    return eachDayOfInterval({ start: range.start, end: range.end }).map((day) => {
      const iso = toIsoDate(day);
      return {
        label: capitalizeEs(format(day, 'EEE d', { locale: es })),
        fullLabel: formatFullDateEs(day),
        cantidad: countsByIso.get(iso) || 0,
      };
    });
  }

  if (mode === 'anual') {
    const countsByMonth = new Map();
    for (const rec of records) {
      const key = rec.fecha?.slice(0, 7);
      if (key) countsByMonth.set(key, (countsByMonth.get(key) || 0) + 1);
    }

    return eachMonthOfInterval({ start: range.start, end: range.end }).map((month) => {
      const key = format(month, 'yyyy-MM');
      return {
        label: capitalizeEs(format(month, 'MMM', { locale: es })),
        fullLabel: formatMonthYear(month),
        cantidad: countsByMonth.get(key) || 0,
      };
    });
  }

  const totalDays = differenceInCalendarDays(range.end, range.start) + 1;

  // Para rangos <= 35 días (ej. mensual o personalizado corto): mostrar por día o semanas si es largo
  if (mode === 'mensual' || totalDays <= 35) {
    if (totalDays <= 14) {
      return eachDayOfInterval({ start: range.start, end: range.end }).map((day) => {
        const iso = toIsoDate(day);
        return {
          label: format(day, 'd MMM', { locale: es }),
          fullLabel: formatFullDateEs(day),
          cantidad: countsByIso.get(iso) || 0,
        };
      });
    }

    // Agrupar por bloques semanales dentro del mes/rango para legibilidad óptima en móvil y escritorio
    const buckets = [];
    let cursor = range.start;
    let index = 1;
    while (cursor <= range.end) {
      const bucketEnd = addDays(cursor, 6) < range.end ? addDays(cursor, 6) : range.end;
      const daysInBucket = eachDayOfInterval({ start: cursor, end: bucketEnd });
      const cantidad = daysInBucket.reduce(
        (sum, day) => sum + (countsByIso.get(toIsoDate(day)) || 0),
        0
      );
      buckets.push({
        label: `Sem ${index} (${format(cursor, 'd')}-${format(bucketEnd, 'd')})`,
        fullLabel: `Del ${formatShortDateEs(cursor)} al ${formatShortDateEs(bucketEnd)}`,
        cantidad,
      });
      cursor = addDays(bucketEnd, 1);
      index += 1;
    }
    return buckets;
  }

  // Rango personalizado > 35 días: agrupar por mes
  const countsByMonth = new Map();
  for (const rec of records) {
    const key = rec.fecha?.slice(0, 7);
    if (key) countsByMonth.set(key, (countsByMonth.get(key) || 0) + 1);
  }
  return eachMonthOfInterval({ start: range.start, end: range.end }).map((month) => {
    const key = format(month, 'yyyy-MM');
    return {
      label: capitalizeEs(format(month, 'MMM yy', { locale: es })),
      fullLabel: formatMonthYear(month),
      cantidad: countsByMonth.get(key) || 0,
    };
  });
}

/**
 * Calcula métricas resumidas (total, media semanal, media mensual y días activos) para un periodo.
 */
export function computePeriodMetrics(range, records, actividadesById) {
  const total = records.length;
  const totalDays = Math.max(1, differenceInCalendarDays(range.end, range.start) + 1);
  const weeks = Math.max(1, totalDays / 7);
  const months = Math.max(1, totalDays / 30.4375);

  const uniqueDays = new Set(records.map((r) => r.fecha)).size;
  const totalPorno = records.filter((r) => Boolean(r.porno)).length;
  const porcentajePorno = total > 0 ? Math.round((totalPorno / total) * 1000) / 10 : 0;

  const byActividadMap = new Map();
  for (const rec of records) {
    const actId = rec.actividadId || rec.actividadNombre || rec.personaNombre || 'sin-categoria';
    const actMeta = rec.actividadId ? actividadesById?.get(rec.actividadId) : null;
    const existing = byActividadMap.get(actId);
    if (existing) {
      existing.cantidad += 1;
    } else {
      byActividadMap.set(actId, {
        actividadId: rec.actividadId || actId,
        nombre: actMeta?.nombre || rec.actividadNombre || rec.personaNombre || 'Sin categoría',
        color: actMeta?.colorEtiqueta || '#4f46e5',
        cantidad: 1,
      });
    }
  }

  const distribucionActividades = Array.from(byActividadMap.values())
    .sort((a, b) => b.cantidad - a.cantidad)
    .map((item) => ({
      ...item,
      porcentaje: total > 0 ? Math.round((item.cantidad / total) * 1000) / 10 : 0,
    }));

  const actividadMasFrecuente = distribucionActividades[0] || null;

  return {
    total,
    totalDays,
    uniqueDays,
    totalPorno,
    porcentajePorno,
    mediaSemanal: Number((total / weeks).toFixed(2)),
    mediaMensual: Number((total / months).toFixed(2)),
    distribucionActividades,
    actividadMasFrecuente,
  };
}
