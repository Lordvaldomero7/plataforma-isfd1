import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { AlumnoEditForm } from "@/components/AlumnoEditForm";

export default async function EditarAlumnoPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const [alumno, carreras] = await Promise.all([
    prisma.alumno.findUnique({ where: { id } }),
    prisma.carrera.findMany({ orderBy: { nombre: "asc" } }),
  ]);

  if (!alumno) notFound();

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      <div>
        <Link href={`/alumnos/${alumno.id}`} className="text-sm text-blue-600 hover:underline">
          ← Volver a la ficha del alumno
        </Link>
        <h1 className="text-2xl font-bold text-slate-800 mt-1">
          Editar Alumno: {alumno.apellido}, {alumno.nombre}
        </h1>
      </div>

      <AlumnoEditForm alumno={alumno} carreras={carreras} />
    </div>
  );
}
