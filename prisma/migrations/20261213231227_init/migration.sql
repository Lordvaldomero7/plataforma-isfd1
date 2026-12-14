-- CreateEnum
CREATE TYPE "Role" AS ENUM ('ADMIN', 'SECRETARIO', 'BEDEL', 'COORDINADOR');

-- CreateEnum
CREATE TYPE "EstadoTitulo" AS ENUM ('ENTREGADO', 'EN_TRAMITE', 'ADEUDA');

-- CreateEnum
CREATE TYPE "CondicionCursado" AS ENUM ('CURSA', 'RECURSANTE');

-- CreateEnum
CREATE TYPE "EstadoMateria" AS ENUM ('REGULAR', 'PROMOCIONADO', 'LIBRE', 'CONDICIONAL');

-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "password" TEXT NOT NULL,
    "role" "Role" NOT NULL DEFAULT 'BEDEL',
    "activo" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Carrera" (
    "id" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,

    CONSTRAINT "Carrera_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Materia" (
    "id" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,
    "curso" INTEGER NOT NULL,
    "carreraId" TEXT NOT NULL,

    CONSTRAINT "Materia_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Alumno" (
    "id" TEXT NOT NULL,
    "nombre" TEXT NOT NULL,
    "apellido" TEXT NOT NULL,
    "dni" TEXT NOT NULL,
    "cuil" TEXT NOT NULL,
    "lugarNacimiento" TEXT NOT NULL,
    "cohorte" INTEGER NOT NULL,
    "curso" INTEGER NOT NULL,
    "tituloSecundario" "EstadoTitulo" NOT NULL DEFAULT 'ADEUDA',
    "actaNacimiento" BOOLEAN NOT NULL DEFAULT false,
    "tieneObraSocial" BOOLEAN NOT NULL DEFAULT false,
    "obraSocialDetalle" TEXT,
    "cobraAsignacion" BOOLEAN NOT NULL DEFAULT false,
    "tieneDiscapacidad" BOOLEAN NOT NULL DEFAULT false,
    "discapacidadDetalle" TEXT,
    "carreraId" TEXT NOT NULL,
    "activo" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Alumno_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Inscripcion" (
    "id" TEXT NOT NULL,
    "cicloLectivo" INTEGER NOT NULL,
    "condicion" "CondicionCursado" NOT NULL DEFAULT 'CURSA',
    "estado" "EstadoMateria" NOT NULL DEFAULT 'REGULAR',
    "notaFinal" DOUBLE PRECISION,
    "fechaAprobacion" TIMESTAMP(3),
    "libroFolio" TEXT,
    "alumnoId" TEXT NOT NULL,
    "materiaId" TEXT NOT NULL,
    "actualizadoPorId" TEXT,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Inscripcion_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE UNIQUE INDEX "Carrera_nombre_key" ON "Carrera"("nombre");

-- CreateIndex
CREATE UNIQUE INDEX "Materia_nombre_carreraId_key" ON "Materia"("nombre", "carreraId");

-- CreateIndex
CREATE UNIQUE INDEX "Alumno_dni_key" ON "Alumno"("dni");

-- CreateIndex
CREATE UNIQUE INDEX "Alumno_cuil_key" ON "Alumno"("cuil");

-- CreateIndex
CREATE UNIQUE INDEX "Inscripcion_alumnoId_materiaId_cicloLectivo_key" ON "Inscripcion"("alumnoId", "materiaId", "cicloLectivo");

-- AddForeignKey
ALTER TABLE "Materia" ADD CONSTRAINT "Materia_carreraId_fkey" FOREIGN KEY ("carreraId") REFERENCES "Carrera"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Alumno" ADD CONSTRAINT "Alumno_carreraId_fkey" FOREIGN KEY ("carreraId") REFERENCES "Carrera"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Inscripcion" ADD CONSTRAINT "Inscripcion_alumnoId_fkey" FOREIGN KEY ("alumnoId") REFERENCES "Alumno"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Inscripcion" ADD CONSTRAINT "Inscripcion_materiaId_fkey" FOREIGN KEY ("materiaId") REFERENCES "Materia"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Inscripcion" ADD CONSTRAINT "Inscripcion_actualizadoPorId_fkey" FOREIGN KEY ("actualizadoPorId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
