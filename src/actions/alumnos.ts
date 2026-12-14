"use server";

import Papa from "papaparse";
import { revalidatePath } from "next/cache";
import { EstadoTitulo, Genero } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { alumnoSchema } from "@/lib/validations";

async function inscribirMateriasPrimerAnio(alumnoId: string, carreraId: string, curso: number, cohorte: number) {
  if (![1, 2, 3, 4].includes(curso)) return;

  let materias = await prisma.materia.findMany({
    where: { carreraId, curso, cohorte },
    select: { id: true },
  });

  if (materias.length === 0) {
    materias = await prisma.materia.findMany({
      where: { carreraId, curso },
      select: { id: true },
    });
  }

  if (materias.length === 0) return;

  const anioActual = new Date().getFullYear();

  await prisma.inscripcion.createMany({
    data: materias.map((m) => ({
      alumnoId,
      materiaId: m.id,
      cicloLectivo: anioActual,
      condicion: "CURSA",
      estado: "CURSANDO",
    })),
    skipDuplicates: true,
  });
}

function normalizarTexto(texto: string) {
  return texto
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .toLowerCase();
}

function parseBool(valor: unknown) {
  const v = normalizarTexto(String(valor || ""));
  return v === "si" || v === "true" || v === "1" || v === "x";
}

function parseTitulo(valor: unknown): EstadoTitulo {
  const v = normalizarTexto(String(valor || "")).replace(/\s+/g, "_");
  if (v === "entregado" || v === "si") return "ENTREGADO";
  if (v === "en_tramite" || v === "tramite") return "EN_TRAMITE";
  return "ADEUDA";
}

function parseGenero(valor: unknown): Genero {
  const v = normalizarTexto(String(valor || ""));
  if (v === "f" || v === "femenino" || v === "mujer") return "FEMENINO";
  if (v === "m" || v === "masculino" || v === "varon" || v === "hombre") return "MASCULINO";
  if (v === "otro" || v === "x" || v === "no binario") return "OTRO";
  return "NO_INFORMA";
}

function parseFecha(valor: unknown): Date | null {
  const s = String(valor || "").trim();
  if (!s) return null;
  // Soporta YYYY-MM-DD y DD/MM/YYYY
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) {
    const d = new Date(`${s}T12:00:00Z`);
    return Number.isNaN(d.getTime()) ? null : d;
  }
  const m = s.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})$/);
  if (m) {
    const d = new Date(`${m[3]}-${m[2].padStart(2, "0")}-${m[1].padStart(2, "0")}T12:00:00Z`);
    return Number.isNaN(d.getTime()) ? null : d;
  }
  return null;
}

