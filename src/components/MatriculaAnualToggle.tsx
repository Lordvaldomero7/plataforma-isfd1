"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { toggleMatriculaActualAction } from "@/actions/matriculas";

export function MatriculaAnualToggle({
  alumnoId,
  anio,
  curso,
  pagada,
}: {
  alumnoId: string;
  anio: number;
  curso: number;
  pagada: boolean;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  function cambiarEstado(nuevoEstado: boolean) {
    if (nuevoEstado === pagada) return;
    startTransition(async () => {
      const fd = new FormData();
      fd.set("alumnoId", alumnoId);
      fd.set("anio", String(anio));
      fd.set("curso", String(curso));
      fd.set("pagada", String(nuevoEstado));
      await toggleMatriculaActualAction(fd);
      router.refresh();
    });
  }

  return (
    <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200 flex flex-wrap items-center justify-between gap-4">
      <div className="flex items-center gap-3">
        <span className="text-sm font-semibold text-slate-800">
          Matrícula {anio} — ¿Pagada?
        </span>
        <span
          className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
            pagada
              ? "bg-emerald-100 text-emerald-800"
              : "bg-red-100 text-red-700"
          }`}
        >
          {pagada ? "SÍ (Matriculado)" : "NO (Pendiente)"}
        </span>
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          disabled={isPending}
          onClick={() => cambiarEstado(true)}
          className={`px-4 py-1.5 text-xs font-semibold rounded-lg border transition-colors ${
            pagada
              ? "bg-emerald-600 text-white border-emerald-600"
              : "bg-white text-slate-700 border-slate-300 hover:bg-emerald-50"
          }`}
        >
          Sí, pagada
        </button>
        <button
          type="button"
          disabled={isPending}
          onClick={() => cambiarEstado(false)}
          className={`px-4 py-1.5 text-xs font-semibold rounded-lg border transition-colors ${
            !pagada
              ? "bg-red-600 text-white border-red-600"
              : "bg-white text-slate-700 border-slate-300 hover:bg-red-50"
          }`}
        >
          No pagada
        </button>
      </div>
    </div>
  );
}
