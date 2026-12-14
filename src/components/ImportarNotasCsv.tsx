"use client";

import { useActionState } from "react";
import { importarNotasCsvAction, type NotasCsvState } from "@/actions/materias";

const PLANTILLA_NOTAS_CSV = [
  "dni,cicloLectivo,condicion,estado,notaFinal,libroFolio",
  "40123456,2026,CURSA,PROMOCIONADO,9,L1 F12",
  "41987654,2026,RECURSANTE,REGULAR,6.5,",
].join("\n");

export function ImportarNotasCsv({ materiaId }: { materiaId: string }) {
  const [state, formAction, isPending] = useActionState<NotasCsvState, FormData>(
    importarNotasCsvAction,
    {}
  );

  function descargarPlantilla() {
    const blob = new Blob(["\uFEFF" + PLANTILLA_NOTAS_CSV], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "plantilla_notas.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="bg-white p-5 rounded-xl shadow-sm border border-slate-200 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-semibold text-slate-800">Importar Notas Finales (CSV)</h2>
          <p className="text-xs text-slate-500">
            Inscribe y actualiza notas automáticamente buscando por DNI. Estados válidos: CURSANDO, REGULAR, PROMOCIONADO, APROBADO, CONDICIONAL, LIBRE.
          </p>
        </div>
        <button
          type="button"
          onClick={descargarPlantilla}
          className="text-xs bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium px-3 py-2 rounded-lg border border-slate-300"
        >
          Descargar plantilla CSV
        </button>
      </div>

      <form action={formAction} className="flex flex-wrap items-center gap-3">
        <input type="hidden" name="materiaId" value={materiaId} />
        <input
          type="file"
          name="file"
          accept=".csv,text/csv"
          required
          className="text-sm text-slate-700 file:mr-3 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
        />
        <button
          type="submit"
          disabled={isPending}
          className="bg-emerald-600 hover:bg-emerald-700 disabled:bg-emerald-400 text-white text-sm font-medium px-4 py-2 rounded-lg"
        >
          {isPending ? "Importando..." : "Importar Notas"}
        </button>
      </form>

      {state.error && (
        <p className="text-sm text-red-600 bg-red-50 p-2 rounded">{state.error}</p>
      )}

      {state.procesados !== undefined && (
        <div className="text-sm bg-slate-50 border border-slate-200 p-3 rounded-lg space-y-2">
          <p className="text-slate-800 font-medium">
            Resultado: <span className="text-emerald-700">{state.procesados} notas cargadas/actualizadas</span> •{" "}
            <span className="text-red-700">{state.errores?.length || 0} con error</span>
          </p>
          {state.errores && state.errores.length > 0 && (
            <ul className="list-disc list-inside text-xs text-red-600 max-h-32 overflow-y-auto">
              {state.errores.map((err, idx) => (
                <li key={idx}>{err}</li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
