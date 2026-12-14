"use client";

import { useActionState } from "react";
import { crearMateriaAction } from "@/actions/materias";

type Carrera = { id: string; nombre: string };

export function MateriaForm({ carreras }: { carreras: Carrera[] }) {
  const [state, formAction, isPending] = useActionState(crearMateriaAction, {});
  const anioActual = new Date().getFullYear();

  return (
    <form action={formAction} className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 space-y-4">
      <h2 className="text-lg font-semibold text-slate-800">Nueva Materia</h2>
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <input
          name="nombre"
          placeholder="Nombre de la materia (ej: Fonética I)"
          required
          className="border rounded-lg px-3 py-2 text-slate-900"
        />
        <select name="carreraId" required className="border rounded-lg px-3 py-2 text-slate-900 bg-white">
          <option value="">Seleccionar carrera...</option>
          {carreras.map((c) => (
            <option key={c.id} value={c.id}>{c.nombre}</option>
          ))}
        </select>
        <select name="curso" defaultValue={1} className="border rounded-lg px-3 py-2 text-slate-900 bg-white">
          {[1, 2, 3, 4].map((n) => (
            <option key={n} value={n}>{n}° Año</option>
          ))}
        </select>
        <input
          name="cohorte"
          type="number"
          min={2000}
          max={2100}
          defaultValue={anioActual}
          required
          placeholder="Cohorte (ej: 2026)"
          className="border rounded-lg px-3 py-2 text-slate-900"
        />
      </div>

      {state?.error && <p className="text-sm text-red-600 bg-red-50 p-2 rounded">{state.error}</p>}
      {state?.ok && <p className="text-sm text-green-700 bg-green-50 p-2 rounded">Materia creada correctamente.</p>}

      <button
        type="submit"
        disabled={isPending}
        className="bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-medium px-5 py-2 rounded-lg"
      >
        {isPending ? "Guardando..." : "Crear Materia"}
      </button>
    </form>
  );
}
