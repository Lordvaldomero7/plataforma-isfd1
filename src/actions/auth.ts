"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { createSession, deleteSession } from "@/lib/auth";

export async function loginAction(_prevState: { error?: string }, formData: FormData) {
  const email = String(formData.get("email") || "").trim().toLowerCase();
  const password = String(formData.get("password") || "");

  if (!email || !password) {
    return { error: "Completá tu email y contraseña." };
  }

  const user = await prisma.user.findUnique({ where: { email } });

  if (!user || !user.activo) {
    return { error: "Credenciales inválidas o usuario inactivo." };
  }

  const passwordValida = await bcrypt.compare(password, user.password);
  if (!passwordValida) {
    return { error: "Credenciales inválidas o usuario inactivo." };
  }

  await createSession({
    userId: user.id,
    nombre: user.nombre,
    email: user.email,
    role: user.role,
  });

  redirect("/alumnos");
}

export async function logoutAction() {
  await deleteSession();
  redirect("/login");
}
