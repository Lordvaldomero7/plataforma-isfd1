"use client";

import { useActionState } from "react";
import { crearUsuarioAction } from "@/actions/usuarios";

export function UsuarioForm() {
  const [state, formAction, isPending] = useActionState(crearUsuarioAction, {});

  return (
    <form action={formAction} className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 space-y-4">
      <h2 className="text-lg font-semibold text-slate-800">Crear Cuenta de Colega</h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <input
          name="nombre"
          placeholder="Nombre y Apellido"
          required
          className="border rounded-lg px-3 py-2 text-slate-900"
        />
        <input
          name="email"
          type="email"
          placeholder="correo@instituto.edu.ar"
          required
          className="border rounded-lg px-3 py-2 text-slate-900"
        />
        <input
          name="password"
          type="password"
          placeholder="Contraseña (mín. 6 caracteres)"
          minLength={6}
          required
          className="border rounded-lg px-3 py-2 text-slate-900"
        />
        <select name="role" defaultValue="BEDEL" className="border rounded-lg px-3 py-2 text-slate-900 bg-white">
          <option value="BEDEL">Bedel</option>
          <option value="SECRETARIO">Secretario</option>
          <option value="COORDINADOR">Coordinador</option>
          <option value="ADMIN">Administrador</option>
        </select>
      </div>

      {state?.error && <p className="text-sm text-red-600 bg-red-50 p-2 rounded">{state.error}</p>}
      {state?.ok && <p className="text-sm text-green-700 bg-green-50 p-2 rounded">Usuario creado correctamente.</p>}

      <button
        type="submit"
        disabled={isPending}
        className="bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-medium px-5 py-2 rounded-lg"
      >
        {isPending ? "Creando..." : "Crear Usuario"}
      </button>
    </form>
  );
}
