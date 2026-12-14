import { prisma } from "@/lib/prisma";
import { DashboardEstadisticas } from "@/components/DashboardEstadisticas";
import { ExportarDashboard } from "@/components/ExportarDashboard";

export default async function EstadisticasPage() {
  const matriculas = await prisma.matricula.findMany({
    where: { pagada: true, alumno: { activo: true } },
    select: {
      id: true,
      anio: true,
      curso: true,
      alumno: {
        select: {
          id: true,
          genero: true,
          fechaNacimiento: true,
          cohorte: true,
          tieneObraSocial: true,
          cobraAsignacion: true,
          tieneDiscapacidad: true,
          tituloSecundario: true,
          carrera: { select: { nombre: true } },
        },
      },
    },
  });

  const serializados = matriculas.map((m) => ({
    id: m.id,
    genero: m.alumno.genero,
    fechaNacimiento: m.alumno.fechaNacimiento
      ? m.alumno.fechaNacimiento.toISOString()
      : null,
    anioMatricula: m.anio,
    cohorte: m.alumno.cohorte,
    curso: m.curso,
    tieneObraSocial: m.alumno.tieneObraSocial,
    cobraAsignacion: m.alumno.cobraAsignacion,
    tieneDiscapacidad: m.alumno.tieneDiscapacidad,
    tituloSecundario: m.alumno.tituloSecundario,
    carrera: m.alumno.carrera,
  }));

  return (
    <div className="max-w-6xl mx-auto p-6 print:p-0 print:max-w-none space-y-4">
      <div className="flex justify-end print:hidden">
        <ExportarDashboard />
      </div>
      <DashboardEstadisticas alumnos={serializados} />
    </div>
  );
}
