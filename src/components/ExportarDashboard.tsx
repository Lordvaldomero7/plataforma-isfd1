"use client";

export function ExportarDashboard() {
  return (
    <div className="print:hidden">
      <button
        type="button"
        onClick={() => window.print()}
        className="bg-slate-800 hover:bg-slate-900 text-white text-xs font-medium px-4 py-2 rounded-lg transition-colors"
      >
        Exportar PDF / Imprimir
      </button>
    </div>
  );
}
