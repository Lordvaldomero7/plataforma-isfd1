import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/auth";
import { UsuarioForm } from "@/components/UsuarioForm";
import { toggleUsuarioActivoAction } from "@/actions/usuarios";

export default async function AdminPage() {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") {
    redirect("/alumnos");
  }

  const usuarios = await prisma.user.findMany({
    orderBy: [{ activo: "desc" }, { nombre: "asc" }],
  });

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-8">
      <h1 className="text-2xl font-bold text-slate-800">Administración de Usuarios</h1>

      <UsuarioForm />

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 border-b text-slate-600">
            <tr>
              <th className="p-3">Nombre</th>
              <th className="p-3">Email</th>
              <th className="p-3">Rol</th>
              <th className="p-3">Estado</th>
              <th className="p-3">Acción</th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {usuarios.map((u) => {
              const esMismoUsuario = u.id === session.userId;
              return (
                <tr key={u.id} className="hover:bg-slate-50">
                  <td className="p-3 font-medium text-slate-900">{u.nombre}</td>
                  <td className="p-3 text-slate-600">{u.email}</td>
                  <td className="p-3 text-slate-600">{u.role}</td>
                  <td className="p-3">
                    <span
                      className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium ${
                        u.activo
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-red-100 text-red-700"
                      }`}
                    >
                      {u.activo ? "Activo" : "Desactivado"}
                    </span>
                  </td>
                  <td className="p-3">
                    {esMismoUsuario ? (
                      <span className="text-xs text-slate-400">Tu cuenta</span>
                    ) : (
                      <form action={toggleUsuarioActivoAction}>
                        <input type="hidden" name="userId" value={u.id} />
                        <input type="hidden" name="activoActual" value={String(u.activo)} />
                        <button
                          type="submit"
                          className={`text-xs font-medium px-3 py-1.5 rounded-lg text-white ${
                            u.activo
                              ? "bg-red-600 hover:bg-red-700"
                              : "bg-emerald-600 hover:bg-emerald-700"
                          }`}
                        >
                          {u.activo ? "Desactivar" : "Reactivar"}
                        </button>
                      </form>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
