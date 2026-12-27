import { useState } from 'react';
import { Check } from 'lucide-react';
import { ModalDialog } from '../ui/ModalDialog';
import { ETIQUETA_COLORS, FIELD_LIMITS } from '../../utils/constants';
import { validateActividadPayload } from '../../utils/validation';

function ActividadForm({ initialActividad, onClose, onSave }) {
  const isEditing = Boolean(initialActividad?.id);
  const [nombre, setNombre] = useState(initialActividad?.nombre || '');
  const [colorEtiqueta, setColorEtiqueta] = useState(
    initialActividad?.colorEtiqueta || ETIQUETA_COLORS[0].hex
  );
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    const validation = validateActividadPayload({ nombre, colorEtiqueta });
    if (!validation.valid) {
      setError(validation.error);
      return;
    }

    setSaving(true);
    try {
      await onSave(validation.data);
      onClose();
    } catch (err) {
      setError(err?.message || 'No se pudo guardar la opción. Inténtalo de nuevo.');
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
        <div>
          <label
            htmlFor="actividad-nombre"
            className="block text-sm font-medium text-slate-700 mb-1"
          >
            Qué se hizo <span aria-hidden="true" className="text-red-500">*</span>
          </label>
          <input
            id="actividad-nombre"
            name="nombre"
            type="text"
            required
            autoFocus
            maxLength={FIELD_LIMITS.NOMBRE_MAX}
            value={nombre}
            onChange={(e) => setNombre(e.target.value)}
            placeholder="Ej. Rápido, Romántico, Escapada..."
            className="hmfk-input w-full min-h-12 rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 outline-none"
          />
        </div>

        <fieldset>
          <legend className="block text-sm font-medium text-slate-700 mb-2">
            Color de etiqueta
          </legend>
          <div className="grid grid-cols-5 gap-2.5">
            {ETIQUETA_COLORS.map((color) => {
              const selected = colorEtiqueta.toLowerCase() === color.hex.toLowerCase();
              return (
                <label
                  key={color.hex}
                  className={`relative flex items-center justify-center min-h-11 rounded-xl border-2 cursor-pointer transition-all ${
                    selected
                      ? 'border-slate-900 ring-2 ring-indigo-500/30 scale-[1.04]'
                      : 'border-transparent hover:border-slate-300'
                  }`}
                  style={{ backgroundColor: color.hex }}
                >
                  <input
                    type="radio"
                    name="colorEtiqueta"
                    value={color.hex}
                    checked={selected}
                    onChange={() => setColorEtiqueta(color.hex)}
                    className="visually-hidden"
                    aria-label={color.name}
                  />
                  {selected && (
                    <Check className="w-5 h-5 text-white drop-shadow" aria-hidden="true" />
                  )}
                </label>
              );
            })}
          </div>
        </fieldset>

        <div className="pt-2 flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="min-h-11 px-4 py-2 rounded-xl border border-slate-300 bg-white text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={saving}
            className="min-h-11 px-5 py-2 rounded-xl bg-indigo-600 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60 transition-colors cursor-pointer"
          >
            {saving ? 'Guardando...' : isEditing ? 'Guardar cambios' : 'Añadir opción'}
          </button>
        </div>
      </form>
    </>
  );
}

export function AddActividadModal({ open, initialActividad = null, onClose, onSave }) {
  const isEditing = Boolean(initialActividad?.id);
  const formKey = initialActividad?.id || 'new-actividad';

  return (
    <ModalDialog
      open={open}
      onClose={onClose}
      title={isEditing ? 'Editar opción de «Qué se hizo»' : 'Añadir «Qué se hizo»'}
      subtitle="Se guardará en tu lista privada y estará disponible al instante."
      maxWidthClass="sm:max-w-md"
    >
      {open && (
        <ActividadForm
          key={formKey}
          initialActividad={initialActividad}
          onClose={onClose}
          onSave={onSave}
        />
      )}
    </ModalDialog>
  );
}
