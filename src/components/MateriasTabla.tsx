"use client";

import { useState } from "react";
import Link from "next/link";
import { BotonEliminar } from "@/components/BotonEliminar";
import { eliminarMateriaAction } from "@/actions/materias";

type MateriaItem = {
  id: string;
  nombre: string;
  curso: number;
  cohorte: number;
  carrera: { nombre: string };
  inscripciones: { cicloLectivo: number }[];
};

export function MateriasTabla({ materias }: { materias: MateriaItem[] }) {
  const anioActual = new Date().getFullYear();

  const ciclos = Array.from(
    new Set([
      anioActual,
      ...materias.map((m) => m.cohorte),
      ...materias.flatMap((m) => m.inscripciones.map((i) => i.cicloLectivo)),
    ])
  ).sort((a, b) => b - a);

  const [cicloActivo, setCicloActivo] = useState<number>(anioActual);
  const [carreraActiva, setCarreraActiva] = useState<string>("TODAS");
  const [cursoActivo, setCursoActivo] = useState<number | "TODOS">(1);

  const materiasDelCiclo = materias.filter(
    (m) =>
      m.cohorte === cicloActivo ||
      m.inscripciones.some((i) => i.cicloLectivo === cicloActivo)
  );

  const carrerasDelCiclo = Array.from(
    new Set(materiasDelCiclo.map((m) => m.carrera.nombre))
  ).sort((a, b) => a.localeCompare(b));

  const carreraSeleccionada =
    carreraActiva !== "TODAS" && carrerasDelCiclo.includes(carreraActiva)
      ? carreraActiva
      : "TODAS";

  const materiasPorCarrera =
    carreraSeleccionada === "TODAS"
      ? materiasDelCiclo
      : materiasDelCiclo.filter((m) => m.carrera.nombre === carreraSeleccionada);

  const cursosDisponibles = Array.from(
    new Set([1, 2, 3, 4, ...materiasPorCarrera.map((m) => m.curso)])
  ).sort((a, b) => a - b);

  const materiasVisibles =
    cursoActivo === "TODOS"
      ? materiasPorCarrera
      : materiasPorCarrera.filter((m) => m.curso === cursoActivo);

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
      {/* Nivel 1: Solapas de Año / Ciclo */}
      <div className="flex items-center gap-1 border-b border-slate-200 bg-slate-50 px-4 pt-3 overflow-x-auto">
        {ciclos.map((ciclo) => {
          const totalMaterias = materias.filter(
            (m) =>
              m.cohorte === ciclo ||
              m.inscripciones.some((i) => i.cicloLectivo === ciclo)
          ).length;
          const activo = ciclo === cicloActivo;

          return (
            <button
              key={ciclo}
              type="button"
              onClick={() => {
                setCicloActivo(ciclo);
                setCarreraActiva("TODAS");
                setCursoActivo(1);
              }}
              className={`px-4 py-2 text-sm font-medium rounded-t-lg border-t border-x transition-colors whitespace-nowrap ${
                activo
                  ? "bg-white text-slate-900 border-slate-200 -mb-px"
                  : "bg-transparent text-slate-500 border-transparent hover:text-slate-800"
              }`}
            >
              {ciclo}{" "}
              <span className="ml-1 text-xs bg-slate-200 text-slate-700 px-1.5 py-0.5 rounded-full">
                {totalMaterias}
              </span>
            </button>
          );
        })}
      </div>

      {/* Nivel 2: Selector desplegable de Carreras */}
      <div className="p-4 border-b border-slate-200 bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-col sm:flex-row sm:items-center gap-2 flex-1">
          <label className="text-xs font-semibold text-slate-600 uppercase whitespace-nowrap">
            Carrera:
          </label>
          <select
            value={carreraSeleccionada}
            onChange={(e) => {
              setCarreraActiva(e.target.value);
              setCursoActivo(1);
            }}
            className="border rounded-lg px-3 py-2 text-sm text-slate-900 bg-white sm:min-w-[320px]"
          >
            <option value="TODAS">
              Todas las carreras ({materiasDelCiclo.length} materias)
            </option>
            {carrerasDelCiclo.map((nombre) => {
              const count = materiasDelCiclo.filter(
                (m) => m.carrera.nombre === nombre
              ).length;
              return (
                <option key={nombre} value={nombre}>
                  {nombre} ({count})
                </option>
              );
            })}
          </select>
        </div>

        <span className="text-xs text-slate-500">
          Mostrando {materiasVisibles.length} de {materiasPorCarrera.length} materias
        </span>
      </div>

      {/* Nivel 3: Solapas de Curso (1°, 2°, 3°, 4°) */}
      <div className="flex items-center gap-1 border-b border-slate-200 bg-slate-50/70 px-4 pt-2.5 overflow-x-auto">
        {cursosDisponibles.map((curso) => {
          const count = materiasPorCarrera.filter((m) => m.curso === curso).length;
          const activo = cursoActivo === curso;

          return (
            <button
              key={curso}
              type="button"
              onClick={() => setCursoActivo(curso)}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-t-lg border-t border-x transition-colors whitespace-nowrap ${
                activo
                  ? "bg-white text-blue-700 border-slate-200 -mb-px"
                  : "bg-transparent text-slate-500 border-transparent hover:text-slate-800"
              }`}
            >
              {curso}° Año{" "}
              <span
                className={`ml-1 px-1.5 py-0.5 rounded-full text-[11px] ${
                  activo
                    ? "bg-blue-100 text-blue-700"
                    : "bg-slate-200 text-slate-600"
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}

        <button
          type="button"
          onClick={() => setCursoActivo("TODOS")}
          className={`px-3.5 py-1.5 text-xs font-semibold rounded-t-lg border-t border-x transition-colors whitespace-nowrap ${
            cursoActivo === "TODOS"
              ? "bg-white text-blue-700 border-slate-200 -mb-px"
              : "bg-transparent text-slate-500 border-transparent hover:text-slate-800"
          }`}
        >
          Todos{" "}
          <span
            className={`ml-1 px-1.5 py-0.5 rounded-full text-[11px] ${
              cursoActivo === "TODOS"
                ? "bg-blue-100 text-blue-700"
                : "bg-slate-200 text-slate-600"
            }`}
          >
            {materiasPorCarrera.length}
          </span>
        </button>
      </div>

      {/* Tabla de materias filtradas */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 border-b text-slate-600">
            <tr>
              <th className="p-3">Materia</th>
              {carreraSeleccionada === "TODAS" && <th className="p-3">Carrera</th>}
              <th className="p-3">Año</th>
              <th className="p-3">Cohorte</th>
              <th className="p-3">Inscriptos ({cicloActivo})</th>
              <th className="p-3">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {materiasVisibles.map((m) => {
              const inscriptosCiclo = m.inscripciones.filter(
                (i) => i.cicloLectivo === cicloActivo
              ).length;
              const totalHistorico = m.inscripciones.length;

              return (
                <tr key={m.id} className="hover:bg-slate-50">
                  <td className="p-3 font-medium text-slate-900">{m.nombre}</td>
                  {carreraSeleccionada === "TODAS" && (
                    <td className="p-3 text-slate-600">{m.carrera.nombre}</td>
                  )}
                  <td className="p-3 text-slate-600">{m.curso}° Año</td>
                  <td className="p-3 text-slate-600">{m.cohorte}</td>
                  <td className="p-3 text-slate-700 font-medium">
                    {inscriptosCiclo}
                  </td>
                  <td className="p-3 flex flex-wrap gap-2">
                    <Link
                      href={`/materias/${m.id}`}
                      className="bg-slate-800 hover:bg-slate-900 text-white text-xs px-3 py-1.5 rounded-lg"
                    >
                      Cargar Notas
                    </Link>
                    <BotonEliminar
                      id={m.id}
                      mensaje={`¿Seguro que querés eliminar la materia "${m.nombre}" (${m.cohorte})?`}
                      action={eliminarMateriaAction}
                      disabled={totalHistorico > 0}
                      tituloDisabled="No se puede eliminar porque tiene alumnos inscriptos"
                    />
                  </td>
                </tr>
              );
            })}
            {materiasVisibles.length === 0 && (
              <tr>
                <td
                  colSpan={carreraSeleccionada === "TODAS" ? 6 : 5}
                  className="p-6 text-center text-slate-500"
                >
                  No hay materias cargadas para este filtro.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
