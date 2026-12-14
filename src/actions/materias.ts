"use server";

import Papa from "papaparse";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { CondicionCursado, EstadoMateria } from "@prisma/client";

export async function crearMateriaAction(_prevState: { error?: string; ok?: boolean }, formData: FormData) {
  const nombre = String(formData.get("nombre") || "").trim();
  const carreraId = String(formData.get("carreraId") || "");
  const curso = Number(formData.get("curso") || 1);
  const cohorte = Number(formData.get("cohorte") || new Date().getFullYear());

  if (!nombre || !carreraId) {
    return { error: "Completá el nombre de la materia y la carrera." };
  }

  try {
    await prisma.materia.create({
      data: { nombre, carreraId, curso, cohorte },
    });
    revalidatePath("/materias");
    return { ok: true };
  } catch (error: unknown) {
    if (typeof error === "object" && error !== null && "code" in error && error.code === "P2002") {
      return { error: "Esa materia ya existe en la carrera y cohorte seleccionadas." };
    }
    return { error: "Error al crear la materia." };
  }
}

export async function inscribirAlumnoAction(_prevState: { error?: string; ok?: boolean }, formData: FormData) {
  const session = await getSession();
  const materiaId = String(formData.get("materiaId") || "");
  const alumnoId = String(formData.get("alumnoId") || "");
  const cicloLectivo = Number(formData.get("cicloLectivo") || new Date().getFullYear());
  const condicion = String(formData.get("condicion") || "CURSA") as CondicionCursado;

  if (!materiaId || !alumnoId) {
    return { error: "Seleccioná un alumno para inscribir." };
  }

  try {
    await prisma.inscripcion.create({
      data: {
        materiaId,
        alumnoId,
        cicloLectivo,
        condicion,
        estado: EstadoMateria.REGULAR,
        actualizadoPorId: session?.userId || null,
      },
    });
    revalidatePath(`/materias/${materiaId}`);
    return { ok: true };
  } catch (error: unknown) {
    if (typeof error === "object" && error !== null && "code" in error && error.code === "P2002") {
      return { error: "El alumno ya está inscripto en esta materia para ese ciclo lectivo." };
    }
    return { error: "No se pudo inscribir al alumno." };
  }
}

export async function actualizarNotaAction(formData: FormData) {
  const session = await getSession();
  const inscripcionId = String(formData.get("inscripcionId") || "");
  const materiaId = String(formData.get("materiaId") || "");
  const condicion = String(formData.get("condicion") || "CURSA") as CondicionCursado;
  const estado = String(formData.get("estado") || "REGULAR") as EstadoMateria;
  const notaRaw = String(formData.get("notaFinal") || "").trim();
  const libroFolio = String(formData.get("libroFolio") || "").trim() || null;

  const notaFinal = notaRaw === "" ? null : Number(notaRaw);

  await prisma.inscripcion.update({
    where: { id: inscripcionId },
    data: {
      condicion,
      estado,
      notaFinal: Number.isNaN(notaFinal) ? null : notaFinal,
      libroFolio,
      fechaAprobacion: (estado === "PROMOCIONADO" || estado === "APROBADO") && notaFinal !== null ? new Date() : undefined,
      actualizadoPorId: session?.userId || null,
    },
  });

  revalidatePath(`/materias/${materiaId}`);
}