export async function crearAlumnoAction(_prevState: { error?: string; ok?: boolean }, formData: FormData) {
  const cursoRaw = String(formData.get("curso") || "1");
  const esManual = cursoRaw === "LIBRE" || cursoRaw === "RECURSANTE";
  const etiquetaManual = cursoRaw === "LIBRE" ? "Libre" : cursoRaw === "RECURSANTE" ? "Recursante" : null;

  const rawData = {
    nombre: String(formData.get("nombre") || "").trim(),
    apellido: String(formData.get("apellido") || "").trim(),
    dni: String(formData.get("dni") || "").trim(),
    cuil: String(formData.get("cuil") || "").trim(),
    lugarNacimiento: String(formData.get("lugarNacimiento") || "").trim(),
    fechaNacimiento: String(formData.get("fechaNacimiento") || "").trim(),
    genero: String(formData.get("genero") || "NO_INFORMA"),
    anioMatricula: formData.get("anioMatricula") || new Date().getFullYear(),
    cohorte: formData.get("cohorte"),
    curso: esManual ? 1 : formData.get("curso"),
    carreraId: String(formData.get("carreraId") || ""),
    tituloSecundario: String(formData.get("tituloSecundario") || "ADEUDA"),
    actaNacimiento: formData.get("actaNacimiento") === "on",
    tieneObraSocial: formData.get("tieneObraSocial") === "si",
    obraSocialDetalle: String(formData.get("obraSocialDetalle") || "").trim(),
    cobraAsignacion: formData.get("cobraAsignacion") === "si",
    tieneDiscapacidad: formData.get("tieneDiscapacidad") === "si",
    discapacidadDetalle: String(formData.get("discapacidadDetalle") || "").trim(),
  };

  const parsed = alumnoSchema.safeParse(rawData);
  if (!parsed.success) {
    return { error: parsed.error.issues[0].message };
  }

  try {
    const { fechaNacimiento, ...resto } = parsed.data;
    const alumno = await prisma.alumno.create({
      data: {
        ...resto,
        fechaNacimiento: parseFecha(fechaNacimiento),
        obraSocialDetalle: resto.tieneObraSocial ? resto.obraSocialDetalle || null : null,
        discapacidadDetalle: resto.tieneDiscapacidad ? resto.discapacidadDetalle || null : null,
      },
    });

    await prisma.matricula.upsert({
      where: { alumnoId_anio: { alumnoId: alumno.id, anio: alumno.anioMatricula } },
      update: { curso: alumno.curso, comprobante: etiquetaManual },
      create: { alumnoId: alumno.id, anio: alumno.anioMatricula, curso: alumno.curso, pagada: true, comprobante: etiquetaManual },
    });
    if (!esManual) {
      await inscribirMateriasPrimerAnio(alumno.id, alumno.carreraId, alumno.curso, alumno.cohorte);
    }

    revalidatePath("/alumnos");
    revalidatePath("/materias");
    revalidatePath("/estadisticas");
    return { ok: true };
  } catch (error: unknown) {
    if (typeof error === "object" && error !== null && "code" in error && error.code === "P2002") {
      return { error: "Ya existe un alumno registrado con ese DNI o CUIL." };
    }
    return { error: "Ocurrió un error al guardar el alumno." };
  }
}

export type CsvImportState = {
  error?: string;
  creados?: number;
  omitidos?: number;
  errores?: string[];
};

