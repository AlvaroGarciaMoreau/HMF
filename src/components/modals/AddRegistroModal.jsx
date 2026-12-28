import { useState } from 'react';
import { Calendar, Clock, Plus, Sparkles, Tag } from 'lucide-react';
import { ModalDialog } from '../ui/ModalDialog';
import { AddActividadModal } from './AddActividadModal';
import { FIELD_LIMITS } from '../../utils/constants';
import { toIsoDate } from '../../utils/dateUtils';
import { validateRegistroPayload } from '../../utils/validation';

function RegistroForm({
  defaultDate,
  initialRegistro,
  actividades,
  onClose,
  onSave,
  onOpenAddActividad,
  selectedActividadOverride,
  onClearActividadOverride,
}) {
  const isEditing = Boolean(initialRegistro?.id);

  const [fecha, setFecha] = useState(initialRegistro?.fecha || defaultDate || toIsoDate());
  const [hora, setHora] = useState(initialRegistro?.hora || '');
  const [actividadIdState, setActividadIdState] = useState(
    initialRegistro?.actividadId || actividades[0]?.id || ''
  );
  const [porno, setPorno] = useState(Boolean(initialRegistro?.porno));
  const [descripcion, setDescripcion] = useState(initialRegistro?.descripcion || '');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const actividadId = selectedActividadOverride || actividadIdState || actividades[0]?.id || '';

  const selectedActividad = actividades.find((item) => item.id === actividadId);
  const isHistoricalOrphanActividad =
    isEditing &&
    initialRegistro?.actividadId &&
    actividadId === initialRegistro.actividadId &&
    !selectedActividad;

  const handleActividadChange = (nextId) => {
    onClearActividadOverride();
    setActividadIdState(nextId);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    const actividadNombre = selectedActividad
      ? selectedActividad.nombre
      : isHistoricalOrphanActividad
        ? initialRegistro.actividadNombre
        : '';

    const validation = validateRegistroPayload({
      fecha,
      hora,
      actividadId,
      actividadNombre,
      porno,
      descripcion,
    });

    if (!validation.valid) {
      setError(validation.error);
      return;
    }

    setSaving(true);
    try {
      await onSave(validation.data);
      onClose();
    } catch (err) {
      setError(err?.message || 'No se pudo guardar el registro. Inténtalo de nuevo.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      {error && (
        <div
          role="alert"
          className="mb-4 rounded-xl bg-red-50 border border-red-200 px-3.5 py-2.5 text-sm text-red-700"
        >
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label
              htmlFor="registro-fecha"
              className="block text-sm font-medium text-slate-700 mb-1"
            >
              Cuándo (fecha) <span aria-hidden="true" className="text-red-500">*</span>
            </label>
            <div className="relative">
              <Calendar
                className="w-4 h-4 text-slate-400 absolute start-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                id="registro-fecha"
                name="fecha"
                type="date"
                required
                value={fecha}
                onChange={(e) => setFecha(e.target.value)}
                className="hmfk-input w-full min-h-12 rounded-xl border border-slate-300 bg-white ps-10 pe-3 py-2 text-slate-900 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 outline-none"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="registro-hora"
              className="block text-sm font-medium text-slate-700 mb-1"
            >
              Hora <span className="text-xs font-normal text-slate-400">(opcional)</span>
            </label>
            <div className="relative">
              <Clock
                className="w-4 h-4 text-slate-400 absolute start-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                id="registro-hora"
                name="hora"
                type="time"
                value={hora}
                onChange={(e) => setHora(e.target.value)}
                className="hmfk-input w-full min-h-12 rounded-xl border border-slate-300 bg-white ps-10 pe-3 py-2 text-slate-900 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 outline-none"
              />
            </div>
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between mb-1">
            <label
              htmlFor="registro-actividad"
              className="block text-sm font-medium text-slate-700"
            >
              Qué se hizo <span aria-hidden="true" className="text-red-500">*</span>
            </label>
            {selectedActividad && (
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600">
                <span
                  className="w-2.5 h-2.5 rounded-full"
                  style={{ backgroundColor: selectedActividad.colorEtiqueta }}
                  aria-hidden="true"
                />
                {selectedActividad.nombre}
              </span>
            )}
          </div>

          <div className="flex items-stretch gap-2">
            <div className="relative flex-1">
              <Tag
                className="w-4 h-4 text-slate-400 absolute start-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <select
                id="registro-actividad"
                name="actividadId"
                required
                value={actividadId}
                onChange={(e) => handleActividadChange(e.target.value)}
                className="hmfk-input w-full min-h-12 rounded-xl border border-slate-300 bg-white ps-10 pe-8 py-2 text-slate-900 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 outline-none"
              >
                <option value="" disabled>
                  {actividades.length === 0
                    ? 'Añade una opción con el botón +'
                    : 'Selecciona qué se hizo'}
                </option>
                {isHistoricalOrphanActividad && (
                  <option value={initialRegistro.actividadId}>
                    {initialRegistro.actividadNombre} (eliminada)
                  </option>
                )}
                {actividades.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.nombre}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={onOpenAddActividad}
              aria-label="Añadir nueva opción en Qué se hizo"
              title="Añadir nueva opción en Qué se hizo"
              className="shrink-0 min-w-12 min-h-12 inline-flex items-center justify-center rounded-xl border border-indigo-200 bg-indigo-50 text-indigo-700 hover:bg-indigo-100 transition-colors cursor-pointer"
            >
              <Plus className="w-5 h-5" aria-hidden="true" />
            </button>
          </div>

          {actividades.length === 0 && (
            <button
              type="button"
              onClick={onOpenAddActividad}
              className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 hover:text-indigo-700 cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
              Añadir tu primera opción sin perder este formulario
            </button>
          )}
        </div>

        <div
          className={`flex items-center gap-3 min-h-12 px-3.5 py-2.5 rounded-xl border transition-colors ${
            porno
              ? 'border-indigo-300 bg-indigo-50/70'
              : 'border-slate-300 bg-white hover:bg-slate-50'
          }`}
        >
          <input
            id="registro-porno"
            name="porno"
            type="checkbox"
            checked={porno}
            onChange={(e) => setPorno(e.target.checked)}
            aria-describedby="registro-porno-hint"
            className="w-5 h-5 rounded border-slate-300 accent-indigo-600 cursor-pointer shrink-0"
          />
          <div className="min-w-0">
            <label
              htmlFor="registro-porno"
              className="block text-sm font-medium text-slate-800 cursor-pointer select-none"
            >
              Porno
            </label>
            <p id="registro-porno-hint" className="text-xs text-slate-500">
              Marca esta casilla si se utilizó porno en este registro.
            </p>
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between mb-1">
            <label
              htmlFor="registro-descripcion"
              className="block text-sm font-medium text-slate-700"
            >
              Descripción / Observaciones
            </label>
            <span className="text-xs text-slate-400">
              {descripcion.length}/{FIELD_LIMITS.DESCRIPCION_MAX}
            </span>
          </div>
          <textarea
            id="registro-descripcion"
            name="descripcion"
            rows={4}
            maxLength={FIELD_LIMITS.DESCRIPCION_MAX}
            value={descripcion}
            onChange={(e) => setDescripcion(e.target.value)}
            placeholder="Añade detalles, notas u observaciones de este momento..."
            className="hmfk-input w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 outline-none resize-y"
          />
        </div>

        <div className="pt-2 flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="min-h-12 px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={saving}
            className="min-h-12 px-6 py-2.5 rounded-xl bg-indigo-600 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60 transition-colors cursor-pointer"
          >
            {saving ? 'Guardando...' : isEditing ? 'Actualizar registro' : 'Guardar registro'}
          </button>
        </div>
      </form>
    </>
  );
}

export function AddRegistroModal({
  open,
  defaultDate,
  initialRegistro = null,
  actividades = [],
  onClose,
  onSave,
  onCreateActividad,
}) {
  const isEditing = Boolean(initialRegistro?.id);
  const [showAddActividad, setShowAddActividad] = useState(false);
  const [createdActividadId, setCreatedActividadId] = useState('');

  const handleClose = () => {
    setCreatedActividadId('');
    onClose();
  };

  const handleQuickCreateActividad = async (actividadData) => {
    const created = await onCreateActividad(actividadData);
    if (created?.id) {
      setCreatedActividadId(created.id);
    }
  };

  const formKey = initialRegistro?.id || `new-${defaultDate || 'today'}`;

  return (
    <>
      <ModalDialog
        open={open}
        onClose={handleClose}
        title={isEditing ? 'Editar registro' : 'Nuevo registro'}
        subtitle="Todos los datos se guardan de forma privada en tu cuenta."
      >
        {open && (
          <RegistroForm
            key={formKey}
            defaultDate={defaultDate}
            initialRegistro={initialRegistro}
            actividades={actividades}
            onClose={handleClose}
            onSave={onSave}
            onOpenAddActividad={() => setShowAddActividad(true)}
            selectedActividadOverride={createdActividadId}
            onClearActividadOverride={() => setCreatedActividadId('')}
          />
        )}
      </ModalDialog>

      <AddActividadModal
        open={showAddActividad}
        onClose={() => setShowAddActividad(false)}
        onSave={handleQuickCreateActividad}
      />
    </>
  );
}
