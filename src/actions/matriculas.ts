"use server";

import { revalidatePath } from "next/cache";
import { CondicionCursado, EstadoMateria } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

export async function matricularAlumnoAction(formData: FormData) {
  const session = await getSession();
  const alumnoId = String(formData.get("alumnoId") || "");
  const modalidad = String(formData.get("modalidad") || "1");
  const comprobanteRaw = String(formData.get("comprobante") || "").trim();
  const materiaIds = formData
    .getAll("materiaIds")
    .map((v) => String(v))
    .filter(Boolean);
  const anio = new Date().getFullYear();

  if (!alumnoId) return;

  const alumno = await prisma.alumno.findUnique({
    where: { id: alumnoId },
    select: { id: true, carreraId: true, cohorte: true, curso: true },
  });

  if (!alumno) return;

  const esCursoRegular = ["1", "2", "3", "4"].includes(modalidad);
  const cursoFinal = esCursoRegular ? Number(modalidad) : alumno.curso;

  const etiquetaModalidad = esCursoRegular
    ? null
    : modalidad === "RECURSANTE"
    ? "Recursante"
    : modalidad === "LIBRE"
    ? "Libre"
    : "Otro";

  const comprobante = etiquetaModalidad
    ? comprobanteRaw
      ? `${etiquetaModalidad} - ${comprobanteRaw}`
      : etiquetaModalidad
    : comprobanteRaw || null;

  await prisma.$transaction([
    prisma.matricula.upsert({
      where: { alumnoId_anio: { alumnoId, anio } },
      update: {
        curso: cursoFinal,
        pagada: true,
        comprobante,
        fechaPago: new Date(),
        registradoPorId: session?.userId || null,
      },
      create: {
        alumnoId,
        anio,
        curso: cursoFinal,
        pagada: true,
        comprobante,
        registradoPorId: session?.userId || null,
      },
    }),
    prisma.alumno.update({
      where: { id: alumnoId },
      data: { curso: cursoFinal, anioMatricula: anio },
    }),
  ]);

  if (esCursoRegular) {
    let materias = await prisma.materia.findMany({
      where: { carreraId: alumno.carreraId, curso: cursoFinal, cohorte: alumno.cohorte },
      select: { id: true },
    });

    if (materias.length === 0) {
      materias = await prisma.materia.findMany({
        where: { carreraId: alumno.carreraId, curso: cursoFinal },
        select: { id: true },
      });
    }

    if (materias.length > 0) {
      await prisma.inscripcion.createMany({
        data: materias.map((m) => ({
          alumnoId,
          materiaId: m.id,
          cicloLectivo: anio,
          condicion: "CURSA",
          estado: "CURSANDO",
        })),
        skipDuplicates: true,
      });
    }
  } else if (materiaIds.length > 0) {
    const condicion: CondicionCursado =
      modalidad === "RECURSANTE" ? "RECURSANTE" : "CURSA";
    const estado: EstadoMateria =
      modalidad === "LIBRE" ? "LIBRE" : "CURSANDO";

    await prisma.inscripcion.createMany({
      data: materiaIds.map((materiaId) => ({
        alumnoId,
        materiaId,
        cicloLectivo: anio,
        condicion,
        estado,
      })),
      skipDuplicates: true,
    });
  }

  revalidatePath("/alumnos");
  revalidatePath(`/alumnos/${alumnoId}`);
  revalidatePath("/materias");
  revalidatePath("/estadisticas");
}

export async function inscribirMateriaIndividualAction(formData: FormData) {
  const alumnoId = String(formData.get("alumnoId") || "");
  const materiaId = String(formData.get("materiaId") || "");
  const tipo = String(formData.get("tipo") || "CURSA");
  const anio = new Date().getFullYear();

  if (!alumnoId || !materiaId) return;

  const condicion: CondicionCursado =
    tipo === "RECURSANTE" ? "RECURSANTE" : "CURSA";
  const estado: EstadoMateria =
    tipo === "LIBRE" ? "LIBRE" : "CURSANDO";

  await prisma.inscripcion.createMany({
    data: [
      {
        alumnoId,
        materiaId,
        cicloLectivo: anio,
        condicion,
        estado,
      },
    ],
    skipDuplicates: true,
  });

  revalidatePath(`/alumnos/${alumnoId}`);
  revalidatePath("/materias");
}

export async function toggleMatriculaActualAction(formData: FormData) {
  const session = await getSession();
  const alumnoId = String(formData.get("alumnoId") || "");
  const anio = Number(formData.get("anio") || new Date().getFullYear());
  const curso = Number(formData.get("curso") || 1);
  const pagada = formData.get("pagada") === "true";

  if (!alumnoId) return;

  await prisma.matricula.upsert({
    where: { alumnoId_anio: { alumnoId, anio } },
    update: {
      pagada,
      fechaPago: new Date(),
      registradoPorId: session?.userId || null,
    },
    create: {
      alumnoId,
      anio,
      curso,
      pagada,
      fechaPago: new Date(),
      registradoPorId: session?.userId || null,
    },
  });

  if (pagada) {
    await prisma.alumno.update({
      where: { id: alumnoId },
      data: { anioMatricula: anio },
    });
  }

  revalidatePath("/alumnos");
  revalidatePath(`/alumnos/${alumnoId}`);
  revalidatePath("/estadisticas");
}

export async function eliminarMatriculaAction(formData: FormData) {
  const id = String(formData.get("id") || "");
  if (!id) return;

  const mat = await prisma.matricula.delete({ where: { id } });

  revalidatePath("/alumnos");
  revalidatePath(`/alumnos/${mat.alumnoId}`);
  revalidatePath("/estadisticas");
}
