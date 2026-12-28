import { useMemo, useState } from 'react';
import { addMonths, subMonths } from 'date-fns';
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Clock,
  Pencil,
  Plus,
  Tag,
  Trash2,
} from 'lucide-react';
import { useData } from '../context/DataContext';
import { Navbar } from '../components/layout/Navbar';
import { FloatingButton } from '../components/ui/FloatingButton';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { AddRegistroModal } from '../components/modals/AddRegistroModal';
import { AddActividadModal } from '../components/modals/AddActividadModal';
import { WEEKDAYS_FULL, WEEKDAYS_SHORT } from '../utils/constants';
import {
  formatFullDateEs,
  formatMonthYear,
  fromIsoDate,
  getCalendarDays,
  toIsoDate,
} from '../utils/dateUtils';

export function Home() {
  const {
    actividades,
    actividadesById,
    veces,
    loading,
    error,
    addActividad,
    editActividad,
    removeActividad,
    addVez,
    editVez,
    removeVez,
  } = useData();

  const [currentMonth, setCurrentMonth] = useState(() => new Date());
  const [selectedIso, setSelectedIso] = useState(() => toIsoDate(new Date()));

  const [registroModalOpen, setRegistroModalOpen] = useState(false);
  const [editingRegistro, setEditingRegistro] = useState(null);

  const [actividadModalOpen, setActividadModalOpen] = useState(false);
  const [editingActividad, setEditingActividad] = useState(null);

  const [confirmTarget, setConfirmTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [feedback, setFeedback] = useState('');

  const calendarDays = useMemo(() => getCalendarDays(currentMonth), [currentMonth]);

  const vecesByDate = useMemo(() => {
    const map = new Map();
    for (const item of veces) {
      if (!item.fecha) continue;
      const list = map.get(item.fecha) || [];
      list.push(item);
      map.set(item.fecha, list);
    }
    return map;
  }, [veces]);

  const selectedDayRecords = useMemo(
    () => vecesByDate.get(selectedIso) || [],
    [vecesByDate, selectedIso]
  );

  const monthTotal = useMemo(() => {
    const prefix = `${currentMonth.getFullYear()}-${String(currentMonth.getMonth() + 1).padStart(2, '0')}`;
    return veces.filter((v) => v.fecha?.startsWith(prefix)).length;
  }, [veces, currentMonth]);

  const announce = (msg) => {
    setFeedback(msg);
    setTimeout(() => setFeedback(''), 3500);
  };

  const handleGoToday = () => {
    const today = new Date();
    setCurrentMonth(today);
    setSelectedIso(toIsoDate(today));
  };

  const handleSelectDay = (day) => {
    setSelectedIso(day.iso);
    if (!day.inCurrentMonth) {
      setCurrentMonth(fromIsoDate(day.iso));
    }
  };

  const handleOpenNewRegistro = () => {
    setEditingRegistro(null);
    setRegistroModalOpen(true);
  };

  const handleOpenEditRegistro = (registro) => {
    setEditingRegistro(registro);
    setRegistroModalOpen(true);
  };

  const handleSaveRegistro = async (payload) => {
    if (editingRegistro?.id) {
      await editVez(editingRegistro.id, payload);
      announce('Registro actualizado correctamente.');
    } else {
      await addVez(payload);
      setSelectedIso(payload.fecha);
      setCurrentMonth(fromIsoDate(payload.fecha));
      announce('Nuevo registro guardado.');
    }
  };

  const handleSaveActividad = async (payload) => {
    if (editingActividad?.id) {
      await editActividad(editingActividad.id, payload);
      announce('Opción actualizada.');
    } else {
      await addActividad(payload);
      announce('Opción añadida.');
    }
  };

  const handleConfirmDelete = async () => {
    if (!confirmTarget) return;
    setDeleting(true);
    try {
      if (confirmTarget.type === 'vez') {
        await removeVez(confirmTarget.item.id);
        announce('Registro eliminado.');
      } else if (confirmTarget.type === 'actividad') {
        await removeActividad(confirmTarget.item.id);
        announce('Opción eliminada.');
      }
      setConfirmTarget(null);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <Navbar>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">Calendario</h1>
            <p className="text-sm text-slate-600 mt-0.5">
              Pulsa un día para revisar observaciones o añade un nuevo registro con el botón{' '}
              <span className="font-semibold text-indigo-600">+</span>.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-xl bg-white border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-xs">
              <CalendarIcon className="w-3.5 h-3.5 text-indigo-600" aria-hidden="true" />
              {monthTotal} {monthTotal === 1 ? 'vez' : 'veces'} este mes
            </span>
            <button
              type="button"
              onClick={handleGoToday}
              className="min-h-9 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-50 transition-colors cursor-pointer"
            >
              Hoy
            </button>
          </div>
        </div>

        {feedback && (
          <div
            role="status"
            aria-live="polite"
            className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-2.5 text-sm font-medium text-emerald-800"
          >
            {feedback}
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

        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          {/* Calendario principal */}
          <section
            aria-label="Calendario mensual"
            className="xl:col-span-7 bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 shadow-xs"
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-slate-900">
                {formatMonthYear(currentMonth)}
              </h2>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setCurrentMonth((prev) => subMonths(prev, 1))}
                  aria-label="Mes anterior"
                  className="min-w-10 min-h-10 inline-flex items-center justify-center rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-5 h-5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => setCurrentMonth((prev) => addMonths(prev, 1))}
                  aria-label="Mes siguiente"
                  className="min-w-10 min-h-10 inline-flex items-center justify-center rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors cursor-pointer"
                >
                  <ChevronRight className="w-5 h-5" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Cabecera de días L..D */}
            <div className="grid grid-cols-7 gap-1 mb-1.5 text-center">
              {WEEKDAYS_SHORT.map((shortDay, index) => (
                <div
                  key={shortDay}
                  className="py-1.5 text-xs font-semibold uppercase tracking-wide text-slate-500"
                >
                  <abbr title={WEEKDAYS_FULL[index]} className="no-underline">
                    {shortDay}
                  </abbr>
                </div>
              ))}
            </div>

            {/* Celdas del mes */}
            <div className="grid grid-cols-7 gap-1.5">
              {calendarDays.map((day) => {
                const records = vecesByDate.get(day.iso) || [];
                const count = records.length;
                const isSelected = day.iso === selectedIso;
                const dotColors = records
                  .slice(0, 3)
                  .map((r) => actividadesById.get(r.actividadId)?.colorEtiqueta || '#4f46e5');

                return (
                  <button
                    key={day.iso}
                    type="button"
                    onClick={() => handleSelectDay(day)}
                    aria-pressed={isSelected}
                    aria-label={`${formatFullDateEs(day.date)}, ${count} ${count === 1 ? 'registro' : 'registros'}`}
                    className={`relative flex flex-col items-center justify-between min-h-14 sm:min-h-16 p-1.5 rounded-xl border text-sm transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                        : day.isToday
                          ? 'bg-indigo-50/70 text-indigo-900 border-indigo-300 font-semibold hover:bg-indigo-50'
                          : day.inCurrentMonth
                            ? 'bg-white text-slate-800 border-slate-100 hover:border-slate-300 hover:bg-slate-50'
                            : 'bg-slate-50/60 text-slate-400 border-transparent hover:bg-slate-100'
                    }`}
                  >
                    <span className="text-xs sm:text-sm font-semibold leading-none mt-0.5">
                      {day.dayNumber}
                    </span>

                    {count > 0 ? (
                      <div className="flex flex-col items-center gap-0.5 w-full">
                        <span
                          className={`inline-flex items-center justify-center min-w-5 h-4 px-1 rounded-full text-[10px] font-bold ${
                            isSelected
                              ? 'bg-white/20 text-white'
                              : 'bg-indigo-100 text-indigo-700'
                          }`}
                        >
                          {count}
                        </span>
                        <span className="flex items-center justify-center gap-0.5" aria-hidden="true">
                          {dotColors.map((hex, i) => (
                            <span
                              key={`${day.iso}-dot-${i}`}
                              className="w-1.5 h-1.5 rounded-full"
                              style={{
                                backgroundColor: isSelected ? '#ffffff' : hex,
                              }}
                            />
                          ))}
                        </span>
                      </div>
                    ) : (
                      <span className="h-4" aria-hidden="true" />
                    )}
                  </button>
                );
              })}
            </div>
          </section>

          {/* Panel lateral: detalle del día seleccionado + gestión de opciones "Qué se hizo" */}
          <div className="xl:col-span-5 space-y-6">
            <section
              aria-label="Registros del día seleccionado"
              className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs"
            >
              <div className="flex items-start justify-between gap-3 pb-3 border-b border-slate-100">
                <div>
                  <h2 className="text-base font-bold text-slate-900">
                    {formatFullDateEs(selectedIso)}
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {selectedDayRecords.length === 0
                      ? 'Sin registros en esta fecha'
                      : `${selectedDayRecords.length} ${
                          selectedDayRecords.length === 1 ? 'registro guardado' : 'registros guardados'
                        }`}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleOpenNewRegistro}
                  className="shrink-0 inline-flex items-center gap-1 rounded-xl bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-100 transition-colors cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                  Añadir
                </button>
              </div>

              {loading ? (
                <div className="py-8 text-center text-sm text-slate-500">
                  Cargando registros...
                </div>
              ) : selectedDayRecords.length === 0 ? (
                <div className="py-8 text-center">
                  <p className="text-sm text-slate-500">
                    No hay anotaciones registradas para este día.
                  </p>
                  <button
                    type="button"
                    onClick={handleOpenNewRegistro}
                    className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700 transition-colors cursor-pointer"
                  >
                    <Plus className="w-4 h-4" aria-hidden="true" />
                    Crear registro para este día
                  </button>
                </div>
              ) : (
                <ul className="mt-4 space-y-3">
                  {selectedDayRecords.map((rec) => {
                    const actMeta = rec.actividadId ? actividadesById.get(rec.actividadId) : null;
                    const color = actMeta?.colorEtiqueta || '#4f46e5';
                    const displayName =
                      actMeta?.nombre || rec.actividadNombre || rec.personaNombre || 'Sin categoría';

                    return (
                      <li
                        key={rec.id}
                        className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 transition-colors hover:border-slate-300"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-2 min-w-0">
                            <span
                              className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold text-white"
                              style={{ backgroundColor: color }}
                            >
                              {displayName}
                            </span>

                            {rec.hora && (
                              <span className="inline-flex items-center gap-1 rounded-full bg-white border border-slate-200 px-2 py-0.5 text-xs font-medium text-slate-600">
                                <Clock className="w-3 h-3 text-slate-400" aria-hidden="true" />
                                {rec.hora}
                              </span>
                            )}

                            {rec.porno && (
                              <span className="inline-flex items-center rounded-full bg-rose-50 border border-rose-200 px-2 py-0.5 text-xs font-semibold text-rose-700">
                                Porno
                              </span>
                            )}
                          </div>

                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              onClick={() => handleOpenEditRegistro(rec)}
                              aria-label={`Editar registro ${displayName}`}
                              className="p-2 rounded-lg text-slate-500 hover:text-indigo-700 hover:bg-indigo-50 transition-colors cursor-pointer"
                            >
                              <Pencil className="w-4 h-4" aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmTarget({ type: 'vez', item: rec })}
                              aria-label={`Eliminar registro ${displayName}`}
                              className="p-2 rounded-lg text-slate-500 hover:text-red-700 hover:bg-red-50 transition-colors cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" aria-hidden="true" />
                            </button>
                          </div>
                        </div>

                        {rec.descripcion ? (
                          <p className="mt-2.5 text-sm text-slate-700 whitespace-pre-wrap break-words leading-relaxed">
                            {rec.descripcion}
                          </p>
                        ) : (
                          <p className="mt-2 text-xs italic text-slate-400">
                            Sin observaciones adicionales.
                          </p>
                        )}
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>

            {/* Gestión rápida de opciones "Qué se hizo" */}
            <section
              aria-label="Opciones de qué se hizo"
              className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs"
            >
              <div className="flex items-center justify-between gap-2 pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <Tag className="w-4 h-4 text-indigo-600" aria-hidden="true" />
                  <h2 className="text-base font-bold text-slate-900">
                    Qué se hizo ({actividades.length})
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setEditingActividad(null);
                    setActividadModalOpen(true);
                  }}
                  className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-indigo-50 hover:text-indigo-700 hover:border-indigo-200 transition-colors cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                  Nueva
                </button>
              </div>

              {actividades.length === 0 ? (
                <p className="mt-3 text-sm text-slate-500">
                  Aún no has creado opciones. Puedes añadirlas aquí o directamente desde el
                  formulario de nuevo registro con el botón <strong className="font-semibold">+</strong>.
                </p>
              ) : (
                <ul className="mt-3 space-y-2">
                  {actividades.map((actividad) => (
                    <li
                      key={actividad.id}
                      className="flex items-center justify-between gap-2 rounded-xl border border-slate-100 px-3 py-2 hover:bg-slate-50"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span
                          className="w-3.5 h-3.5 rounded-full shrink-0"
                          style={{ backgroundColor: actividad.colorEtiqueta }}
                          aria-hidden="true"
                        />
                        <span className="text-sm font-medium text-slate-800 truncate">
                          {actividad.nombre}
                        </span>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingActividad(actividad);
                            setActividadModalOpen(true);
                          }}
                          aria-label={`Editar ${actividad.nombre}`}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-700 hover:bg-indigo-50 transition-colors cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmTarget({ type: 'actividad', item: actividad })}
                          aria-label={`Eliminar ${actividad.nombre}`}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-red-700 hover:bg-red-50 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>
        </div>
      </div>

      <FloatingButton onClick={handleOpenNewRegistro} label="Nuevo registro" icon={Plus} />

      <AddRegistroModal
        open={registroModalOpen}
        defaultDate={selectedIso}
        initialRegistro={editingRegistro}
        actividades={actividades}
        onClose={() => {
          setRegistroModalOpen(false);
          setEditingRegistro(null);
        }}
        onSave={handleSaveRegistro}
        onCreateActividad={addActividad}
      />

      <AddActividadModal
        open={actividadModalOpen}
        initialActividad={editingActividad}
        onClose={() => {
          setActividadModalOpen(false);
          setEditingActividad(null);
        }}
        onSave={handleSaveActividad}
      />

      <ConfirmDialog
        open={Boolean(confirmTarget)}
        title={
          confirmTarget?.type === 'actividad' ? '¿Eliminar esta opción?' : '¿Eliminar este registro?'
        }
        message={
          confirmTarget?.type === 'actividad'
            ? `Se eliminará "${confirmTarget.item.nombre}" de tu desplegable «Qué se hizo». Los registros históricos conservarán su texto.`
            : 'Esta acción eliminará el registro de forma permanente y no se puede deshacer.'
        }
        confirmLabel="Sí, eliminar"
        busy={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setConfirmTarget(null)}
      />
    </Navbar>
  );
}
