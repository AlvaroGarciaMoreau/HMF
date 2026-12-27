import { describe, expect, it } from 'vitest';
import {
  buildTimelineSeries,
  computePeriodMetrics,
  formatFullDateEs,
  formatMonthYear,
  getCalendarDays,
  getPeriodRange,
} from '../utils/dateUtils';

describe('dateUtils (locale es)', () => {
  it('formatea fechas y meses en español', () => {
    expect(formatMonthYear(new Date(2026, 11, 27))).toBe('Diciembre de 2026');
    expect(formatFullDateEs('2026-12-27')).toBe('Domingo, 27 de diciembre de 2026');
  });

  it('genera cuadrícula de calendario iniciando en lunes y múltiplo de 7', () => {
    const days = getCalendarDays(new Date(2026, 11, 1));
    expect(days.length % 7).toBe(0);
    // 2026-12-01 es martes, así que el lunes previo es 2026-11-30
    expect(days[0].iso).toBe('2026-11-30');
    expect(days[1].iso).toBe('2026-12-01');
  });

  it('calcula rangos semanal, mensual, anual y personalizado correctamente', () => {
    const anchor = new Date(2026, 11, 27); // domingo 27 dic 2026
    const weekly = getPeriodRange('semanal', anchor);
    expect(weekly.startIso).toBe('2026-12-21');
    expect(weekly.endIso).toBe('2026-12-27');

    const monthly = getPeriodRange('mensual', anchor);
    expect(monthly.startIso).toBe('2026-12-01');
    expect(monthly.endIso).toBe('2026-12-31');

    const yearly = getPeriodRange('anual', anchor);
    expect(yearly.startIso).toBe('2026-01-01');
    expect(yearly.endIso).toBe('2026-12-31');

    // Corrige automáticamente fechas invertidas
    const custom = getPeriodRange('personalizado', anchor, '2026-12-20', '2026-12-10');
    expect(custom.startIso).toBe('2026-12-10');
    expect(custom.endIso).toBe('2026-12-20');
  });

  it('calcula métricas y series temporales correctamente', () => {
    const range = getPeriodRange('semanal', new Date(2026, 11, 27));
    const personasById = new Map([
      ['p1', { id: 'p1', nombre: 'Alex', alias: 'A.', colorEtiqueta: '#4f46e5' }],
      ['p2', { id: 'p2', nombre: 'Sam', alias: 'S.', colorEtiqueta: '#059669' }],
    ]);
    const records = [
      { id: '1', fecha: '2026-12-21', hora: '21:00', personaId: 'p1', personaNombre: 'Alex' },
      { id: '2', fecha: '2026-12-21', hora: '23:00', personaId: 'p1', personaNombre: 'Alex' },
      { id: '3', fecha: '2026-12-25', hora: '19:30', personaId: 'p2', personaNombre: 'Sam' },
    ];

    const metrics = computePeriodMetrics(range, records, personasById);
    expect(metrics.total).toBe(3);
    expect(metrics.uniqueDays).toBe(2);
    expect(metrics.personaMasFrecuente.nombre).toBe('Alex');
    expect(metrics.distribucionPersonas).toHaveLength(2);

    const series = buildTimelineSeries('semanal', range, records);
    expect(series).toHaveLength(7);
    expect(series[0].cantidad).toBe(2);
    expect(series[4].cantidad).toBe(1);
  });
});
