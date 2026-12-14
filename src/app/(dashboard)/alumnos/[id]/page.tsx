import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { LegajoDocumentosYRevision } from "@/components/LegajoDocumentosYRevision";
import { MatriculaAnualToggle } from "@/components/MatriculaAnualToggle";
import { BotonInscribirMateria } from "@/components/BotonInscribirMateria";

const estadoConfig: Record<string, { label: string; clase: string }> = {
  CURSANDO: { label: "Cursando", clase: "bg-sky-100 text-sky-800" },
  REGULAR: { label: "Regular", clase: "bg-blue-100 text-blue-800" },
  PROMOCIONADO: { label: "Promocionado", clase: "bg-emerald-100 text-emerald-800" },
  APROBADO: { label: "Aprobado", clase: "bg-green-100 text-green-800" },
  CONDICIONAL: { label: "Condicional", clase: "bg-amber-100 text-amber-800" },
  LIBRE: { label: "Libre", clase: "bg-red-100 text-red-700" },
  NO_CURSADO: { label: "No cursado", clase: "bg-slate-100 text-slate-500" },
};

const ESTADOS_FINALIZADOS = new Set([
  "REGULAR",
  "PROMOCIONADO",
  "APROBADO",
]);

export default async function AlumnoLibroMatrizPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const anioActual = new Date().getFullYear();

  const alumno = await prisma.alumno.findUnique({
    where: { id },
    include: {
      revisadoPor: true,
      matriculas: {
        where: { anio: anioActual },
        take: 1,
      },
      carrera: {
        include: {
          materias: {
            orderBy: [{ curso: "asc" }, { nombre: "asc" }],
          },
        },
      },
      inscripciones: {
        orderBy: { cicloLectivo: "desc" },
      },
    },
  });

  if (!alumno) notFound();

  const matriculaPagadaEsteAnio = alumno.matriculas[0]?.pagada ?? false;

  const inscripcionPorMateria = new Map(
    alumno.inscripciones.map((insc) => [insc.materiaId, insc])
  );

  // Agrupar materias por año y calcular qué años están desbloqueados
  const cursosExistentes = Array.from(
    new Set(alumno.carrera.materias.map((m) => m.curso))
  ).sort((a, b) => a - b);

  const materiasPorCurso = new Map<number, typeof alumno.carrera.materias>();
  for (const c of cursosExistentes) {
    materiasPorCurso.set(
      c,
      alumno.carrera.materias.filter((m) => m.curso === c)
    );
  }

  function estaDesbloqueado(curso: number): boolean {
    if (curso <= 1) return true;
    if (curso <= alumno.curso) return true;

    const materiasDeEsteCurso = materiasPorCurso.get(curso) || [];
    if (materiasDeEsteCurso.some((m) => inscripcionPorMateria.has(m.id))) {
      return true;
    }

    const materiasAnterior = materiasPorCurso.get(curso - 1) || [];
    if (materiasAnterior.length === 0) return false;

    return materiasAnterior.every((m) => {
      const insc = inscripcionPorMateria.get(m.id);
      return insc ? ESTADOS_FINALIZADOS.has(insc.estado) : false;
    });
  }

  const cursosDesbloqueados = cursosExistentes.filter((c) => estaDesbloqueado(c));
  const cursosBloqueados = cursosExistentes.filter((c) => !estaDesbloqueado(c));
  const materiasVisibles = alumno.carrera.materias.filter((m) =>
    cursosDesbloqueados.includes(m.curso)
  );

  const iniciales = `${alumno.nombre[0] || ""}${alumno.apellido[0] || ""}`.toUpperCase();

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          {alumno.fotoCarnetUrl ? (
            <img
              src={alumno.fotoCarnetUrl}
              alt={`Foto carnet de ${alumno.apellido}`}
              className="w-20 h-20 rounded-full object-cover border-2 border-slate-300 shadow-sm"
            />
          ) : (
            <div className="w-20 h-20 rounded-full bg-slate-200 text-slate-600 flex items-center justify-center text-xl font-bold border-2 border-slate-300">
              {iniciales}
            </div>
          )}

          <div>
            <Link href="/alumnos" className="text-sm text-blue-600 hover:underline">
              ← Volver a Alumnos
            </Link>
            <h1 className="text-2xl font-bold text-slate-800 mt-0.5">
              {alumno.apellido}, {alumno.nombre}
            </h1>
            <p className="text-sm text-slate-500">
              {alumno.carrera.nombre} • Cohorte {alumno.cohorte} • {alumno.curso}° Año
            </p>
          </div>
        </div>

        <Link
          href={`/alumnos/${alumno.id}/editar`}
          className="bg-slate-800 hover:bg-slate-900 text-white text-sm font-medium px-4 py-2 rounded-lg"
        >
          Editar Datos
        </Link>
      </div>

      {/* Estado de matrícula del año actual */}
      <MatriculaAnualToggle
        alumnoId={alumno.id}
        anio={anioActual}
        curso={alumno.curso}
        pagada={matriculaPagadaEsteAnio}
      />

      {/* Ficha de datos del alumno */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
        <div>
          <span className="text-xs text-slate-400 block">DNI / CUIL</span>
          <span className="font-medium text-slate-800">{alumno.dni} / {alumno.cuil}</span>
        </div>
        <div>
          <span className="text-xs text-slate-400 block">Lugar de nacimiento</span>
          <span className="font-medium text-slate-800">{alumno.lugarNacimiento}</span>
        </div>
        <div>
          <span className="text-xs text-slate-400 block">Documentación</span>
          <span className="font-medium text-slate-800">
            Título: {alumno.tituloSecundario.replace("_", " ")} • Acta: {alumno.actaNacimiento ? "Entregada" : "Pendiente"}
          </span>
        </div>
        <div>
          <span className="text-xs text-slate-400 block">Obra Social</span>
          <span className="font-medium text-slate-800">
            {alumno.tieneObraSocial ? `Sí (${alumno.obraSocialDetalle || "Sin especificar"})` : "No"}
          </span>
        </div>
        <div>
          <span className="text-xs text-slate-400 block">Cobra Asignación</span>
          <span className="font-medium text-slate-800">{alumno.cobraAsignacion ? "Sí" : "No"}</span>
        </div>
        <div>
          <span className="text-xs text-slate-400 block">Discapacidad</span>
          <span className="font-medium text-slate-800">
            {alumno.tieneDiscapacidad ? `Sí (${alumno.discapacidadDetalle})` : "No"}
          </span>
        </div>
      </div>

      {/* Documentos y Revisión */}
      <LegajoDocumentosYRevision
        alumnoId={alumno.id}
        fotoCarnetUrl={alumno.fotoCarnetUrl}
        actaNacimientoUrl={alumno.actaNacimientoUrl}
        legajoRevisado={alumno.legajoRevisado}
        observaciones={alumno.observaciones}
        revisadoPorNombre={alumno.revisadoPor?.nombre || null}
        fechaRevision={
          alumno.fechaRevision
            ? new Date(alumno.fechaRevision).toLocaleDateString("es-AR")
            : null
        }
      />

      {/* Tabla del Libro Matriz */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-x-auto">
        <div className="p-4 border-b bg-slate-50 flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-semibold text-slate-800">Libro Matriz — Trayectoria Académica</h2>
          <span className="text-xs text-slate-500">
            Años habilitados: {cursosDesbloqueados.map((c) => `${c}°`).join(", ") || "Ninguno"}
          </span>
        </div>
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 border-b text-slate-600">
            <tr>
              <th className="p-3">Año</th>
              <th className="p-3">Materia</th>
              <th className="p-3">Ciclo</th>
              <th className="p-3">Condición</th>
              <th className="p-3">Estado</th>
              <th className="p-3">Nota Final</th>
              <th className="p-3">Libro / Folio</th>
              <th className="p-3">Acción</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {materiasVisibles.map((m) => {
              const insc = inscripcionPorMateria.get(m.id);
              const estadoKey = insc ? insc.estado : "NO_CURSADO";
              const cfg = estadoConfig[estadoKey] ?? estadoConfig.NO_CURSADO;

              return (
                <tr key={m.id} className="hover:bg-slate-50">
                  <td className="p-3 text-slate-500">{m.curso}°</td>
                  <td className="p-3 font-medium text-slate-900">{m.nombre}</td>
                  <td className="p-3 text-slate-600">{insc ? insc.cicloLectivo : "-"}</td>
                  <td className="p-3 text-slate-600">
                    {insc ? (insc.condicion === "RECURSANTE" ? "Recursante" : "Cursando") : "-"}
                  </td>
                  <td className="p-3">
                    <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium ${cfg.clase}`}>
                      {cfg.label}
                    </span>
                  </td>
                  <td className="p-3 font-semibold text-slate-800">
                    {insc?.notaFinal !== null && insc?.notaFinal !== undefined ? insc.notaFinal : "-"}
                  </td>
                  <td className="p-3 text-slate-600">{insc?.libroFolio || "-"}</td>
                  <td className="p-3">
                    {insc ? (
                      <Link
                        href={`/materias/${m.id}`}
                        className="text-xs text-blue-600 hover:underline"
                      >
                        Ir a materia
                      </Link>
                    ) : (
                      <BotonInscribirMateria alumnoId={alumno.id} materiaId={m.id} />
                    )}
                  </td>
                </tr>
              );
            })}
            {materiasVisibles.length === 0 && (
              <tr>
                <td colSpan={8} className="p-6 text-center text-slate-500">
                  Todavía no hay materias cargadas para {alumno.carrera.nombre}.
                </td>
              </tr>
            )}
          </tbody>
        </table>

        {cursosBloqueados.length > 0 && (
          <div className="p-4 bg-slate-50 border-t space-y-2">
            {cursosBloqueados.map((cursoNum) => (
              <div
                key={cursoNum}
                className="flex items-center justify-between text-xs text-slate-500 bg-white border border-dashed border-slate-300 rounded-lg px-3 py-2"
              >
                <span className="font-medium text-slate-600">
                  🔒 {cursoNum}° Año — Bloqueado
                </span>
                <span>
                  Se desbloquea al finalizar el cursado de {cursoNum - 1}° Año o al matricularse en {cursoNum}° Año.
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
