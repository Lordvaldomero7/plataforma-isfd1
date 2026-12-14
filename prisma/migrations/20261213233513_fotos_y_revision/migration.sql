-- AlterTable
ALTER TABLE "Alumno" ADD COLUMN     "actaNacimientoUrl" TEXT,
ADD COLUMN     "fechaRevision" TIMESTAMP(3),
ADD COLUMN     "fotoCarnetUrl" TEXT,
ADD COLUMN     "legajoRevisado" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "observaciones" TEXT,
ADD COLUMN     "revisadoPorId" TEXT;

-- AddForeignKey
ALTER TABLE "Alumno" ADD CONSTRAINT "Alumno_revisadoPorId_fkey" FOREIGN KEY ("revisadoPorId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
