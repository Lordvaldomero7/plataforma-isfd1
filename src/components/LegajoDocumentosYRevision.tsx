"use client";

import { useActionState } from "react";
import { subirDocumentoAlumnoAction, revisarLegajoAction } from "@/actions/legajo";

type Props = {
  alumnoId: string;
  fotoCarnetUrl: string | null;
  actaNacimientoUrl: string | null;
  legajoRevisado: boolean;
  observaciones: string | null;
  revisadoPorNombre: string | null;
  fechaRevision: string | null;
};

export function LegajoDocumentosYRevision({
  alumnoId,
  fotoCarnetUrl,
  actaNacimientoUrl,
  legajoRevisado,
  observaciones,
  revisadoPorNombre,
  fechaRevision,
}: Props) {
  const [fotoState, fotoAction, fotoPending] = useActionState(subirDocumentoAlumnoAction, {});
  const [actaState, actaAction, actaPending] = useActionState(subirDocumentoAlumnoAction, {});
  const [revState, revAction, revPending] = useActionState(revisarLegajoAction, {});

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {/* Documentación digitalizada */}
      <div className="bg-white p-5 rounded-xl shadow-sm border border-slate-200 space-y-5">
        <h2 className="font-semibold text-slate-800">Documentación del Legajo</h2>

        {/* Subir Foto Carnet */}
        <form action={fotoAction} className="space-y-2 border-b pb-4">
          <input type="hidden" name="alumnoId" value={alumnoId} />
          <input type="hidden" name="tipo" value="foto" />
          <label className="block text-xs font-medium text-slate-600">
            Foto Carnet (JPG / PNG)
          </label>
          <div className="flex flex-wrap items-center gap-2">
            <input
              type="file"
              name="file"
              accept="image/*"
              required
              className="text-xs text-slate-700 file:mr-2 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:bg-blue-50 file:text-blue-700"
            />
            <button
              type="submit"
              disabled={fotoPending}
              className="bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white text-xs font-medium px-3 py-1.5 rounded-lg"
            >
              {fotoPending ? "Subiendo..." : fotoCarnetUrl ? "Cambiar foto" : "Subir foto"}
            </button>
          </div>
          {fotoState?.error && <p className="text-xs text-red-600">{fotoState.error}</p>}
          {fotoState?.ok && <p className="text-xs text-emerald-700">{fotoState.ok}</p>}
        </form>

        {/* Subir Acta de Nacimiento */}
        <form action={actaAction} className="space-y-2">
          <input type="hidden" name="alumnoId" value={alumnoId} />
          <input type="hidden" name="tipo" value="acta" />
          <div className="flex items-center justify-between">
            <label className="block text-xs font-medium text-slate-600">
              Acta de Nacimiento (Foto o PDF)
            </label>
            {actaNacimientoUrl && (
              <a
                href={actaNacimientoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-medium text-blue-600 hover:underline"
              >
                Ver Acta cargada ↗
              </a>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <input
              type="file"
              name="file"
              accept="image/*,.pdf"
              required
              className="text-xs text-slate-700 file:mr-2 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:bg-blue-50 file:text-blue-700"
            />
            <button
              type="submit"
              disabled={actaPending}
              className="bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white text-xs font-medium px-3 py-1.5 rounded-lg"
            >
              {actaPending ? "Subiendo..." : actaNacimientoUrl ? "Reemplazar acta" : "Subir acta"}
            </button>
          </div>
          {actaState?.error && <p className="text-xs text-red-600">{actaState.error}</p>}
          {actaState?.ok && <p className="text-xs text-emerald-700">{actaState.ok}</p>}
        </form>
      </div>

      {/* Revisión de Planilla */}
      <div className="bg-white p-5 rounded-xl shadow-sm border border-slate-200 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold text-slate-800">Revisión de Planilla</h2>
          <span
            className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
              legajoRevisado
                ? "bg-emerald-100 text-emerald-800"
                : "bg-amber-100 text-amber-800"
            }`}
          >
            {legajoRevisado ? "Revisado" : "Pendiente de revisión"}
          </span>
        </div>

        {legajoRevisado && revisadoPorNombre && (
          <p className="text-xs text-slate-500">
            Verificado por <strong className="text-slate-700">{revisadoPorNombre}</strong>
            {fechaRevision ? ` el ${fechaRevision}` : ""}.
          </p>
        )}

        <form action={revAction} className="space-y-3">
          <input type="hidden" name="alumnoId" value={alumnoId} />
          <input type="hidden" name="legajoRevisado" value={String(!legajoRevisado)} />

          <div>
            <label className="block text-xs text-slate-500 mb-1">
              Observaciones del legajo (opcional)
            </label>
            <textarea
              name="observaciones"
              rows={3}
              defaultValue={observaciones || ""}
              placeholder="Ej: Falta fotocopia legible del título secundario..."
              className="w-full border rounded-lg px-3 py-2 text-sm text-slate-900"
            />
          </div>

          {revState?.error && <p className="text-xs text-red-600">{revState.error}</p>}
          {revState?.ok && <p className="text-xs text-emerald-700">{revState.ok}</p>}

          <button
            type="submit"
            disabled={revPending}
            className={`w-full text-white text-sm font-medium py-2 rounded-lg ${
              legajoRevisado
                ? "bg-amber-600 hover:bg-amber-700"
                : "bg-emerald-600 hover:bg-emerald-700"
            }`}
          >
            {revPending
              ? "Guardando..."
              : legajoRevisado
              ? "Marcar nuevamente como Pendiente"
              : "Confirmar y Marcar como Revisado"}
          </button>
        </form>
      </div>
    </div>
  );
}