export async function importarAlumnosCsvAction(
  _prevState: CsvImportState,
  formData: FormData
): Promise<CsvImportState> {
  const file = formData.get("file") as File | null;
  if (!file || file.size === 0) {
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

  const carreras = await prisma.carrera.findMany();
  const mapaCarreras = new Map(carreras.map((c) => [normalizarTexto(c.nombre), c.id]));

  let creados = 0;
  let omitidos = 0;
  const errores: string[] = [];

  for (let i = 0; i < parsedCsv.data.length; i++) {
    const fila = parsedCsv.data[i];
    const numFila = i + 2;

    const carreraNombre = normalizarTexto(fila.carrera || "");
    const carreraId = mapaCarreras.get(carreraNombre);

    if (!carreraId) {
      errores.push(`Fila ${numFila}: carrera no reconocida ("${fila.carrera || ""}").`);
      continue;
    }

    const tieneObraSocial = parseBool(fila.tieneObraSocial);
    const tieneDiscapacidad = parseBool(fila.tieneDiscapacidad);
    const anioDefault = new Date().getFullYear();

    const candidato = {
      nombre: String(fila.nombre || "").trim(),
      apellido: String(fila.apellido || "").trim(),
      dni: String(fila.dni || "").replace(/\D/g, ""),
      cuil: String(fila.cuil || "").trim(),
      lugarNacimiento: String(fila.lugarNacimiento || "").trim(),
      fechaNacimiento: String(fila.fechaNacimiento || "").trim(),
      genero: parseGenero(fila.genero),
      anioMatricula: fila.anioMatricula || fila.cohorte || anioDefault,
      cohorte: fila.cohorte || anioDefault,
      curso: fila.curso || 1,
      carreraId,
      tituloSecundario: parseTitulo(fila.tituloSecundario),
      actaNacimiento: parseBool(fila.actaNacimiento),
      tieneObraSocial,
      obraSocialDetalle: String(fila.obraSocialDetalle || "").trim(),
      cobraAsignacion: parseBool(fila.cobraAsignacion),
      tieneDiscapacidad,
      discapacidadDetalle: String(fila.discapacidadDetalle || "").trim(),
    };

    const validacion = alumnoSchema.safeParse(candidato);
    if (!validacion.success) {
      errores.push(`Fila ${numFila} (${candidato.apellido || "sin apellido"}): ${validacion.error.issues[0].message}`);
      continue;
    }

    try {
      const { fechaNacimiento, ...resto } = validacion.data;
      const alumno = await prisma.alumno.create({
        data: {
          ...resto,
          fechaNacimiento: parseFecha(fechaNacimiento),
          obraSocialDetalle: resto.tieneObraSocial ? resto.obraSocialDetalle || null : null,
          discapacidadDetalle: resto.tieneDiscapacidad ? resto.discapacidadDetalle || null : null,
        },
      });
      await prisma.matricula.upsert({
      where: { alumnoId_anio: { alumnoId: alumno.id, anio: alumno.anioMatricula } },
      update: { curso: alumno.curso },
      create: { alumnoId: alumno.id, anio: alumno.anioMatricula, curso: alumno.curso, pagada: true },
    });
    await inscribirMateriasPrimerAnio(alumno.id, alumno.carreraId, alumno.curso, alumno.cohorte);
      creados++;
    } catch (error: unknown) {
      if (typeof error === "object" && error !== null && "code" in error && error.code === "P2002") {
        omitidos++;
      } else {
        errores.push(`Fila ${numFila}: error inesperado al guardar.`);
      }
    }
  }

  revalidatePath("/alumnos");
  revalidatePath("/materias");
  revalidatePath("/estadisticas");
  return { creados, omitidos, errores };
}

export async function editarAlumnoAction(_prevState: { error?: string; ok?: boolean }, formData: FormData) {
  const id = String(formData.get("id") || "");
  if (!id) return { error: "Falta el ID del alumno." };

  const rawData = {
    nombre: String(formData.get("nombre") || "").trim(),
    apellido: String(formData.get("apellido") || "").trim(),
    dni: String(formData.get("dni") || "").trim(),
    cuil: String(formData.get("cuil") || "").trim(),
    lugarNacimiento: String(formData.get("lugarNacimiento") || "").trim(),
    fechaNacimiento: String(formData.get("fechaNacimiento") || "").trim(),
    genero: String(formData.get("genero") || "NO_INFORMA"),
    anioMatricula: formData.get("anioMatricula") || new Date().getFullYear(),
    cohorte: formData.get("cohorte"),
    curso: formData.get("curso"),
    carreraId: String(formData.get("carreraId") || ""),
    tituloSecundario: String(formData.get("tituloSecundario") || "ADEUDA"),
    actaNacimiento: formData.get("actaNacimiento") === "on",
    tieneObraSocial: formData.get("tieneObraSocial") === "si",
    obraSocialDetalle: String(formData.get("obraSocialDetalle") || "").trim(),
    cobraAsignacion: formData.get("cobraAsignacion") === "si",
    tieneDiscapacidad: formData.get("tieneDiscapacidad") === "si",
    discapacidadDetalle: String(formData.get("discapacidadDetalle") || "").trim(),
  };

  const parsed = alumnoSchema.safeParse(rawData);
  if (!parsed.success) {
    return { error: parsed.error.issues[0].message };
  }

  try {
    const { fechaNacimiento, ...resto } = parsed.data;
    await prisma.alumno.update({
      where: { id },
      data: {
        ...resto,
        fechaNacimiento: parseFecha(fechaNacimiento),
        obraSocialDetalle: resto.tieneObraSocial ? resto.obraSocialDetalle || null : null,
        discapacidadDetalle: resto.tieneDiscapacidad ? resto.discapacidadDetalle || null : null,
      },
    });

    revalidatePath("/alumnos");
    revalidatePath(`/alumnos/${id}`);
    revalidatePath("/estadisticas");
    return { ok: true };
  } catch (error: unknown) {
    if (typeof error === "object" && error !== null && "code" in error && error.code === "P2002") {
      return { error: "Ya existe otro alumno registrado con ese DNI o CUIL." };
    }
    return { error: "Ocurrió un error al actualizar el alumno." };
  }
}

export async function eliminarAlumnoAction(formData: FormData) {
  const id = String(formData.get("id") || "");
  if (!id) return;

  await prisma.$transaction([
    prisma.inscripcion.deleteMany({ where: { alumnoId: id } }),
    prisma.matricula.deleteMany({ where: { alumnoId: id } }),
    prisma.alumno.delete({ where: { id } }),
  ]);

  revalidatePath("/alumnos");
  revalidatePath("/materias");
  revalidatePath("/estadisticas");
}
