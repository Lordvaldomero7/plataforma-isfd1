import { prisma } from "@/lib/prisma";
import { AlumnoForm } from "@/components/AlumnoForm";
import { ImportarAlumnosCsv } from "@/components/ImportarAlumnosCsv";
import { AlumnosTabla } from "@/components/AlumnosTabla";

export default async function AlumnosPage() {
  const [carreras, alumnos] = await Promise.all([
    prisma.carrera.findMany({ orderBy: { nombre: "asc" } }),
    prisma.alumno.findMany({
      where: { activo: true },
      include: {
        carrera: {
          include: {
            materias: {
              orderBy: [{ curso: "asc" }, { nombre: "asc" }],
              select: { id: true, nombre: true, curso: true },
            },
          },
        },
        matriculas: { where: { pagada: true }, select: { id: true, anio: true, curso: true } },
      },
      orderBy: [{ apellido: "asc" }, { nombre: "asc" }],
    }),
  ]);

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-8">
      <h1 className="text-2xl font-bold text-slate-800">Gestión de Alumnos</h1>

      <ImportarAlumnosCsv />

      <AlumnoForm carreras={carreras} />

      <AlumnosTabla alumnos={alumnos} />
    </div>
  );
}
