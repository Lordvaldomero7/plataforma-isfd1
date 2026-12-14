"use client";

export function BotonEliminar({
  id,
  mensaje,
  action,
  disabled = false,
  tituloDisabled,
}: {
  id: string;
  mensaje: string;
  action: (formData: FormData) => Promise<void>;
  disabled?: boolean;
  tituloDisabled?: string;
}) {
  return (
    <form
      action={action}
      onSubmit={(e) => {
        if (!confirm(mensaje)) e.preventDefault();
      }}
      className="inline"
    >
      <input type="hidden" name="id" value={id} />
      <button
        type="submit"
        disabled={disabled}
        title={disabled ? tituloDisabled : "Eliminar"}
        className="bg-red-600 hover:bg-red-700 disabled:bg-slate-300 disabled:cursor-not-allowed text-white text-xs px-3 py-1.5 rounded-lg"
      >
        Eliminar
      </button>
    </form>
  );
}
