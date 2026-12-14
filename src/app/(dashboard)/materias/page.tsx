import { prisma } from "@/lib/prisma";
import { MateriaForm } from "@/components/MateriaForm";
import { MateriasTabla } from "@/components/MateriasTabla";

export default async function MateriasPage() {
  const [carreras, materias] = await Promise.all([
    prisma.carrera.findMany({ orderBy: { nombre: "asc" } }),
    prisma.materia.findMany({
      include: {
        carrera: true,
        inscripciones: { select: { cicloLectivo: true } },
      },
      orderBy: [{ carrera: { nombre: "asc" } }, { curso: "asc" }, { nombre: "asc" }],
    }),
  ]);

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-8">
      <h1 className="text-2xl font-bold text-slate-800">Materias y Carga de Notas</h1>

      <MateriaForm carreras={carreras} />

      <MateriasTabla materias={materias} />
    </div>
  );
}
