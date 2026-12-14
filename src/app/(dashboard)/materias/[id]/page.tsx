import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { InscripcionForm } from "@/components/InscripcionForm";
import { ImportarNotasCsv } from "@/components/ImportarNotasCsv";
import { InscripcionesPorCiclo } from "@/components/InscripcionesPorCiclo";

export default async function MateriaDetallePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const materia = await prisma.materia.findUnique({
    where: { id },
    include: {
      carrera: true,
      inscripciones: {
        include: {
          alumno: true,
          actualizadoPor: { select: { nombre: true, email: true } },
        },
        orderBy: [{ cicloLectivo: "desc" }, { alumno: { apellido: "asc" } }],
      },
    },
  });

  if (!materia) notFound();

  const alumnosCarrera = await prisma.alumno.findMany({
    where: { carreraId: materia.carreraId, activo: true },
    orderBy: [{ apellido: "asc" }, { nombre: "asc" }],
    select: { id: true, nombre: true, apellido: true, dni: true },
  });

  const inscripcionesSerializadas = materia.inscripciones.map((i) => ({
    ...i,
    updatedAt: i.updatedAt.toISOString(),
  }));

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <Link href="/materias" className="text-sm text-blue-600 hover:underline">
            ← Volver a Materias
          </Link>
          <h1 className="text-2xl font-bold text-slate-800 mt-1">{materia.nombre}</h1>
          <p className="text-sm text-slate-500">
            {materia.carrera.nombre} • {materia.curso}° Año
          </p>
        </div>
      </div>

      <ImportarNotasCsv materiaId={materia.id} />

      <InscripcionForm materiaId={materia.id} alumnos={alumnosCarrera} />

      <InscripcionesPorCiclo
        materiaId={materia.id}
        materiaNombre={materia.nombre}
        inscripciones={inscripcionesSerializadas}
      />
    </div>
  );
}
