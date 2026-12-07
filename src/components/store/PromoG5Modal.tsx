import React, { useEffect, useState } from "react";
import { X, Flame, ArrowRight } from "lucide-react";
import { useStore } from "@/lib/store";

export function PromoG5Modal() {
  const [isOpen, setIsOpen] = useState(false);
  const { setCategory } = useStore();

  useEffect(() => {
    const alreadySeen = sessionStorage.getItem("plateasur_promo_g5_seen");
    if (!alreadySeen) {
      const timer = setTimeout(() => setIsOpen(true), 450);
      return () => clearTimeout(timer);
    }
  }, []);

  const handleClose = () => {
    sessionStorage.setItem("plateasur_promo_g5_seen", "true");
    setIsOpen(false);
  };

  const handleGoToG5 = () => {
    setCategory("G5");
    handleClose();
    const el = document.getElementById("catalogo");
    if (el) el.scrollIntoView({ behavior: "smooth" });
  };

  if (!isOpen) return null;

  return (
    <div
      onClick={handleClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-in fade-in duration-200"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-md overflow-hidden rounded-2xl border border-emerald-500/40 bg-zinc-950 p-5 sm:p-7 shadow-[0_0_50px_rgba(16,185,129,0.22)] text-center"
      >
        {/* Fila superior dedicada para el botón cerrar */}
        <div className="flex justify-end mb-2">
          <button
            onClick={handleClose}
            aria-label="Cerrar anuncio"
            className="rounded-full border border-white/15 bg-white/5 p-1.5 text-zinc-400 hover:border-emerald-400/50 hover:text-white transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Badge superior */}
        <div className="mx-auto mb-3 inline-flex items-center gap-1.5 rounded-full border border-amber-400/40 bg-amber-400/10 px-3 py-1 text-[11px] font-black uppercase tracking-wider text-amber-300">
          <Flame className="h-3.5 w-3.5 text-amber-400" />
          Promo Exclusiva Calidad G5
        </div>

        {/* Título principal */}
        <h3 className="font-display text-2xl sm:text-3xl font-black uppercase tracking-tight text-white">
          Llevando 2 camisetas G5
        </h3>

        {/* Bloque de precios */}
        <div className="my-4 rounded-xl border border-emerald-500/30 bg-emerald-950/40 p-4">
          <div className="flex items-baseline justify-center gap-2">
            <span className="text-sm font-bold text-zinc-400 line-through">
              $90.000
            </span>
            <span className="text-3xl sm:text-4xl font-black text-emerald-400 tracking-tight">
              $80.000
            </span>
          </div>
          <p className="mt-1 text-xs font-semibold text-emerald-200/90">
            1 unidad $45.000 • Podés combinar modelos y talles
          </p>
        </div>

        <p className="text-xs text-zinc-400 leading-relaxed mb-5">
          El descuento se aplica automáticamente en tu carrito al sumar dos o más camisetas de la línea G5.
        </p>

        {/* Acciones */}
        <div className="flex flex-col gap-2">
          <button
            onClick={handleGoToG5}
            className="w-full rounded-xl bg-emerald-500 py-3 px-4 text-xs font-black uppercase tracking-wider text-zinc-950 hover:bg-emerald-400 transition-colors flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(16,185,129,0.4)]"
          >
            Ver Camisetas G5 <ArrowRight className="h-4 w-4" />
          </button>
          <button
            onClick={handleClose}
            className="w-full py-2 text-[11px] font-semibold text-zinc-500 hover:text-zinc-300 transition-colors"
          >
            Seguir viendo todo el catálogo
          </button>
        </div>
      </div>
    </div>
  );
}