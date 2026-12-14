"use client";

import { useState } from "react";
import { editarAlumnoAction } from "@/actions/alumnos";

type Carrera = { id: string; nombre: string };

type AlumnoData = {
  id: string;
  nombre: string;
  apellido: string;
  dni: string;
  cuil: string;
  lugarNacimiento: string;
  fechaNacimiento: Date | string | null;
  genero: string;
  anioMatricula: number;
  carreraId: string;
  cohorte: number;
  curso: number;
  tituloSecundario: string;
  actaNacimiento: boolean;
  tieneObraSocial: boolean;
  obraSocialDetalle: string | null;
  cobraAsignacion: boolean;
  tieneDiscapacidad: boolean;
  discapacidadDetalle: string | null;
};

const anioActual = new Date().getFullYear();
const cohortes = Array.from({ length: 15 }, (_, i) => anioActual - i);

function formatDateInput(fecha: Date | string | null) {
  if (!fecha) return "";
  const d = new Date(fecha);
  return Number.isNaN(d.getTime()) ? "" : d.toISOString().slice(0, 10);
}

export function AlumnoEditForm({
  alumno,
  carreras,
}: {
  alumno: AlumnoData;
  carreras: Carrera[];
}) {
  const [form, setForm] = useState({
    nombre: alumno.nombre,
    apellido: alumno.apellido,
    dni: alumno.dni,
    cuil: alumno.cuil,
    lugarNacimiento: alumno.lugarNacimiento,
    fechaNacimiento: formatDateInput(alumno.fechaNacimiento),
    genero: alumno.genero || "NO_INFORMA",
    anioMatricula: String(alumno.anioMatricula || anioActual),
    carreraId: alumno.carreraId,
    cohorte: String(alumno.cohorte),
    curso: String(alumno.curso),
    tituloSecundario: alumno.tituloSecundario,
    actaNacimiento: alumno.actaNacimiento,
    tieneObraSocial: alumno.tieneObraSocial ? "si" : "no",
    obraSocialDetalle: alumno.obraSocialDetalle || "",
    cobraAsignacion: alumno.cobraAsignacion ? "si" : "no",
    tieneDiscapacidad: alumno.tieneDiscapacidad ? "si" : "no",
    discapacidadDetalle: alumno.discapacidadDetalle || "",
  });

  const [error, setError] = useState<string | null>(null);
  const [ok, setOk] = useState(false);
  const [isPending, setIsPending] = useState(false);

  function actualizar(campo: keyof typeof form, valor: string | boolean) {
    setForm((prev) => ({ ...prev, [campo]: valor }));
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setOk(false);
    setIsPending(true);

    const formData = new FormData();
    formData.set("id", alumno.id);
    formData.set("nombre", form.nombre);
    formData.set("apellido", form.apellido);
    formData.set("dni", form.dni);
    formData.set("cuil", form.cuil);
    formData.set("lugarNacimiento", form.lugarNacimiento);
    formData.set("fechaNacimiento", form.fechaNacimiento);
    formData.set("genero", form.genero);
    formData.set("anioMatricula", form.anioMatricula);
    formData.set("carreraId", form.carreraId);
    formData.set("cohorte", form.cohorte);
    formData.set("curso", form.curso);
    formData.set("tituloSecundario", form.tituloSecundario);
    if (form.actaNacimiento) formData.set("actaNacimiento", "on");
    formData.set("tieneObraSocial", form.tieneObraSocial);
    formData.set("obraSocialDetalle", form.obraSocialDetalle);
    formData.set("cobraAsignacion", form.cobraAsignacion);
    formData.set("tieneDiscapacidad", form.tieneDiscapacidad);
    formData.set("discapacidadDetalle", form.discapacidadDetalle);

    const res = await editarAlumnoAction({}, formData);
    setIsPending(false);

    if (res?.error) {
      setError(res.error);
      return;
    }

    if (res?.ok) {
      setOk(true);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <input
          name="nombre"
          value={form.nombre}
          onChange={(e) => actualizar("nombre", e.target.value)}
          placeholder="Nombre"
          required
          className="border rounded-lg px-3 py-2 text-slate-900"
        />
        <input
          name="apellido"
          value={form.apellido}
          onChange={(e) => actualizar("apellido", e.target.value)}
          placeholder="Apellido"
          required
          className="border rounded-lg px-3 py-2 text-slate-900"
        />
        <input
          name="dni"
          value={form.dni}
          onChange={(e) => actualizar("dni", e.target.value)}
          placeholder="DNI (sin puntos)"
          required
          className="border rounded-lg px-3 py-2 text-slate-900"
        />
        <input
          name="cuil"
          value={form.cuil}
          onChange={(e) => actualizar("cuil", e.target.value)}
          placeholder="CUIL"
          required
          className="border rounded-lg px-3 py-2 text-slate-900"
        />
        <input
          name="lugarNacimiento"
          value={form.lugarNacimiento}
          onChange={(e) => actualizar("lugarNacimiento", e.target.value)}
          placeholder="Lugar de nacimiento"
          required
          className="border rounded-lg px-3 py-2 text-slate-900"
        />

        <div>
          <label className="block text-xs text-slate-500 mb-1">Fecha de nacimiento</label>
          <input
            type="date"
            name="fechaNacimiento"
            value={form.fechaNacimiento}
            onChange={(e) => actualizar("fechaNacimiento", e.target.value)}
            className="w-full border rounded-lg px-3 py-2 text-slate-900"
          />
        </div>

        <div>
          <label className="block text-xs text-slate-500 mb-1">Género</label>
          <select
            name="genero"
            value={form.genero}
            onChange={(e) => actualizar("genero", e.target.value)}
            className="w-full border rounded-lg px-3 py-2 text-slate-900 bg-white"
          >
            <option value="NO_INFORMA">Sin informar</option>
            <option value="FEMENINO">Femenino</option>
            <option value="MASCULINO">Masculino</option>
            <option value="OTRO">Otro</option>
          </select>
        </div>

        <div>
          <label className="block text-xs text-slate-500 mb-1">Año de matrícula</label>
          <select
            name="anioMatricula"
            value={form.anioMatricula}
            onChange={(e) => actualizar("anioMatricula", e.target.value)}
            className="w-full border rounded-lg px-3 py-2 text-slate-900 bg-white"
          >
            {cohortes.map((anio) => (
              <option key={anio} value={anio}>Matrícula {anio}</option>
            ))}
          </select>
        </div>

        <select
          name="carreraId"
          value={form.carreraId}
          onChange={(e) => actualizar("carreraId", e.target.value)}
          required
          className="border rounded-lg px-3 py-2 text-slate-900 bg-white"
        >
          <option value="">Seleccionar carrera...</option>
          {carreras.map((c) => (
            <option key={c.id} value={c.id}>{c.nombre}</option>
          ))}
        </select>

        <div className="grid grid-cols-2 gap-2">
          <select
            name="cohorte"
            value={form.cohorte}
            onChange={(e) => actualizar("cohorte", e.target.value)}
            className="border rounded-lg px-3 py-2 text-slate-900 bg-white"
          >
            {cohortes.map((anio) => (
              <option key={anio} value={anio}>Cohorte {anio}</option>
            ))}
          </select>

          <select
            name="curso"
            value={form.curso}
            onChange={(e) => actualizar("curso", e.target.value)}
            className="border rounded-lg px-3 py-2 text-slate-900 bg-white"
          >
            {[1, 2, 3, 4].map((n) => (
              <option key={n} value={n}>{n}° Año</option>
            ))}
          </select>
        </div>

        <select
          name="tituloSecundario"
          value={form.tituloSecundario}
          onChange={(e) => actualizar("tituloSecundario", e.target.value)}
          className="border rounded-lg px-3 py-2 text-slate-900 bg-white"
        >
          <option value="ENTREGADO">Título Secundario: Entregado</option>
          <option value="EN_TRAMITE">Título Secundario: En trámite</option>
          <option value="ADEUDA">Título Secundario: Adeuda</option>
        </select>

        <label className="flex items-center gap-2 text-sm text-slate-700 px-2">
          <input
            type="checkbox"
            name="actaNacimiento"
            checked={form.actaNacimiento}
            onChange={(e) => actualizar("actaNacimiento", e.target.checked)}
            className="h-4 w-4"
          />
          Entregó Acta de Nacimiento
        </label>

        <div>
          <label className="block text-xs text-slate-500 mb-1">¿Tiene Obra Social?</label>
          <select
            name="tieneObraSocial"
            value={form.tieneObraSocial}
            onChange={(e) => actualizar("tieneObraSocial", e.target.value)}
            className="w-full border rounded-lg px-3 py-2 text-slate-900 bg-white"
          >
            <option value="no">No</option>
            <option value="si">Sí</option>
          </select>
        </div>

        <div>
          <label className="block text-xs text-slate-500 mb-1">¿Cuál obra social?</label>
          <input
            name="obraSocialDetalle"
            value={form.obraSocialDetalle}
            onChange={(e) => actualizar("obraSocialDetalle", e.target.value)}
            placeholder={form.tieneObraSocial === "si" ? "Ej: IOSEP, OSDE..." : "Seleccioná Sí para completar"}
            className="w-full border rounded-lg px-3 py-2 text-slate-900"
          />
        </div>

        <div>
          <label className="block text-xs text-slate-500 mb-1">¿Cobra asignación?</label>
          <select
            name="cobraAsignacion"
            value={form.cobraAsignacion}
            onChange={(e) => actualizar("cobraAsignacion", e.target.value)}
            className="w-full border rounded-lg px-3 py-2 text-slate-900 bg-white"
          >
            <option value="no">No</option>
            <option value="si">Sí</option>
          </select>
        </div>

        <div className="hidden md:block" />

        <div>
          <label className="block text-xs text-slate-500 mb-1">¿Tiene discapacidad?</label>
          <select
            name="tieneDiscapacidad"
            value={form.tieneDiscapacidad}
            onChange={(e) => actualizar("tieneDiscapacidad", e.target.value)}
            className="w-full border rounded-lg px-3 py-2 text-slate-900 bg-white"
          >
            <option value="no">No</option>
            <option value="si">Sí</option>
          </select>
        </div>

        <div>
          <label className="block text-xs text-slate-500 mb-1">
            Especificar discapacidad {form.tieneDiscapacidad === "si" ? "*" : ""}
          </label>
          <input
            name="discapacidadDetalle"
            value={form.discapacidadDetalle}
            onChange={(e) => actualizar("discapacidadDetalle", e.target.value)}
            placeholder={form.tieneDiscapacidad === "si" ? "Describí la discapacidad" : "Seleccioná Sí para completar"}
            className={`w-full border rounded-lg px-3 py-2 text-slate-900 ${
              form.tieneDiscapacidad === "si" ? "border-amber-400" : ""
            }`}
          />
        </div>
      </div>

      {error && <p className="text-sm text-red-600 bg-red-50 p-2 rounded">{error}</p>}
      {ok && <p className="text-sm text-green-700 bg-green-50 p-2 rounded">Cambios guardados correctamente.</p>}

      <button
        type="submit"
        disabled={isPending}
        className="bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-medium px-5 py-2.5 rounded-lg"
      >
        {isPending ? "Guardando..." : "Guardar Cambios"}
      </button>
    </form>
  );
}
