"use client";

import { useActionState } from "react";
import { inscribirAlumnoAction } from "@/actions/materias";

type AlumnoItem = { id: string; nombre: string; apellido: string; dni: string };

export function InscripcionForm({ materiaId, alumnos }: { materiaId: string; alumnos: AlumnoItem[] }) {
  const [state, formAction, isPending] = useActionState(inscribirAlumnoAction, {});
  const anioActual = new Date().getFullYear();

  return (
    <form action={formAction} className="bg-white p-5 rounded-xl shadow-sm border border-slate-200 space-y-4">
      <h2 className="text-base font-semibold text-slate-800">Inscribir Alumno a esta Materia</h2>
      <input type="hidden" name="materiaId" value={materiaId} />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <select name="alumnoId" required className="border rounded-lg px-3 py-2 text-slate-900 bg-white">
          <option value="">Seleccionar alumno...</option>
          {alumnos.map((a) => (
            <option key={a.id} value={a.id}>
              {a.apellido}, {a.nombre} (DNI: {a.dni})
            </option>
          ))}
        </select>

        <select name="condicion" defaultValue="CURSA" className="border rounded-lg px-3 py-2 text-slate-900 bg-white">
          <option value="CURSA">Cursa</option>
          <option value="RECURSANTE">Recursante</option>
        </select>

        <input
          name="cicloLectivo"
          type="number"
          defaultValue={anioActual}
          min={2000}
          max={2035}
          className="border rounded-lg px-3 py-2 text-slate-900"
        />
      </div>

      {state?.error && <p className="text-sm text-red-600 bg-red-50 p-2 rounded">{state.error}</p>}
      {state?.ok && <p className="text-sm text-green-700 bg-green-50 p-2 rounded">Alumno inscripto.</p>}

      <button
        type="submit"
        disabled={isPending}
        className="bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white text-sm font-medium px-4 py-2 rounded-lg"
      >
        {isPending ? "Inscribiendo..." : "Inscribir Alumno"}
      </button>
    </form>
  );
}
