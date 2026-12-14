"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { BotonEliminar } from "@/components/BotonEliminar";
import {
  actualizarNotasMasivoAction,
  eliminarInscripcionAction,
} from "@/actions/materias";

type InscripcionItem = {
  id: string;
  cicloLectivo: number;
  condicion: string;
  estado: string;
  notaFinal: number | null;
  libroFolio: string | null;
  updatedAt: string;
  actualizadoPor: {
    nombre: string;
    email: string;
  } | null;
  alumno: {
    id: string;
    nombre: string;
    apellido: string;
    dni: string;
  };
};

type FilaDraft = {
  condicion: string;
  estado: string;
  notaFinal: string;
  libroFolio: string;
};

function formatearFecha(iso: string) {
  return new Intl.DateTimeFormat("es-AR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "America/Argentina/Buenos_Aires",
  }).format(new Date(iso));
}

function construirDrafts(inscripciones: InscripcionItem[]) {
  const mapa: Record<string, FilaDraft> = {};
  for (const i of inscripciones) {
    mapa[i.id] = {
      condicion: i.condicion,
      estado: i.estado,
      notaFinal: i.notaFinal !== null ? String(i.notaFinal) : "",
      libroFolio: i.libroFolio ?? "",
    };
  }
  return mapa;
}

