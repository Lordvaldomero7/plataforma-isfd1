"use client";

import { useActionState, useState } from "react";
import { loginAction } from "@/actions/auth";

export default function LoginPage() {
  const [state, formAction, isPending] = useActionState(loginAction, {});
  const [mostrarPassword, setMostrarPassword] = useState(false);

  return (
    <main className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-slate-50 text-slate-900">
      {/* Panel institucional izquierdo */}
      <section className="hidden lg:flex lg:col-span-5 bg-[#0B1F3A] text-slate-100 p-12 flex-col justify-between border-r border-[#16325B]">
        <div className="flex items-center gap-3">
          <span className="h-2 w-2 rounded-full bg-amber-400" />
          <span className="text-xs font-semibold tracking-[0.2em] uppercase text-slate-300">
            ISSFD · Sistema Interno
          </span>
        </div>

        <div className="space-y-4 max-w-sm">
          <div className="h-0.5 w-10 bg-amber-400/80" />
          <h1 className="text-3xl font-semibold tracking-tight text-white leading-tight">
            Libro Matriz y Gestión Académica
          </h1>
          <p className="text-sm text-slate-300/90 leading-relaxed">
            Registro de matrículas, seguimiento de cursadas, carga de notas y
            estadísticas institucionales en un solo lugar.
          </p>
        </div>

        <div className="flex items-center justify-between text-xs text-slate-400 border-t border-white/10 pt-6">
          <span>Acceso restringido a personal autorizado</span>
          <span>{new Date().getFullYear()}</span>
        </div>
      </section>

      {/* Panel de acceso derecho */}
      <section className="lg:col-span-7 flex items-center justify-center p-6 sm:p-12 bg-white">
        <div className="w-full max-w-sm space-y-8">
          <div className="space-y-2">
            <p className="lg:hidden text-xs font-semibold tracking-[0.2em] uppercase text-[#0B1F3A]">
              ISSFD · Libro Matriz
            </p>
            <h2 className="text-2xl font-semibold tracking-tight text-[#0B1F3A]">
              Iniciar sesión
            </h2>
            <p className="text-sm text-slate-500">
              Ingresá con tu cuenta de coordinador, bedel o secretario.
            </p>
          </div>

          <form action={formAction} className="space-y-5">
            <div className="space-y-1.5">
              <label
                htmlFor="email"
                className="block text-xs font-semibold uppercase tracking-wider text-slate-600"
              >
                Correo institucional
              </label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                required
                placeholder="nombre@instituto.edu.ar"
                className="w-full rounded-md border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0B1F3A] focus:outline-none focus:ring-1 focus:ring-[#0B1F3A] transition-colors"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="password"
                  className="block text-xs font-semibold uppercase tracking-wider text-slate-600"
                >
                  Contraseña
                </label>
                <button
                  type="button"
                  onClick={() => setMostrarPassword((v) => !v)}
                  className="text-xs font-medium text-slate-500 hover:text-[#0B1F3A] transition-colors"
                >
                  {mostrarPassword ? "Ocultar" : "Mostrar"}
                </button>
              </div>
              <input
                id="password"
                name="password"
                type={mostrarPassword ? "text" : "password"}
                autoComplete="current-password"
                required
                placeholder="••••••••"
                className="w-full rounded-md border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0B1F3A] focus:outline-none focus:ring-1 focus:ring-[#0B1F3A] transition-colors"
              />
            </div>

            {state?.error && (
              <p className="border-l-2 border-red-600 bg-red-50/70 px-3 py-2 text-sm text-red-700">
                {state.error}
              </p>
            )}

            <button
              type="submit"
              disabled={isPending}
              className="w-full rounded-md bg-[#0B1F3A] hover:bg-[#16325B] disabled:bg-slate-400 text-white text-sm font-medium py-2.5 transition-colors cursor-pointer"
            >
              {isPending ? "Verificando..." : "Ingresar"}
            </button>
          </form>
        </div>
      </section>
    </main>
  );
}
