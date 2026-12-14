import { PrismaClient, Role } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const carreras = [
    "Profesorado de Inglés",
    "Educación Secundaria en Psicología",
  ];

  for (const nombre of carreras) {
    await prisma.carrera.upsert({
      where: { nombre },
      update: {},
      create: { nombre },
    });
  }

  const hashedPassword = await bcrypt.hash("admin123", 10);

  await prisma.user.upsert({
    where: { email: "admin@instituto.edu.ar" },
    update: {},
    create: {
      nombre: "Administrador Principal",
      email: "admin@instituto.edu.ar",
      password: hashedPassword,
      role: Role.ADMIN,
    },
  });

  console.log("✅ Carreras y usuario ADMIN creados correctamente.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
