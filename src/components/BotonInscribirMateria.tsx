"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { inscribirMateriaIndividualAction } from "@/actions/matriculas";

export function BotonInscribirMateria({
  alumnoId,
  materiaId,
}: {
  alumnoId: string;
  materiaId: string;
}) {
  const router = useRouter();
  const [tipo, setTipo] = useState("CURSA");
  const [isPending, startTransition] = useTransition();

  function inscribir() {
    startTransition(async () => {
      const fd = new FormData();
      fd.set("alumnoId", alumnoId);
      fd.set("materiaId", materiaId);
      fd.set("tipo", tipo);
      await inscribirMateriaIndividualAction(fd);
      router.refresh();
    });
  }

  return (
    <div className="inline-flex items-center gap-1.5">
      <select
        value={tipo}
        onChange={(e) => setTipo(e.target.value)}
        disabled={isPending}
        className="border rounded px-1.5 py-1 text-xs text-slate-800 bg-white"
      >
        <option value="CURSA">Cursando</option>
        <option value="RECURSANTE">Recursante</option>
        <option value="LIBRE">Libre</option>
      </select>
      <button
        type="button"
        disabled={isPending}
        onClick={inscribir}
        className="bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-xs font-medium px-2.5 py-1 rounded"
      >
        {isPending ? "..." : "+ Inscribir"}
      </button>
    </div>
  );
}
