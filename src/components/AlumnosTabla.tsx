"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { BotonEliminar } from "@/components/BotonEliminar";
import { eliminarAlumnoAction } from "@/actions/alumnos";
import { matricularAlumnoAction, eliminarMatriculaAction } from "@/actions/matriculas";

type MateriaItem = {
  id: string;
  nombre: string;
  curso: number;
};

type AlumnoItem = {
  id: string;
  nombre: string;
  apellido: string;
  dni: string;
  cohorte: number;
  curso: number;
  legajoRevisado: boolean;
  carrera: { nombre: string; materias: MateriaItem[] };
  matriculas: { id: string; anio: number; curso: number }[];
};

function normalizar(texto: string) {
  return texto
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

export function AlumnosTabla({ alumnos }: { alumnos: AlumnoItem[] }) {
  const router = useRouter();
  const anioActual = new Date().getFullYear();

  const [busqueda, setBusqueda] = useState("");
  const [anioCurso, setAnioCurso] = useState("");
  const [estadoMatricula, setEstadoMatricula] = useState<"TODOS" | "SI" | "NO">("TODOS");

  const [modalAlumno, setModalAlumno] = useState<AlumnoItem | null>(null);
  const [modalidadModal, setModalidadModal] = useState<string>("1");
  const [materiasSeleccionadas, setMateriasSeleccionadas] = useState<string[]>([]);
  const [comprobanteModal, setComprobanteModal] = useState("");
  const [guardando, setGuardando] = useState(false);

  const filtrados = alumnos.filter((a) => {
    if (anioCurso && String(a.curso) !== anioCurso) return false;

    const estaMatriculado = a.matriculas.some((m) => m.anio === anioActual);
    if (estadoMatricula === "SI" && !estaMatriculado) return false;
    if (estadoMatricula === "NO" && estaMatriculado) return false;

    if (busqueda.trim()) {
      const q = normalizar(busqueda.trim());
      const nombreCompleto = normalizar(`${a.nombre} ${a.apellido}`);
      const apellidoNombre = normalizar(`${a.apellido} ${a.nombre}`);
      const coincide =
        nombreCompleto.includes(q) ||
        apellidoNombre.includes(q) ||
        a.dni.includes(q);
      if (!coincide) return false;
    }

    return true;
  });

  function abrirModalMatricula(alumno: AlumnoItem) {
    const tuvoAnterior = alumno.matriculas.some((m) => m.anio < anioActual);
    const cursoSugerido = tuvoAnterior ? Math.min(4, alumno.curso + 1) : alumno.curso;
    setModalAlumno(alumno);
    setModalidadModal(String(cursoSugerido));
    setMateriasSeleccionadas([]);
    setComprobanteModal("");
  }

  function toggleMateria(id: string) {
    setMateriasSeleccionadas((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  }

  async function quitarMatricula(matriculaId: string, nombreAlumno: string) {
    if (!confirm(`¿Seguro que querés eliminar la matrícula ${anioActual} de ${nombreAlumno}?`)) return;
    const fd = new FormData();
    fd.set("id", matriculaId);
    await eliminarMatriculaAction(fd);
    router.refresh();
  }

  async function confirmarMatricula(e: React.FormEvent) {
    e.preventDefault();
    if (!modalAlumno) return;
    setGuardando(true);

    const fd = new FormData();
    fd.set("alumnoId", modalAlumno.id);
    fd.set("modalidad", modalidadModal);
    fd.set("comprobante", comprobanteModal);
    for (const mId of materiasSeleccionadas) {
      fd.append("materiaIds", mId);
    }

    await matricularAlumnoAction(fd);
    setGuardando(false);
    setModalAlumno(null);
    router.refresh();
  }

  const esCursoRegular = ["1", "2", "3", "4"].includes(modalidadModal);

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
      <div className="p-4 border-b border-slate-200 flex flex-col lg:flex-row gap-3 items-stretch lg:items-center justify-between">
        <div className="flex flex-col sm:flex-row flex-wrap gap-3 flex-1">
          <input
            type="text"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            placeholder="Buscar por nombre, apellido o DNI..."
            className="border rounded-lg px-3 py-2 text-sm text-slate-900 flex-1 min-w-[200px]"
          />

          <select
            value={anioCurso}
            onChange={(e) => setAnioCurso(e.target.value)}
            className="border rounded-lg px-3 py-2 text-sm text-slate-900 bg-white sm:w-36"
          >
            <option value="">Todos los cursos</option>
            <option value="1">1° Año</option>
            <option value="2">2° Año</option>
            <option value="3">3° Año</option>
            <option value="4">4° Año</option>
          </select>

          <select
            value={estadoMatricula}
            onChange={(e) => setEstadoMatricula(e.target.value as "TODOS" | "SI" | "NO")}
            className="border rounded-lg px-3 py-2 text-sm text-slate-900 bg-white sm:w-44"
          >
            <option value="TODOS">Matrícula {anioActual}: Todos</option>
            <option value="SI">Matriculados</option>
            <option value="NO">Sin matricular</option>
          </select>

          {(busqueda || anioCurso || estadoMatricula !== "TODOS") && (
            <button
              type="button"
              onClick={() => {
                setBusqueda("");
                setAnioCurso("");
                setEstadoMatricula("TODOS");
              }}
              className="text-xs text-slate-600 hover:text-slate-900 px-3 py-2 border rounded-lg"
            >
              Limpiar
            </button>
          )}
        </div>

        <span className="text-xs text-slate-500 whitespace-nowrap">
          Mostrando {filtrados.length} de {alumnos.length}
        </span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 border-b text-slate-600">
            <tr>
              <th className="p-3">Apellido y Nombre</th>
              <th className="p-3">DNI</th>
              <th className="p-3">Carrera</th>
              <th className="p-3">Cohorte</th>
              <th className="p-3">Matrícula {anioActual}</th>
              <th className="p-3">Revisión</th>
              <th className="p-3">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {filtrados.map((a) => {
              const mat = a.matriculas.find((m) => m.anio === anioActual);
              return (
                <tr key={a.id} className="hover:bg-slate-50">
                  <td className="p-3 font-medium text-slate-900">
                    {a.apellido}, {a.nombre}
                  </td>
                  <td className="p-3 text-slate-600">{a.dni}</td>
                  <td className="p-3 text-slate-600">{a.carrera.nombre}</td>
                  <td className="p-3 text-slate-600">
                    {a.cohorte}
                  </td>
                  <td className="p-3">
                    {mat ? (
                      <div className="inline-flex items-center gap-1.5">
                        <span className="inline-block px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-100 text-emerald-800">
                          Matriculado ✓
                        </span>
                        <button
                          type="button"
                          onClick={() => quitarMatricula(mat.id, `${a.apellido}, ${a.nombre}`)}
                          title="Eliminar matrícula"
                          className="text-red-600 hover:bg-red-50 border border-red-200 rounded-md px-1.5 py-0.5 text-xs font-bold"
                        >
                          ✕
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => abrirModalMatricula(a)}
                        className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-medium px-3 py-1 rounded-lg"
                      >
                        + Matricular
                      </button>
                    )}
                  </td>
                  <td className="p-3">
                    <span
                      className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium ${
                        a.legajoRevisado
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-amber-100 text-amber-800"
                      }`}
                    >
                      {a.legajoRevisado ? "Revisado" : "Pendiente"}
                    </span>
                  </td>
                  <td className="p-3 flex flex-wrap gap-2">
                    <Link
                      href={`/alumnos/${a.id}`}
                      className="bg-blue-600 hover:bg-blue-700 text-white text-xs px-3 py-1.5 rounded-lg"
                    >
                      Libro Matriz
                    </Link>
                    <Link
                      href={`/alumnos/${a.id}/editar`}
                      className="bg-slate-700 hover:bg-slate-800 text-white text-xs px-3 py-1.5 rounded-lg"
                    >
                      Editar
                    </Link>
                    <BotonEliminar
                      id={a.id}
                      mensaje={`¿Seguro que querés dar de baja a ${a.apellido}, ${a.nombre}?`}
                      action={eliminarAlumnoAction}
                    />
                  </td>
                </tr>
              );
            })}
            {filtrados.length === 0 && (
              <tr>
                <td colSpan={7} className="p-6 text-center text-slate-500">
                  {alumnos.length === 0
                    ? "Todavía no hay alumnos cargados."
                    : "No se encontraron alumnos con ese filtro."}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {modalAlumno && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <form
            onSubmit={confirmarMatricula}
            className="bg-white rounded-xl shadow-lg max-w-lg w-full p-6 space-y-4 max-h-[90vh] overflow-y-auto"
          >
            <h3 className="text-lg font-semibold text-slate-800">
              Matricular ({anioActual})
            </h3>
            <p className="text-sm text-slate-600">
              Alumno: <strong>{modalAlumno.apellido}, {modalAlumno.nombre}</strong> (DNI {modalAlumno.dni})
            </p>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Curso o condición
              </label>
              <select
                value={modalidadModal}
                onChange={(e) => {
                  setModalidadModal(e.target.value);
                  setMateriasSeleccionadas([]);
                }}
                className="w-full border rounded-lg px-3 py-2 text-sm text-slate-900 bg-white"
              >
                <option value="1">Primer Año (inscribe a todas las materias de 1°)</option>
                <option value="2">Segundo Año (inscribe a todas las materias de 2°)</option>
                <option value="3">Tercer Año (inscribe a todas las materias de 3°)</option>
                <option value="4">Cuarto Año (inscribe a todas las materias de 4°)</option>
                <option value="RECURSANTE">Recursante (elegir materias)</option>
                <option value="LIBRE">Libre (elegir materias)</option>
                <option value="OTRO">Otro (elegir materias)</option>
              </select>
              <p className="text-xs text-slate-500 mt-1">
                {esCursoRegular
                  ? `Se inscribirá automáticamente en todas las materias de ${modalidadModal}° año de ${modalAlumno.carrera.nombre}.`
                  : "Tildá las materias específicas que va a cursar o rendir este año."}
              </p>
            </div>

            {!esCursoRegular && (
              <div className="border rounded-lg p-3 bg-slate-50 space-y-3 max-h-56 overflow-y-auto">
                <div className="flex items-center justify-between text-xs text-slate-600">
                  <span className="font-semibold">Materias de {modalAlumno.carrera.nombre}</span>
                  <span>{materiasSeleccionadas.length} seleccionadas</span>
                </div>

                {[1, 2, 3, 4].map((cursoNum) => {
                  const delCurso = modalAlumno.carrera.materias.filter((m) => m.curso === cursoNum);
                  if (delCurso.length === 0) return null;
                  return (
                    <div key={cursoNum} className="space-y-1">
                      <p className="text-xs font-semibold text-slate-500 uppercase">
                        {cursoNum}° Año
                      </p>
                      <div className="space-y-1 pl-1">
                        {delCurso.map((m) => (
                          <label
                            key={m.id}
                            className="flex items-center gap-2 text-sm text-slate-800 cursor-pointer"
                          >
                            <input
                              type="checkbox"
                              checked={materiasSeleccionadas.includes(m.id)}
                              onChange={() => toggleMateria(m.id)}
                              className="h-4 w-4 rounded border-slate-300"
                            />
                            <span>{m.nombre}</span>
                          </label>
                        ))}
                      </div>
                    </div>
                  );
                })}

                {modalAlumno.carrera.materias.length === 0 && (
                  <p className="text-xs text-slate-500">
                    No hay materias cargadas para esta carrera.
                  </p>
                )}
              </div>
            )}

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                N° de comprobante / recibo (opcional)
              </label>
              <input
                type="text"
                value={comprobanteModal}
                onChange={(e) => setComprobanteModal(e.target.value)}
                placeholder="Ej: Recibo 00145"
                className="w-full border rounded-lg px-3 py-2 text-sm text-slate-900"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setModalAlumno(null)}
                className="px-4 py-2 text-sm text-slate-600 hover:text-slate-900 border rounded-lg"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={guardando}
                className="px-4 py-2 text-sm font-medium bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white rounded-lg"
              >
                {guardando ? "Guardando..." : "Confirmar Matrícula"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
