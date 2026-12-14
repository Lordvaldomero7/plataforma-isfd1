"use client";

import { useActionState } from "react";
import { importarAlumnosCsvAction, type CsvImportState } from "@/actions/alumnos";

const estadoInicial: CsvImportState = {};

const ENCABEZADOS = [
  "nombre",
  "apellido",
  "dni",
  "cuil",
  "lugarNacimiento",
  "fechaNacimiento",
  "genero",
  "anioMatricula",
  "cohorte",
  "curso",
  "carrera",
  "tituloSecundario",
  "actaNacimiento",
  "tieneObraSocial",
  "obraSocialDetalle",
  "cobraAsignacion",
  "tieneDiscapacidad",
  "discapacidadDetalle",
];

const FILA_EJEMPLO = [
  "María",
  "Gómez",
  "42123456",
  "27-42123456-8",
  "Santiago del Estero",
  "15/03/2003",
  "Femenino",
  String(new Date().getFullYear()),
  String(new Date().getFullYear()),
  "1",
  "Profesorado de Educación Primaria",
  "ENTREGADO",
  "si",
  "si",
  "IOSEP",
  "no",
  "no",
  "",
];

export function ImportarAlumnosCsv() {
  const [state, formAction, isPending] = useActionState(
    importarAlumnosCsvAction,
    estadoInicial
  );

  function descargarPlantilla() {
    const contenido = `\uFEFF${ENCABEZADOS.join(",")}\n${FILA_EJEMPLO.join(",")}\n`;
    const blob = new Blob([contenido], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "plantilla-alumnos.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-slate-800">Importación masiva (CSV)</h2>
          <p className="text-xs text-slate-500">
            Subí un archivo .csv con los datos de los alumnos para cargarlos automáticamente.
          </p>
        </div>

        <button
          type="button"
          onClick={descargarPlantilla}
          className="text-xs font-medium bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-300 px-3 py-2 rounded-lg"
        >
          ⬇ Descargar plantilla CSV
        </button>
      </div>

      <form action={formAction} className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
        <input
          type="file"
          name="file"
          accept=".csv,text/csv"
          required
          className="text-sm text-slate-700 file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-medium file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 flex-1 border rounded-lg p-1.5"
        />
        <button
          type="submit"
          disabled={isPending}
          className="bg-emerald-600 hover:bg-emerald-700 disabled:bg-emerald-400 text-white text-sm font-medium px-4 py-2.5 rounded-lg"
        >
          {isPending ? "Importando..." : "Importar CSV"}
        </button>
      </form>

      {state.error && (
        <p className="text-sm text-red-600 bg-red-50 p-3 rounded-lg">{state.error}</p>
      )}

      {(state.creados !== undefined || state.omitidos !== undefined) && (
        <div className="text-sm bg-emerald-50 text-emerald-800 p-3 rounded-lg space-y-1">
          <p>
            <strong>Importación finalizada:</strong> {state.creados ?? 0} creados,{" "}
            {state.omitidos ?? 0} omitidos por DNI/CUIL duplicado.
          </p>
        </div>
      )}

      {state.errores && state.errores.length > 0 && (
        <div className="text-xs bg-amber-50 text-amber-900 p-3 rounded-lg space-y-1 max-h-40 overflow-y-auto">
          <p className="font-semibold">Filas con observaciones ({state.errores.length}):</p>
          <ul className="list-disc pl-4 space-y-0.5">
            {state.errores.map((err, i) => (
              <li key={i}>{err}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
