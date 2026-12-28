import { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  Activity,
  Award,
  CalendarRange,
  ChevronLeft,
  ChevronRight,
  Clock,
  Eye,
  Filter,
  Hash,
  Printer,
  TrendingUp,
} from 'lucide-react';
import { startOfMonth, endOfMonth } from 'date-fns';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { Navbar } from '../components/layout/Navbar';
import { FloatingButton } from '../components/ui/FloatingButton';
import {
  buildTimelineSeries,
  computePeriodMetrics,
  formatMediumDateEs,
  getPeriodRange,
  shiftAnchorDate,
  toIsoDate,
} from '../utils/dateUtils';
import { generateStatsPdf } from '../utils/pdfGenerator';

const PERIOD_TABS = [
  { id: 'semanal', label: 'Semanal' },
  { id: 'mensual', label: 'Mensual' },
  { id: 'anual', label: 'Anual' },
  { id: 'personalizado', label: 'Por fechas' },
];

export function Estadisticas() {
  const { user } = useAuth();
  const { actividades, actividadesById, veces, loading, error } = useData();

  const [mode, setMode] = useState('mensual');
  const [anchorDate, setAnchorDate] = useState(() => new Date());
  const [customStart, setCustomStart] = useState(() => toIsoDate(startOfMonth(new Date())));
  const [customEnd, setCustomEnd] = useState(() => toIsoDate(endOfMonth(new Date())));
  const [actividadFilter, setActividadFilter] = useState('all');
  const [pornoFilter, setPornoFilter] = useState('all');
  const [pdfNotice, setPdfNotice] = useState('');

  const range = useMemo(
    () => getPeriodRange(mode, anchorDate, customStart, customEnd),
    [mode, anchorDate, customStart, customEnd]
  );

  const filteredRecords = useMemo(() => {
    return veces.filter((rec) => {
      if (!rec.fecha) return false;
      const inRange = rec.fecha >= range.startIso && rec.fecha <= range.endIso;
      if (!inRange) return false;
      if (actividadFilter !== 'all' && rec.actividadId !== actividadFilter) return false;
      if (pornoFilter === 'yes' && !rec.porno) return false;
      if (pornoFilter === 'no' && Boolean(rec.porno)) return false;
      return true;
    });
  }, [veces, range.startIso, range.endIso, actividadFilter, pornoFilter]);

  const metrics = useMemo(
    () => computePeriodMetrics(range, filteredRecords, actividadesById),
    [range, filteredRecords, actividadesById]
  );

  const timelineData = useMemo(
    () => buildTimelineSeries(mode, range, filteredRecords),
    [mode, range, filteredRecords]
  );

  const handleExportPdf = () => {
    const fileName = generateStatsPdf({
      range,
      metrics,
      records: filteredRecords,
      actividadesById,
      userEmail: user?.email,
    });
    setPdfNotice(`Informe descargado: ${fileName}`);
    setTimeout(() => setPdfNotice(''), 4000);
  };

  return (
    <Navbar>
      <div className="space-y-6">
        {/* Cabecera */}
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              Estadísticas e Informes
            </h1>
            <p className="text-sm text-slate-600 mt-0.5">
              Analiza tu evolución por periodo y exporta informes completos en PDF.
            </p>
          </div>
          <button
            type="button"
            onClick={handleExportPdf}
            className="hidden sm:inline-flex items-center gap-2 min-h-10 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 transition-colors shadow-xs cursor-pointer"
          >
            <Printer className="w-4 h-4" aria-hidden="true" />
            Generar PDF
          </button>
        </div>

        {pdfNotice && (
          <div
            role="status"
            aria-live="polite"
            className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-2.5 text-sm font-medium text-emerald-800"
          >
            {pdfNotice}
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700"
          >
            {error}
          </div>
        )}

        {/* Controles de periodo y filtro */}
        <section
          aria-label="Filtros de periodo"
          className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 shadow-xs space-y-4"
        >
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
            {/* Selector segmentado */}
            <div
              role="group"
              aria-label="Tipo de periodo"
              className="grid grid-cols-2 sm:inline-flex rounded-xl bg-slate-100 p-1 gap-1"
            >
              {PERIOD_TABS.map((tab) => {
                const active = mode === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setMode(tab.id)}
                    className={`min-h-10 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                      active
                        ? 'bg-white text-indigo-700 shadow-xs ring-1 ring-slate-200'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {/* Filtros por qué se hizo y porno */}
            <div className="flex flex-wrap items-center gap-2">
              <Filter className="w-4 h-4 text-slate-400 shrink-0" aria-hidden="true" />
              <label htmlFor="stats-actividad-filter" className="visually-hidden">
                Filtrar por qué se hizo
              </label>
              <select
                id="stats-actividad-filter"
                value={actividadFilter}
                onChange={(e) => setActividadFilter(e.target.value)}
                className="min-h-10 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-sm text-slate-700 focus:border-indigo-500 focus:bg-white outline-none"
              >
                <option value="all">Todo (qué se hizo)</option>
                {actividades.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.nombre}
                  </option>
                ))}
              </select>

              <label htmlFor="stats-porno-filter" className="visually-hidden">
                Filtrar por uso de porno
              </label>
              <select
                id="stats-porno-filter"
                value={pornoFilter}
                onChange={(e) => setPornoFilter(e.target.value)}
                className="min-h-10 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-sm text-slate-700 focus:border-indigo-500 focus:bg-white outline-none"
              >
                <option value="all">Porno: todos</option>
                <option value="yes">Solo con porno</option>
                <option value="no">Sin porno</option>
              </select>
            </div>
          </div>

          {/* Navegación del rango */}
          {mode === 'personalizado' ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <div>
                <label
                  htmlFor="stats-custom-start"
                  className="block text-xs font-medium text-slate-600 mb-1"
                >
                  Desde
                </label>
                <input
                  id="stats-custom-start"
                  type="date"
                  value={customStart}
                  onChange={(e) => setCustomStart(e.target.value)}
                  className="w-full min-h-11 rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 outline-none"
                />
              </div>
              <div>
                <label
                  htmlFor="stats-custom-end"
                  className="block text-xs font-medium text-slate-600 mb-1"
                >
                  Hasta
                </label>
                <input
                  id="stats-custom-end"
                  type="date"
                  value={customEnd}
                  onChange={(e) => setCustomEnd(e.target.value)}
                  className="w-full min-h-11 rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 outline-none"
                />
              </div>
            </div>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <div className="flex items-center gap-2 text-sm font-semibold text-slate-800">
                <CalendarRange className="w-4 h-4 text-indigo-600" aria-hidden="true" />
                <span>{range.label}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setAnchorDate((prev) => shiftAnchorDate(mode, prev, -1))}
                  aria-label="Periodo anterior"
                  className="min-w-10 min-h-10 inline-flex items-center justify-center rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-100 cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => setAnchorDate(new Date())}
                  className="min-h-10 px-3 rounded-xl border border-slate-200 text-xs font-semibold text-indigo-700 hover:bg-indigo-50 cursor-pointer"
                >
                  Actual
                </button>
                <button
                  type="button"
                  onClick={() => setAnchorDate((prev) => shiftAnchorDate(mode, prev, 1))}
                  aria-label="Periodo siguiente"
                  className="min-w-10 min-h-10 inline-flex items-center justify-center rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-100 cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          )}
        </section>

        {/* Tarjetas KPI */}
        <section aria-label="Resumen de métricas" className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
          <article className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs">
            <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
              <span>Total de veces</span>
              <Hash className="w-4 h-4 text-indigo-600" aria-hidden="true" />
            </div>
            <p className="mt-2 text-2xl sm:text-3xl font-bold text-slate-900">{metrics.total}</p>
            <p className="mt-1 text-xs text-slate-500">
              En {metrics.uniqueDays} {metrics.uniqueDays === 1 ? 'día distinto' : 'días distintos'}
            </p>
          </article>

          <article className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs">
            <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
              <span>Con porno</span>
              <Eye className="w-4 h-4 text-rose-600" aria-hidden="true" />
            </div>
            <p className="mt-2 text-2xl sm:text-3xl font-bold text-slate-900">
              {metrics.totalPorno}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              {metrics.porcentajePorno}% del periodo
            </p>
          </article>

          <article className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs">
            <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
              <span>Media semanal</span>
              <TrendingUp className="w-4 h-4 text-emerald-600" aria-hidden="true" />
            </div>
            <p className="mt-2 text-2xl sm:text-3xl font-bold text-slate-900">
              {metrics.mediaSemanal}
            </p>
            <p className="mt-1 text-xs text-slate-500">Veces por semana</p>
          </article>

          <article className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs">
            <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
              <span>Media mensual</span>
              <Activity className="w-4 h-4 text-violet-600" aria-hidden="true" />
            </div>
            <p className="mt-2 text-2xl sm:text-3xl font-bold text-slate-900">
              {metrics.mediaMensual}
            </p>
            <p className="mt-1 text-xs text-slate-500">Promedio proyectado / mes</p>
          </article>

          <article className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs">
            <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
              <span>Más frecuente</span>
              <Award className="w-4 h-4 text-amber-500" aria-hidden="true" />
            </div>
            {metrics.actividadMasFrecuente ? (
              <>
                <div className="mt-2 flex items-center gap-2 min-w-0">
                  <span
                    className="w-3 h-3 rounded-full shrink-0"
                    style={{ backgroundColor: metrics.actividadMasFrecuente.color }}
                    aria-hidden="true"
                  />
                  <p className="text-lg sm:text-xl font-bold text-slate-900 truncate">
                    {metrics.actividadMasFrecuente.nombre}
                  </p>
                </div>
                <p className="mt-1 text-xs text-slate-500">
                  {metrics.actividadMasFrecuente.cantidad}{' '}
                  {metrics.actividadMasFrecuente.cantidad === 1 ? 'vez' : 'veces'} (
                  {metrics.actividadMasFrecuente.porcentaje}%)
                </p>
              </>
            ) : (
              <>
                <p className="mt-2 text-2xl font-bold text-slate-400">—</p>
                <p className="mt-1 text-xs text-slate-500">Sin registros aún</p>
              </>
            )}
          </article>
        </section>

        {/* Gráficos interactivos */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <figure className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-5 shadow-xs">
            <figcaption className="mb-4">
              <h2 className="text-base font-bold text-slate-900">Evolución temporal</h2>
              <p className="text-xs text-slate-500">
                Distribución de veces durante {range.label.toLowerCase()}.
              </p>
            </figcaption>

            <div className="h-64 w-full">
              {loading ? (
                <div className="h-full flex items-center justify-center text-sm text-slate-400">
                  Cargando gráfico...
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={timelineData} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                    <XAxis
                      dataKey="label"
                      tick={{ fontSize: 11, fill: '#64748b' }}
                      axisLine={{ stroke: '#e2e8f0' }}
                      tickLine={false}
                    />
                    <YAxis
                      allowDecimals={false}
                      tick={{ fontSize: 11, fill: '#64748b' }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      cursor={{ fill: '#eef2ff' }}
                      contentStyle={{
                        borderRadius: '0.75rem',
                        borderColor: '#e2e8f0',
                        fontSize: '0.8rem',
                      }}
                      formatter={(value) => [`${value} ${value === 1 ? 'vez' : 'veces'}`, 'Registros']}
                      labelFormatter={(_label, payload) => payload?.[0]?.payload?.fullLabel || _label}
                    />
                    <Bar dataKey="cantidad" fill="#4f46e5" radius={[8, 8, 0, 0]} maxBarSize={44} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>
          </figure>

          <figure className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-5 shadow-xs flex flex-col">
            <figcaption className="mb-4">
              <h2 className="text-base font-bold text-slate-900">Distribución por qué se hizo</h2>
              <p className="text-xs text-slate-500">
                Proporción de registros dentro del filtro activo.
              </p>
            </figcaption>

            {metrics.distribucionActividades.length === 0 ? (
              <div className="flex-1 min-h-56 flex items-center justify-center text-sm text-slate-400 text-center">
                No hay registros en este periodo para mostrar distribución.
              </div>
            ) : (
              <div className="flex-1 flex flex-col justify-between gap-4">
                <div className="h-48 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={metrics.distribucionActividades}
                        dataKey="cantidad"
                        nameKey="nombre"
                        innerRadius={52}
                        outerRadius={78}
                        paddingAngle={3}
                      >
                        {metrics.distribucionActividades.map((entry) => (
                          <Cell key={entry.actividadId || entry.nombre} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={{
                          borderRadius: '0.75rem',
                          borderColor: '#e2e8f0',
                          fontSize: '0.8rem',
                        }}
                        formatter={(value, name) => [
                          `${value} ${value === 1 ? 'vez' : 'veces'}`,
                          name,
                        ]}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>

                <ul className="space-y-2 border-t border-slate-100 pt-3">
                  {metrics.distribucionActividades.map((entry) => (
                    <li
                      key={entry.actividadId || entry.nombre}
                      className="flex items-center justify-between text-xs sm:text-sm"
                    >
                      <span className="flex items-center gap-2 min-w-0">
                        <span
                          className="w-3 h-3 rounded-full shrink-0"
                          style={{ backgroundColor: entry.color }}
                          aria-hidden="true"
                        />
                        <span className="font-medium text-slate-800 truncate">{entry.nombre}</span>
                      </span>
                      <span className="font-semibold text-slate-700 shrink-0">
                        {entry.cantidad}{' '}
                        <span className="font-normal text-slate-400">({entry.porcentaje}%)</span>
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </figure>
        </div>

        {/* Tabla de detalle del periodo */}
        <section
          aria-labelledby="tabla-detalle-titulo"
          className="bg-white border border-slate-200 rounded-2xl shadow-xs overflow-hidden"
        >
          <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between gap-2">
            <div>
              <h2 id="tabla-detalle-titulo" className="text-base font-bold text-slate-900">
                Detalle de registros del periodo
              </h2>
              <p className="text-xs text-slate-500">
                {filteredRecords.length}{' '}
                {filteredRecords.length === 1 ? 'registro incluido' : 'registros incluidos'} en el
                filtro actual.
              </p>
            </div>
          </div>

          {filteredRecords.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-500">
              No se encontraron registros para el rango seleccionado.
            </div>
          ) : (
            <div
              tabIndex={0}
              role="region"
              aria-labelledby="tabla-detalle-titulo"
              className="hmfk-table-wrapper"
            >
              <table className="hmfk-table text-sm">
                <caption className="visually-hidden">
                  Listado detallado de registros del periodo {range.label}
                </caption>
                <thead>
                  <tr className="border-b border-slate-200 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                    <th scope="col" className="px-5 py-3">
                      Fecha
                    </th>
                    <th scope="col" className="px-5 py-3">
                      Hora
                    </th>
                    <th scope="col" className="px-5 py-3">
                      Qué se hizo
                    </th>
                    <th scope="col" className="px-5 py-3">
                      Porno
                    </th>
                    <th scope="col" className="px-5 py-3">
                      Observaciones
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredRecords.map((rec) => {
                    const actMeta = rec.actividadId ? actividadesById.get(rec.actividadId) : null;
                    const color = actMeta?.colorEtiqueta || '#4f46e5';
                    const displayName =
                      actMeta?.nombre || rec.actividadNombre || rec.personaNombre || 'Sin categoría';

                    return (
                      <tr key={rec.id} className="hover:bg-slate-50/70">
                        <th scope="row" className="px-5 py-3.5 font-semibold text-slate-900 whitespace-nowrap">
                          {formatMediumDateEs(rec.fecha)}
                        </th>
                        <td data-label="Hora" className="px-5 py-3.5 text-slate-600 whitespace-nowrap">
                          {rec.hora ? (
                            <span className="inline-flex items-center gap-1">
                              <Clock className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
                              {rec.hora}
                            </span>
                          ) : (
                            <span className="text-slate-400">—</span>
                          )}
                        </td>
                        <td data-label="Qué se hizo" className="px-5 py-3.5 whitespace-nowrap">
                          <span className="inline-flex items-center gap-2 font-medium text-slate-800">
                            <span
                              className="w-2.5 h-2.5 rounded-full shrink-0"
                              style={{ backgroundColor: color }}
                              aria-hidden="true"
                            />
                            {displayName}
                          </span>
                        </td>
                        <td data-label="Porno" className="px-5 py-3.5 whitespace-nowrap">
                          {rec.porno ? (
                            <span className="inline-flex items-center rounded-full bg-rose-50 border border-rose-200 px-2.5 py-0.5 text-xs font-semibold text-rose-700">
                              Sí
                            </span>
                          ) : (
                            <span className="text-slate-400 text-xs">No</span>
                          )}
                        </td>
                        <td data-label="Observaciones" className="px-5 py-3.5 text-slate-600">
                          {rec.descripcion ? (
                            <span className="whitespace-pre-wrap break-words">{rec.descripcion}</span>
                          ) : (
                            <span className="italic text-slate-400">Sin observaciones</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>

      <FloatingButton
        onClick={handleExportPdf}
        label="Exportar PDF"
        icon={Printer}
        variant="dark"
      />
    </Navbar>
  );
}
