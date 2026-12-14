"use client";

import { useState } from "react";

type AlumnoStat = {
  id: string;
  genero: "FEMENINO" | "MASCULINO" | "OTRO" | "NO_INFORMA";
  fechaNacimiento: string | null;
  anioMatricula: number;
  cohorte: number;
  curso: number;
  tieneObraSocial: boolean;
  cobraAsignacion: boolean;
  tieneDiscapacidad: boolean;
  tituloSecundario: string;
  carrera: { nombre: string };
};

function calcularEdad(iso: string | null): number | null {
  if (!iso) return null;
  const nac = new Date(iso);
  if (Number.isNaN(nac.getTime())) return null;
  const hoy = new Date();
  let edad = hoy.getFullYear() - nac.getFullYear();
  const m = hoy.getMonth() - nac.getMonth();
  if (m < 0 || (m === 0 && hoy.getDate() < nac.getDate())) edad--;
  return edad >= 0 && edad < 120 ? edad : null;
}

function pct(parte: number, total: number) {
  if (total === 0) return "0%";
  return `${Math.round((parte / total) * 100)}%`;
}

export function DashboardEstadisticas({ alumnos }: { alumnos: AlumnoStat[] }) {
  const anioActual = new Date().getFullYear();

  const anios = Array.from(
    new Set([anioActual, ...alumnos.map((a) => a.anioMatricula)])
  ).sort((a, b) => b - a);

  const [anioFiltro, setAnioFiltro] = useState<string>(String(anioActual));

  const filtrados =
    anioFiltro === "TODOS"
      ? alumnos
      : alumnos.filter((a) => String(a.anioMatricula) === anioFiltro);

  const total = filtrados.length;
  const mujeres = filtrados.filter((a) => a.genero === "FEMENINO").length;
  const varones = filtrados.filter((a) => a.genero === "MASCULINO").length;
  const otros = total - mujeres - varones;

  const edades = filtrados
    .map((a) => calcularEdad(a.fechaNacimiento))
    .filter((e): e is number => e !== null);
  const promedioEdad =
    edades.length > 0
      ? (edades.reduce((acc, e) => acc + e, 0) / edades.length).toFixed(1)
      : "—";

  const rangosEdad = [
    { label: "Menos de 18", count: edades.filter((e) => e < 18).length },
    { label: "18 a 21 años", count: edades.filter((e) => e >= 18 && e <= 21).length },
    { label: "22 a 25 años", count: edades.filter((e) => e >= 22 && e <= 25).length },
    { label: "26 a 30 años", count: edades.filter((e) => e >= 26 && e <= 30).length },
    { label: "31 a 40 años", count: edades.filter((e) => e >= 31 && e <= 40).length },
    { label: "Más de 40", count: edades.filter((e) => e > 40).length },
    { label: "Sin fecha cargada", count: total - edades.length },
  ];

  const porAnio = anios.map((anio) => {
    const grupo = alumnos.filter((a) => a.anioMatricula === anio);
    return {
      anio,
      total: grupo.length,
      mujeres: grupo.filter((a) => a.genero === "FEMENINO").length,
      varones: grupo.filter((a) => a.genero === "MASCULINO").length,
      otros: grupo.filter((a) => a.genero !== "FEMENINO" && a.genero !== "MASCULINO").length,
    };
  });

  const maxPorAnio = Math.max(1, ...porAnio.map((r) => r.total));

  const carrerasMap = new Map<string, { total: number; mujeres: number; varones: number }>();
  for (const a of filtrados) {
    const cur = carrerasMap.get(a.carrera.nombre) ?? { total: 0, mujeres: 0, varones: 0 };
    cur.total++;
    if (a.genero === "FEMENINO") cur.mujeres++;
    if (a.genero === "MASCULINO") cur.varones++;
    carrerasMap.set(a.carrera.nombre, cur);
  }
  const porCarrera = Array.from(carrerasMap.entries()).sort((a, b) => b[1].total - a[1].total);

  // Cálculo del gráfico de torta (dona SVG)
  const radio = 68;
  const circunferencia = 2 * Math.PI * radio;
  const segMujeres = total > 0 ? (mujeres / total) * circunferencia : 0;
  const segVarones = total > 0 ? (varones / total) * circunferencia : 0;
  const segOtros = total > 0 ? (otros / total) * circunferencia : 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Dashboard de Estadísticas</h1>
          <p className="text-sm text-slate-500">
            {anioFiltro === "TODOS"
              ? "Histórico completo de matrículas"
              : `Matrículas registradas en ${anioFiltro}`}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <label className="text-sm font-medium text-slate-600">Año de matrícula:</label>
          <select
            value={anioFiltro}
            onChange={(e) => setAnioFiltro(e.target.value)}
            className="border rounded-lg px-3 py-2 text-sm text-slate-900 bg-white font-medium"
          >
            {anios.map((a) => (
              <option key={a} value={String(a)}>
                {a} {a === anioActual ? "(Actual)" : ""}
              </option>
            ))}
            <option value="TODOS">Todos los años</option>
          </select>
        </div>
      </div>

      {/* Tarjetas resumen */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
          <p className="text-xs font-medium text-slate-500 uppercase">Total Matriculados</p>
          <p className="text-3xl font-bold text-slate-900 mt-1">{total}</p>
        </div>
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
          <p className="text-xs font-medium text-pink-600 uppercase">Mujeres</p>
          <p className="text-3xl font-bold text-slate-900 mt-1">{mujeres}</p>
          <p className="text-xs text-slate-500">{pct(mujeres, total)}</p>
        </div>
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
          <p className="text-xs font-medium text-blue-600 uppercase">Varones</p>
          <p className="text-3xl font-bold text-slate-900 mt-1">{varones}</p>
          <p className="text-xs text-slate-500">{pct(varones, total)}</p>
        </div>
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
          <p className="text-xs font-medium text-slate-500 uppercase">Otro / Sin informar</p>
          <p className="text-3xl font-bold text-slate-900 mt-1">{otros}</p>
          <p className="text-xs text-slate-500">{pct(otros, total)}</p>
        </div>
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
          <p className="text-xs font-medium text-emerald-600 uppercase">Promedio Edad</p>
          <p className="text-3xl font-bold text-slate-900 mt-1">{promedioEdad}</p>
          <p className="text-xs text-slate-500">años</p>
        </div>
      </div>

      {/* Gráficos principales: Torta de Género + Barras por Año */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Gráfico de Torta / Dona */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5">
          <h2 className="font-semibold text-slate-800 mb-4">
            Distribución por Género ({anioFiltro === "TODOS" ? "Todos" : anioFiltro})
          </h2>

          <div className="flex flex-col sm:flex-row items-center justify-around gap-6">
            <div className="relative w-44 h-44 flex items-center justify-center">
              <svg className="w-44 h-44 -rotate-90" viewBox="0 0 180 180">
                <circle
                  cx="90"
                  cy="90"
                  r={radio}
                  fill="none"
                  stroke="#f1f5f9"
                  strokeWidth="24"
                />
                {total > 0 && (
                  <>
                    <circle
                      cx="90"
                      cy="90"
                      r={radio}
                      fill="none"
                      stroke="#ec4899"
                      strokeWidth="24"
                      strokeDasharray={`${segMujeres} ${circunferencia}`}
                      strokeDashoffset={0}
                    />
                    <circle
                      cx="90"
                      cy="90"
                      r={radio}
                      fill="none"
                      stroke="#3b82f6"
                      strokeWidth="24"
                      strokeDasharray={`${segVarones} ${circunferencia}`}
                      strokeDashoffset={-segMujeres}
                    />
                    <circle
                      cx="90"
                      cy="90"
                      r={radio}
                      fill="none"
                      stroke="#94a3b8"
                      strokeWidth="24"
                      strokeDasharray={`${segOtros} ${circunferencia}`}
                      strokeDashoffset={-(segMujeres + segVarones)}
                    />
                  </>
                )}
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="text-2xl font-bold text-slate-900">{total}</span>
                <span className="text-[11px] text-slate-500">alumnos</span>
              </div>
            </div>

            <div className="space-y-3 text-sm w-full sm:w-auto">
              <div className="flex items-center justify-between gap-6">
                <span className="flex items-center gap-2 text-slate-700">
                  <span className="w-3 h-3 rounded-full bg-pink-500" /> Mujeres
                </span>
                <span className="font-semibold text-slate-900">
                  {mujeres} <span className="text-xs font-normal text-slate-500">({pct(mujeres, total)})</span>
                </span>
              </div>
              <div className="flex items-center justify-between gap-6">
                <span className="flex items-center gap-2 text-slate-700">
                  <span className="w-3 h-3 rounded-full bg-blue-500" /> Varones
                </span>
                <span className="font-semibold text-slate-900">
                  {varones} <span className="text-xs font-normal text-slate-500">({pct(varones, total)})</span>
                </span>
              </div>
              <div className="flex items-center justify-between gap-6">
                <span className="flex items-center gap-2 text-slate-700">
                  <span className="w-3 h-3 rounded-full bg-slate-400" /> Otro / Sin informar
                </span>
                <span className="font-semibold text-slate-900">
                  {otros} <span className="text-xs font-normal text-slate-500">({pct(otros, total)})</span>
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Gráfico de Barras Apiladas por Año */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-slate-800">Evolución de Matrícula por Año</h2>
            <div className="flex items-center gap-3 text-xs text-slate-500">
              <span className="flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-sm bg-pink-500" /> Mujeres
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-sm bg-blue-500" /> Varones
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-sm bg-slate-400" /> Otros
              </span>
            </div>
          </div>

          <div className="flex items-end justify-around gap-4 h-44 pt-4 border-b border-slate-200 px-2">
            {[...porAnio].reverse().map((r) => {
              const alturaTotal = Math.round((r.total / maxPorAnio) * 100);
              const pMujeres = r.total > 0 ? (r.mujeres / r.total) * 100 : 0;
              const pVarones = r.total > 0 ? (r.varones / r.total) * 100 : 0;
              const pOtros = r.total > 0 ? (r.otros / r.total) * 100 : 0;

              return (
                <div key={r.anio} className="flex flex-col items-center flex-1 max-w-[64px] h-full justify-end">
                  <span className="text-xs font-bold text-slate-700 mb-1">{r.total}</span>
                  <div
                    className="w-full rounded-t-md overflow-hidden flex flex-col-reverse bg-slate-100 transition-all"
                    style={{ height: `${Math.max(r.total > 0 ? 10 : 2, alturaTotal)}%` }}
                    title={`${r.anio}: ${r.mujeres} mujeres, ${r.varones} varones, ${r.otros} otros`}
                  >
                    {r.mujeres > 0 && <div className="bg-pink-500 w-full" style={{ height: `${pMujeres}%` }} />}
                    {r.varones > 0 && <div className="bg-blue-500 w-full" style={{ height: `${pVarones}%` }} />}
                    {r.otros > 0 && <div className="bg-slate-400 w-full" style={{ height: `${pOtros}%` }} />}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex justify-around gap-4 pt-2 px-2">
            {[...porAnio].reverse().map((r) => (
              <span
                key={r.anio}
                className={`text-xs font-medium flex-1 max-w-[64px] text-center ${
                  String(r.anio) === anioFiltro ? "text-blue-600 font-bold" : "text-slate-600"
                }`}
              >
                {r.anio}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Rangos de edad y Por carrera */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 space-y-3">
          <h2 className="font-semibold text-slate-800">Distribución por Rango de Edades</h2>
          {rangosEdad.map((r) => {
            const porcentaje = total > 0 ? Math.round((r.count / total) * 100) : 0;
            return (
              <div key={r.label} className="space-y-1">
                <div className="flex justify-between text-xs text-slate-700">
                  <span>{r.label}</span>
                  <span className="font-medium">
                    {r.count} ({porcentaje}%)
                  </span>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-2.5">
                  <div
                    className="bg-indigo-600 h-2.5 rounded-full transition-all"
                    style={{ width: `${porcentaje}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>

        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-4 border-b border-slate-200">
            <h2 className="font-semibold text-slate-800">Inscriptos por Carrera</h2>
          </div>
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 text-slate-600 border-b">
              <tr>
                <th className="p-3">Carrera</th>
                <th className="p-3">Total</th>
                <th className="p-3">Mujeres</th>
                <th className="p-3">Varones</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {porCarrera.map(([nombre, d]) => (
                <tr key={nombre} className="hover:bg-slate-50">
                  <td className="p-3 font-medium text-slate-900">
                    <div>{nombre}</div>
                    <div className="w-full bg-slate-100 rounded-full h-1.5 mt-1">
                      <div
                        className="bg-emerald-500 h-1.5 rounded-full"
                        style={{ width: `${total > 0 ? Math.round((d.total / total) * 100) : 0}%` }}
                      />
                    </div>
                  </td>
                  <td className="p-3 font-semibold text-slate-800">{d.total}</td>
                  <td className="p-3 text-pink-700">{d.mujeres}</td>
                  <td className="p-3 text-blue-700">{d.varones}</td>
                </tr>
              ))}
              {porCarrera.length === 0 && (
                <tr>
                  <td colSpan={4} className="p-6 text-center text-slate-500">
                    Sin alumnos matriculados en este período.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