function normalizar(texto: unknown) {
  return String(texto || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .toUpperCase();
}

function parseCondicion(valor: unknown): CondicionCursado {
  return normalizar(valor) === "RECURSANTE" ? "RECURSANTE" : "CURSA";
}

function parseEstado(valor: unknown): EstadoMateria | null {
  const v = normalizar(valor);
  if (v === "REGULAR") return "REGULAR";
  if (v === "CURSANDO") return "CURSANDO";
  if (v === "PROMOCIONADO") return "PROMOCIONADO";
  if (v === "APROBADO") return "APROBADO";
  if (v === "LIBRE") return "LIBRE";
  if (v === "CONDICIONAL") return "CONDICIONAL";
  return null;
}

export type NotasCsvState = {
  error?: string;
  procesados?: number;
  errores?: string[];
};

export async function importarNotasCsvAction(
  _prevState: NotasCsvState,
  formData: FormData
): Promise<NotasCsvState> {
  const session = await getSession();
  const materiaId = String(formData.get("materiaId") || "");
  const file = formData.get("file") as File | null;

  if (!materiaId || !file || file.size === 0) {
    return { error: "Seleccioná un archivo CSV válido." };
  }

  const rawText = (await file.text()).replace(/^\uFEFF/, "");
  const parsedCsv = Papa.parse<Record<string, string>>(rawText, {
    header: true,
    skipEmptyLines: true,
    transformHeader: (h) => h.trim(),
  });

  if (parsedCsv.data.length === 0) {
    return { error: "El archivo CSV está vacío o no tiene filas válidas." };
  }

  let procesados = 0;
  const errores: string[] = [];

  for (let i = 0; i < parsedCsv.data.length; i++) {
    const fila = parsedCsv.data[i];
    const numFila = i + 2;

    const dni = String(fila.dni || "").replace(/\D/g, "");
    if (!dni) {
      errores.push(`Fila ${numFila}: falta el DNI.`);
      continue;
    }

    const alumno = await prisma.alumno.findUnique({ where: { dni } });
    if (!alumno) {
      errores.push(`Fila ${numFila}: no existe ningún alumno con DNI ${dni}.`);
      continue;
    }

    const cicloLectivo = Number(fila.cicloLectivo || new Date().getFullYear());
    if (Number.isNaN(cicloLectivo) || cicloLectivo < 2000 || cicloLectivo > 2035) {
      errores.push(`Fila ${numFila} (DNI ${dni}): ciclo lectivo inválido.`);
      continue;
    }

    const estado = parseEstado(fila.estado || "REGULAR");
    if (!estado) {
      errores.push(`Fila ${numFila} (DNI ${dni}): estado inválido ("${fila.estado}"). Usá CURSANDO, REGULAR, PROMOCIONADO, APROBADO, CONDICIONAL o LIBRE.`);
      continue;
    }

    const notaRaw = String(fila.notaFinal || "").trim().replace(",", ".");
    let notaFinal: number | null = null;
    if (notaRaw !== "") {
      const n = Number(notaRaw);
      if (Number.isNaN(n) || n < 1 || n > 10) {
        errores.push(`Fila ${numFila} (DNI ${dni}): nota final inválida ("${fila.notaFinal}"). Debe ser entre 1 y 10.`);
        continue;
      }
      notaFinal = n;
    }

    const condicion = parseCondicion(fila.condicion);
    const libroFolio = String(fila.libroFolio || "").trim() || null;

    try {
      await prisma.inscripcion.upsert({
        where: {
          alumnoId_materiaId_cicloLectivo: {
            alumnoId: alumno.id,
            materiaId,
            cicloLectivo,
          },
        },
        update: {
          condicion,
          estado,
          notaFinal,
          libroFolio,
          fechaAprobacion: (estado === "PROMOCIONADO" || estado === "APROBADO") && notaFinal !== null ? new Date() : undefined,
          actualizadoPorId: session?.userId || null,
        },
        create: {
          alumnoId: alumno.id,
          materiaId,
          cicloLectivo,
          condicion,
          estado,
          notaFinal,
          libroFolio,
          fechaAprobacion: (estado === "PROMOCIONADO" || estado === "APROBADO") && notaFinal !== null ? new Date() : undefined,
          actualizadoPorId: session?.userId || null,
        },
      });
      procesados++;
    } catch {
      errores.push(`Fila ${numFila} (DNI ${dni}): error inesperado al guardar la nota.`);
    }
  }

  revalidatePath(`/materias/${materiaId}`);
  return { procesados, errores };
}

export async function eliminarMateriaAction(formData: FormData) {
  const id = String(formData.get("id") || "");
  if (!id) return;

  const count = await prisma.inscripcion.count({ where: { materiaId: id } });
  if (count > 0) return;

  await prisma.materia.delete({ where: { id } });
  revalidatePath("/materias");
}

export async function eliminarInscripcionAction(formData: FormData) {
  const id = String(formData.get("id") || "");
  if (!id) return;

  const insc = await prisma.inscripcion.delete({
    where: { id },
  });

  revalidatePath("/materias");
  revalidatePath(`/materias/${insc.materiaId}`);
  revalidatePath(`/alumnos/${insc.alumnoId}`);
}

export async function actualizarNotasMasivoAction(
  materiaId: string,
  cambios: {
    inscripcionId: string;
    condicion: string;
    estado: string;
    notaFinal: string;
    libroFolio: string;
  }[]
) {
  const session = await getSession();
  if (!materiaId || cambios.length === 0) return { ok: false, count: 0 };

  await prisma.$transaction(
    cambios.map((c) => {
      const condicion = (c.condicion || "CURSA") as CondicionCursado;
      const estado = (c.estado || "REGULAR") as EstadoMateria;
      const notaRaw = String(c.notaFinal ?? "").trim();
      const notaFinal = notaRaw === "" ? null : Number(notaRaw);
      const libroFolio = String(c.libroFolio ?? "").trim() || null;

      return prisma.inscripcion.update({
        where: { id: c.inscripcionId },
        data: {
          condicion,
          estado,
          notaFinal: Number.isNaN(notaFinal) ? null : notaFinal,
          libroFolio,
          fechaAprobacion:
            (estado === "PROMOCIONADO" || estado === "APROBADO") && notaFinal !== null ? new Date() : undefined,
          actualizadoPorId: session?.userId || null,
        },
      });
    })
  );

  revalidatePath(`/materias/${materiaId}`);
  return { ok: true, count: cambios.length };
}
