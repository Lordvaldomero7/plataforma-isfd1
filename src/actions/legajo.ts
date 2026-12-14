"use server";

import { mkdir, writeFile } from "fs/promises";
import path from "path";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

const EXTENSIONES_VALIDAS = new Set([".jpg", ".jpeg", ".png", ".webp", ".pdf"]);

export async function subirDocumentoAlumnoAction(
  _prevState: { error?: string; ok?: string },
  formData: FormData
) {
  const alumnoId = String(formData.get("alumnoId") || "");
  const tipo = String(formData.get("tipo") || "");
  const file = formData.get("file") as File | null;

  if (!alumnoId || (tipo !== "foto" && tipo !== "acta")) {
    return { error: "Solicitud inválida." };
  }

  if (!file || file.size === 0) {
    return { error: "Seleccioná un archivo antes de subir." };
  }

  if (file.size > 8 * 1024 * 1024) {
    return { error: "El archivo supera el límite de 8 MB." };
  }

  const ext = path.extname(file.name).toLowerCase() || ".jpg";
  if (!EXTENSIONES_VALIDAS.has(ext)) {
    return { error: "Formato no permitido. Usá JPG, PNG, WEBP o PDF." };
  }

  if (tipo === "foto" && ext === ".pdf") {
    return { error: "La foto carnet debe ser una imagen (JPG, PNG o WEBP)." };
  }

  const uploadsDir = path.join(process.cwd(), "uploads");
  await mkdir(uploadsDir, { recursive: true });

  const fileName = `${alumnoId}-${tipo}-${Date.now()}${ext}`;
  const buffer = Buffer.from(await file.arrayBuffer());
  await writeFile(path.join(uploadsDir, fileName), buffer);

  const fileUrl = `/api/uploads/${fileName}`;

  if (tipo === "foto") {
    await prisma.alumno.update({
      where: { id: alumnoId },
      data: { fotoCarnetUrl: fileUrl },
    });
  } else {
    await prisma.alumno.update({
      where: { id: alumnoId },
      data: { actaNacimientoUrl: fileUrl, actaNacimiento: true },
    });
  }

  revalidatePath(`/alumnos/${alumnoId}`);
  return { ok: tipo === "foto" ? "Foto carnet actualizada." : "Acta de nacimiento subida." };
}

export async function revisarLegajoAction(
  _prevState: { error?: string; ok?: string },
  formData: FormData
) {
  const session = await getSession();
  if (!session) return { error: "Sesión expirada." };

  const alumnoId = String(formData.get("alumnoId") || "");
  const legajoRevisado = formData.get("legajoRevisado") === "true";
  const observaciones = String(formData.get("observaciones") || "").trim() || null;

  if (!alumnoId) return { error: "Falta el ID del alumno." };

  await prisma.alumno.update({
    where: { id: alumnoId },
    data: {
      legajoRevisado,
      observaciones,
      revisadoPorId: legajoRevisado ? session.userId : null,
      fechaRevision: legajoRevisado ? new Date() : null,
    },
  });

  revalidatePath("/alumnos");
  revalidatePath(`/alumnos/${alumnoId}`);
  return { ok: legajoRevisado ? "Planilla marcada como REVISADA." : "Planilla devuelta a PENDIENTE." };
}