export function InscripcionesPorCiclo({
  materiaId,
  materiaNombre,
  inscripciones,
}: {
  materiaId: string;
  materiaNombre: string;
  inscripciones: InscripcionItem[];
}) {
  const router = useRouter();
  const anioActual = new Date().getFullYear();

  const ciclos = Array.from(
    new Set([anioActual, ...inscripciones.map((i) => i.cicloLectivo)])
  ).sort((a, b) => b - a);

  const [cicloActivo, setCicloActivo] = useState<number>(ciclos[0]);
  const [drafts, setDrafts] = useState<Record<string, FilaDraft>>(() =>
    construirDrafts(inscripciones)
  );
  const [guardando, setGuardando] = useState(false);
  const [mensaje, setMensaje] = useState<string | null>(null);

  useEffect(() => {
    setDrafts(construirDrafts(inscripciones));
  }, [inscripciones]);

  const filtradas = inscripciones.filter((i) => i.cicloLectivo === cicloActivo);

  function actualizarCampo(id: string, campo: keyof FilaDraft, valor: string) {
    setDrafts((prev) => ({
      ...prev,
      [id]: {
        ...prev[id],
        [campo]: valor,
      },
    }));
  }

  async function guardarFila(id: string) {
    const fila = drafts[id];
    if (!fila) return;
    setGuardando(true);
    setMensaje(null);
    const res = await actualizarNotasMasivoAction(materiaId, [
      { inscripcionId: id, ...fila },
    ]);
    setGuardando(false);
    if (res.ok) {
      setMensaje("Nota guardada correctamente.");
      router.refresh();
    }
  }

  async function guardarTodos() {
    if (filtradas.length === 0) return;
    setGuardando(true);
    setMensaje(null);

    const payload = filtradas.map((i) => ({
      inscripcionId: i.id,
      ...(drafts[i.id] ?? {
        condicion: i.condicion,
        estado: i.estado,
        notaFinal: i.notaFinal !== null ? String(i.notaFinal) : "",
        libroFolio: i.libroFolio ?? "",
      }),
    }));

    const res = await actualizarNotasMasivoAction(materiaId, payload);
    setGuardando(false);
    if (res.ok) {
      setMensaje(`Se actualizaron ${res.count} alumno(s) del ciclo ${cicloActivo}.`);
      router.refresh();
    }
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50 px-4 pt-3">
        <div className="flex items-center gap-1 overflow-x-auto">
          {ciclos.map((ciclo) => {
            const cantidad = inscripciones.filter((i) => i.cicloLectivo === ciclo).length;
            const activo = ciclo === cicloActivo;
            return (
              <button
                key={ciclo}
                type="button"
                onClick={() => {
                  setCicloActivo(ciclo);
                  setMensaje(null);
                }}
                className={`px-4 py-2 text-sm font-medium rounded-t-lg border-t border-x transition-colors whitespace-nowrap ${
                  activo
                    ? "bg-white text-slate-900 border-slate-200 -mb-px"
                    : "bg-transparent text-slate-500 border-transparent hover:text-slate-800"
                }`}
              >
                {ciclo}{" "}
                <span className="ml-1 text-xs bg-slate-200 text-slate-700 px-1.5 py-0.5 rounded-full">
                  {cantidad}
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-3 pb-2">
          {mensaje && (
            <span className="text-xs font-medium text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-lg">
              {mensaje}
            </span>
          )}
          {filtradas.length > 0 && (
            <button
              type="button"
              disabled={guardando}
              onClick={guardarTodos}
              className="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-xs font-semibold px-4 py-2 rounded-lg"
            >
              {guardando ? "Guardando..." : "Modificar todos"}
            </button>
          )}
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 border-b text-slate-600">
            <tr>
              <th className="p-3">Alumno</th>
              <th className="p-3">Condición</th>
              <th className="p-3">Estado</th>
              <th className="p-3">Nota Final</th>
              <th className="p-3">Libro / Folio</th>
              <th className="p-3">Guardar</th>
              <th className="p-3">Última modificación</th>
              <th className="p-3">Quitar</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {filtradas.map((insc) => {
              const fila = drafts[insc.id] ?? {
                condicion: insc.condicion,
                estado: insc.estado,
                notaFinal: insc.notaFinal !== null ? String(insc.notaFinal) : "",
                libroFolio: insc.libroFolio ?? "",
              };

              return (
                <tr key={insc.id} className="hover:bg-slate-50">
                  <td className="p-3 font-medium text-slate-900">
                    {insc.alumno.apellido}, {insc.alumno.nombre}
                    <div className="text-xs text-slate-400">DNI: {insc.alumno.dni}</div>
                  </td>

                  <td className="p-2">
                    <select
                      value={fila.condicion}
                      onChange={(e) => actualizarCampo(insc.id, "condicion", e.target.value)}
                      className="border rounded px-2 py-1 text-slate-900 bg-white text-xs"
                    >
                      <option value="CURSA">Cursa</option>
                      <option value="RECURSANTE">Recursante</option>
                    </select>
                  </td>

                  <td className="p-2">
                    <select
                      value={fila.estado}
                      onChange={(e) => actualizarCampo(insc.id, "estado", e.target.value)}
                      className="border rounded px-2 py-1 text-slate-900 bg-white text-xs"
                    >
                      <option value="CURSANDO">Cursando</option>
                      <option value="REGULAR">Regular</option>
                      <option value="PROMOCIONADO">Promocionado</option>
                      <option value="APROBADO">Aprobado</option>
                      <option value="LIBRE">Libre</option>
                      <option value="CONDICIONAL">Condicional</option>
                    </select>
                  </td>

                  <td className="p-2">
                    <input
                      type="number"
                      step="0.5"
                      min="1"
                      max="10"
                      value={fila.notaFinal}
                      onChange={(e) => actualizarCampo(insc.id, "notaFinal", e.target.value)}
                      placeholder="1-10"
                      className="border rounded px-2 py-1 text-slate-900 text-xs w-20"
                    />
                  </td>

                  <td className="p-2">
                    <input
                      type="text"
                      value={fila.libroFolio}
                      onChange={(e) => actualizarCampo(insc.id, "libroFolio", e.target.value)}
                      placeholder="Ej: L2 F45"
                      className="border rounded px-2 py-1 text-slate-900 text-xs w-24"
                    />
                  </td>

                  <td className="p-2">
                    <button
                      type="button"
                      disabled={guardando}
                      onClick={() => guardarFila(insc.id)}
                      className="bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-xs font-medium px-3 py-1.5 rounded"
                    >
                      Guardar
                    </button>
                  </td>

                  <td className="p-3 text-xs text-slate-600 whitespace-nowrap">
                    {insc.actualizadoPor ? (
                      <div>
                        <div className="font-medium text-slate-800">
                          {insc.actualizadoPor.nombre || insc.actualizadoPor.email}
                        </div>
                        <div className="text-slate-400">{formatearFecha(insc.updatedAt)}</div>
                      </div>
                    ) : (
                      <span className="text-slate-400">Sin modificaciones</span>
                    )}
                  </td>

                  <td className="p-3">
                    <BotonEliminar
                      id={insc.id}
                      mensaje={`¿Desinscribir a ${insc.alumno.apellido}, ${insc.alumno.nombre} de ${materiaNombre} (${insc.cicloLectivo})?`}
                      action={eliminarInscripcionAction}
                    />
                  </td>
                </tr>
              );
            })}
            {filtradas.length === 0 && (
              <tr>
                <td colSpan={8} className="p-6 text-center text-slate-500">
                  No hay alumnos inscriptos en el ciclo lectivo {cicloActivo}.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
