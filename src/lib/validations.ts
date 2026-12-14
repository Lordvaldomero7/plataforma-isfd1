import { z } from "zod";

export const alumnoSchema = z
  .object({
    nombre: z.string().min(2, "El nombre es obligatorio"),
    apellido: z.string().min(2, "El apellido es obligatorio"),
    dni: z.string().min(7, "DNI inválido").max(10, "DNI inválido"),
    cuil: z.string().min(10, "CUIL inválido").max(13, "CUIL inválido"),
    lugarNacimiento: z.string().min(2, "Indicá el lugar de nacimiento"),
    fechaNacimiento: z.string().optional(),
    genero: z.enum(["FEMENINO", "MASCULINO", "OTRO", "NO_INFORMA"]).default("NO_INFORMA"),
    anioMatricula: z.coerce
      .number()
      .int()
      .min(2000, "Año de matrícula inválido")
      .max(2100, "Año de matrícula inválido")
      .default(new Date().getFullYear()),
    cohorte: z.coerce
      .number()
      .int()
      .min(2000, "Cohorte inválida")
      .refine((anio) => anio <= new Date().getFullYear(), {
        message: "La cohorte no puede ser posterior al año actual",
      }),
    curso: z.coerce.number().int().min(1).max(4),
    carreraId: z.string().min(1, "Seleccioná una carrera"),
    tituloSecundario: z.enum(["ENTREGADO", "EN_TRAMITE", "ADEUDA"]),
    actaNacimiento: z.boolean(),
    tieneObraSocial: z.boolean(),
    obraSocialDetalle: z.string().optional(),
    cobraAsignacion: z.boolean(),
    tieneDiscapacidad: z.boolean(),
    discapacidadDetalle: z.string().optional(),
  })
  .refine(
    (data) =>
      !data.tieneDiscapacidad ||
      (data.discapacidadDetalle && data.discapacidadDetalle.trim().length > 0),
    {
      message: "Debés especificar cuál es la discapacidad",
      path: ["discapacidadDetalle"],
    }
  );
