"use server";

import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { Role } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";

export async function crearUsuarioAction(_prevState: { error?: string; ok?: boolean }, formData: FormData) {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") {
    return { error: "No tenés permisos para realizar esta acción." };
  }

  const nombre = String(formData.get("nombre") || "").trim();
  const email = String(formData.get("email") || "").trim().toLowerCase();
  const password = String(formData.get("password") || "");
  const role = String(formData.get("role") || "BEDEL") as Role;

  if (!nombre || !email || password.length < 6) {
    return { error: "Completá todos los campos (la contraseña debe tener al menos 6 caracteres)." };
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  try {
    await prisma.user.create({
      data: {
        nombre,
        email,
        password: hashedPassword,
        role,
      },
    });

    revalidatePath("/admin");
    return { ok: true };
  } catch (error: unknown) {
    if (typeof error === "object" && error !== null && "code" in error && error.code === "P2002") {
      return { error: "Ya existe un usuario registrado con ese email." };
    }
    return { error: "Ocurrió un error al crear el usuario." };
  }
}

export async function toggleUsuarioActivoAction(formData: FormData) {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") return;

  const userId = String(formData.get("userId") || "");
  const activoActual = formData.get("activoActual") === "true";

  // Evitar que el admin se desactive a sí mismo
  if (!userId || userId === session.userId) return;

  await prisma.user.update({
    where: { id: userId },
    data: { activo: !activoActual },
  });

  revalidatePath("/admin");
}
