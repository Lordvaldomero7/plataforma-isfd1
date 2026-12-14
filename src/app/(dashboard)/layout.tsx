import Link from "next/link";
import { getSession } from "@/lib/auth";
import { logoutAction } from "@/actions/auth";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession();

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <nav className="bg-[#0B1F3A] border-b border-[#16325B] px-6 py-3.5 print:hidden">
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-4">
          <div className="flex items-center gap-6">
            <Link href="/alumnos" className="flex items-center gap-2.5">
              <span className="h-2 w-2 rounded-full bg-amber-400" />
              <span className="font-semibold tracking-tight text-white text-base">
                Libro Matriz
              </span>
            </Link>

            <div className="h-4 w-px bg-white/15 hidden sm:block" />

            <div className="flex items-center gap-5">
              <Link
                href="/alumnos"
                className="text-sm font-medium text-slate-300 hover:text-white transition-colors"
              >
                Alumnos
              </Link>
              <Link
                href="/materias"
                className="text-sm font-medium text-slate-300 hover:text-white transition-colors"
              >
                Materias y Notas
              </Link>
              <Link
                href="/estadisticas"
                className="text-sm font-medium text-slate-300 hover:text-white transition-colors"
              >
                Estadísticas
              </Link>
              {session?.role === "ADMIN" && (
                <Link
                  href="/admin"
                  className="text-sm font-medium text-amber-300 hover:text-amber-200 transition-colors"
                >
                  Usuarios (Admin)
                </Link>
              )}
            </div>
          </div>

          <div className="flex items-center gap-4">
            <span className="text-xs text-slate-300 hidden md:inline">
              {session?.nombre}{" "}
              <span className="text-slate-400">({session?.role})</span>
            </span>
            <form action={logoutAction}>
              <button
                type="submit"
                className="text-xs font-medium bg-white/10 hover:bg-white/20 text-white border border-white/15 px-3 py-1.5 rounded-md transition-colors cursor-pointer"
              >
                Salir
              </button>
            </form>
          </div>
        </div>
      </nav>
      <main>{children}</main>
    </div>
  );
}
