import React, { useEffect, useMemo, useState, useRef } from "react";
import { useStore, Product } from "@/lib/store";
import { ShoppingCart, Shirt, X, ChevronLeft, ChevronRight } from "lucide-react";
import { toast } from "sonner";

const CATEGORIES = [
  "Todas",
  "G5",
  "Liga Argentina",
  "Ascenso Argentino",
  "Internacional",
  "Retro / Clásicas",
  "Niños",
  "Shorts",
  "Selecciones",
];

export function Catalog() {
  const { products, isLoading, fetchProducts, search, category, setCategory, addToCart } = useStore();
  const [selectedSizes, setSelectedSizes] = useState<{ [key: string]: string }>({});
  const [sortBy, setSortBy] = useState("recomendados");

 const [selectedProductZoom, setSelectedProductZoom] = useState<any | null>(null);
 const [currentZoomIndex, setCurrentZoomIndex] = useState<number>(0);
 const [isZoomed, setIsZoomed] = useState(false);
 const [zoomOrigin, setZoomOrigin] = useState("50% 50%"); 
 const touchDragRef = useRef<{
  startX: number;
  startY: number;
  originX: number;
  originY: number;
} | null>(null);

  // Helper para obtener siempre el array completo de fotos del producto
  const getProductImages = (product: Product): string[] => {
    if (product.images && product.images.length > 0) return product.images;
    return [product.image, product.secondary_image].filter(Boolean) as string[];
  };
  useEffect(() => {
  fetchProducts();
}, [fetchProducts]);

 useEffect(() => {
  setIsZoomed(false);
  if (!selectedProductZoom) return;

  // Bloquea el scroll del catálogo de fondo mientras el visor está abierto
  const originalOverflow = document.body.style.overflow;
  document.body.style.overflow = "hidden";

  const images = getProductImages(selectedProductZoom);

  const handleKeyDown = (e: KeyboardEvent) => {
    if (e.key === "Escape") {
      setSelectedProductZoom(null);
    } else if (e.key === "ArrowRight" && images.length > 1) {
      setCurrentZoomIndex((prev) => (prev + 1) % images.length);
    } else if (e.key === "ArrowLeft" && images.length > 1) {
      setCurrentZoomIndex((prev) => (prev - 1 + images.length) % images.length);
    }
  };

  window.addEventListener("keydown", handleKeyDown);
  return () => {
    document.body.style.overflow = originalOverflow;
    window.removeEventListener("keydown", handleKeyDown);
  };
}, [selectedProductZoom]);

  const filteredProducts = useMemo(() => {
    let list = products.filter((p) => {
      const matchesSearch = p.title.toLowerCase().includes(search.toLowerCase());
      const matchesCategory = category === "Todas" || p.category === category;
      return matchesSearch && matchesCategory;
    });

    if (sortBy === "nombre-asc") {
      list = [...list].sort((a, b) => a.title.localeCompare(b.title));
    } else if (sortBy === "precio-asc") {
      list = [...list].sort((a, b) => a.price - b.price);
    } else if (sortBy === "precio-desc") {
      list = [...list].sort((a, b) => b.price - a.price);
    }

    return list;
  }, [products, search, category, sortBy]);

  const handleSizeSelect = (productId: string, size: string) => {
    setSelectedSizes((prev) => ({ ...prev, [productId]: size }));
  };

  const handleAddToCart = (product: any) => {
    const size = selectedSizes[product.id];
    if (!size) {
      toast.error("Por favor, seleccioná un talle primero.");
      return;
    }
    addToCart(product, size);
    toast.success(`${product.title} agregada al carrito (Talle ${size})`);
  };

  return (
    <section className="max-w-7xl mx-auto px-4 py-8 space-y-6">
      {/* Encabezado del Catálogo y Ordenar por */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-border/40 pb-4">
        <div>
          <span className="text-[10px] font-black tracking-[0.25em] text-primary uppercase block">
            Catálogo
          </span>
          <h2 className="font-display text-3xl sm:text-4xl md:text-5xl tracking-tight uppercase font-black">
            Elegí Tu Camiseta
          </h2>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs text-muted-foreground font-semibold">Ordenar por:</span>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="bg-secondary/80 border border-border text-xs rounded-xl px-3 py-2 outline-none focus:border-primary font-bold cursor-pointer"
          >
            <option value="recomendados">Recomendados</option>
            <option value="nombre-asc">Nombre (A - Z)</option>
            <option value="precio-asc">Menor precio</option>
            <option value="precio-desc">Mayor precio</option>
          </select>
        </div>
      </div>

      {/* Píldoras de Categorías */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
        {CATEGORIES.map((cat) => {
          const isG5 = cat === "G5";
          const isActive = category === cat;

          if (isG5) {
    return (
      <button
        key={cat}
        onClick={() => setCategory(cat)}
        className={`relative flex items-center gap-2 px-4 py-1.5 sm:px-4.5 sm:py-2 rounded-full text-xs font-black uppercase tracking-wider whitespace-nowrap transition-all duration-200 border ${
          isActive
            ? "bg-emerald-500 text-zinc-950 border-emerald-300 shadow-[0_0_22px_rgba(16,185,129,0.65)] scale-105"
            : "bg-emerald-950/90 text-white border-emerald-400/70 shadow-[0_0_15px_rgba(16,185,129,0.3)] hover:border-emerald-300 hover:shadow-[0_0_20px_rgba(16,185,129,0.5)]"
        }`}
      >
        <span>G5</span>
        <span className="text-[9px] px-1.5 py-0.5 rounded-full font-black tracking-wider bg-amber-400 text-zinc-950 shadow-[0_0_10px_rgba(251,191,36,0.75)]">
          NUEVO
        </span>
      </button>
    );
  }


          return (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={`px-3.5 py-1.5 sm:px-4 sm:py-2 rounded-full text-xs font-bold whitespace-nowrap transition-all duration-200 border ${
                isActive
                  ? "bg-primary text-primary-foreground border-primary shadow-glow"
                  : "bg-secondary/60 text-muted-foreground border-border hover:border-primary/40 hover:text-foreground"
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>
      {category === "G5" && (
          <div className="mb-6 flex flex-col sm:flex-row items-center sm:items-start gap-4 rounded-2xl border border-emerald-400/40 bg-gradient-to-r from-emerald-950/90 via-zinc-900/95 to-emerald-950/80 p-4 sm:p-5 shadow-[0_0_25px_rgba(16,185,129,0.15)]">
            {/* Columna izquierda de badges apilados y centrados */}
            <div className="flex flex-wrap sm:flex-col items-center justify-center gap-2 shrink-0">
              <span className="inline-flex items-center justify-center rounded-xl border border-amber-400/40 bg-amber-400/10 px-3 py-1.5 text-[11px] font-black uppercase tracking-wider text-amber-300 whitespace-nowrap">
                ★ Calidad Superior
              </span>
              <span className="inline-flex items-center justify-center rounded-xl border border-emerald-400/40 bg-emerald-500/15 px-3 py-1.5 text-[11px] font-black uppercase tracking-wider text-emerald-300 whitespace-nowrap">
                🔥 1 x $45.000 • 2 x $80.000
              </span>
            </div>

            {/* Texto explicativo */}
            <div className="text-center sm:text-left">
              <h4 className="text-sm font-black text-white mb-1">
                ¿Qué es la línea G5? La máxima calidad disponible
              </h4>
              <p className="text-xs text-zinc-300 leading-relaxed">
                Confección premium con telas respirables de alta calidad, escudos bordados o termosellados de precisión, etiquetas oficiales y terminaciones idénticas a las de juego. Ideal si buscás el mejor calce, textura y durabilidad.
              </p>
            </div>
          </div>
        )}


      {/* Grid de Productos */}
      {isLoading ? (
        <div className="text-center py-20 text-muted-foreground font-semibold">
          Cargando camisetas...
        </div>
      ) : filteredProducts.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 px-4 bg-card/40 border border-border/50 rounded-2xl text-center my-4 space-y-3">
          <div className="p-3 bg-secondary/80 rounded-full text-primary">
            <Shirt className="h-8 w-8" />
          </div>
          <h3 className="font-bold text-base">Próximamente más modelos</h3>
          <p className="text-xs text-muted-foreground max-w-sm">
            No hay productos cargados en <span className="text-primary font-bold">{category}</span> en este momento. Consultanos por WhatsApp si buscás un modelo específico.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-6 pt-2">
          {filteredProducts.map((product) => {
            const currentSize = selectedSizes[product.id] || "";

            return (
              <div
                key={product.id}
                className="group bg-card border border-border rounded-xl sm:rounded-2xl overflow-hidden flex flex-col justify-between shadow-sm hover:border-primary/50 transition-colors duration-300 relative"
              >
                <div>
                  
                 {/* Contenedor de Imagen */}
                    <div
                      className="relative aspect-square overflow-hidden bg-secondary/40 cursor-pointer group"
                      onClick={() => {
                        setSelectedProductZoom(product);
                        setCurrentZoomIndex(0);
                        
                      }}
                    >
                    {/* Badges / Tags */}
                    <div className="absolute top-2 left-2 sm:top-3 sm:left-3 z-10 flex flex-wrap gap-1">
                      {product.category === "G5" && (
                        <span className="text-[8px] sm:text-[9px] font-black px-1.5 py-0.5 rounded uppercase tracking-wider backdrop-blur-md border bg-emerald-500 text-zinc-950 border-emerald-300 shadow-[0_0_12px_rgba(16,185,129,0.5)]">
                          CALIDAD G5
                        </span>
                      )}
                      {product.tags &&
                        product.tags.map((tag: string) => (
                          <span
                            key={tag}
                            className={`text-[8px] sm:text-[9px] font-black px-1.5 py-0.5 rounded uppercase tracking-wider backdrop-blur-md border ${
                              tag === "BAJO PEDIDO"
                                ? "bg-emerald-950/80 text-emerald-400 border-emerald-500/30"
                                : tag === "MÁS VENDIDO"
                                ? "bg-amber-950/80 text-amber-400 border-amber-500/30"
                                : "bg-primary/80 text-primary-foreground border-primary/30"
                            }`}
                          >
                            {tag}
                          </span>
                        ))}
                    </div>

                    {/* Foto Frente */}
                    <img
                      src={product.image}
                      alt={product.title}
                      className={`w-full h-full object-cover transition-opacity duration-500 ease-in-out ${
                        product.secondary_image
                          ? "group-hover:opacity-0 [.mobile-active_&]:opacity-0"
                          : "group-hover:scale-105"
                      }`}
                    />

                    {/* Foto Espalda */}
                    {product.secondary_image && (
                      <img
                        src={product.secondary_image}
                        alt={`${product.title} vista trasera`}
                        className="absolute inset-0 w-full h-full object-cover opacity-0 group-hover:opacity-100 [.mobile-active_&]:opacity-100 transition-opacity duration-500 ease-in-out"
                      />
                    )}
                  </div>

                  {/* Información del Producto */}
                  <div className="p-2.5 sm:p-4 space-y-1.5 sm:space-y-2">
                    <span className="text-[9px] sm:text-[11px] text-primary font-black uppercase tracking-wider">
                      {product.category}
                    </span>
                    <h3 className="font-bold text-xs sm:text-base leading-tight truncate">
                      {product.title}
                    </h3>
                   <div className="flex flex-wrap items-center gap-1.5">
                    <p className="text-base sm:text-xl font-extrabold text-foreground">
                      ${product.price.toLocaleString("es-AR")}
                    </p>
                    {product.category === "G5" && (
                      <span className="text-[10px] sm:text-[11px] font-black px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/40">
                        2 x $80.000
                      </span>
                    )}
                  </div>

                    {/* Seleccionar Talle */}
                    <div className="pt-1 sm:pt-2">
                      <p className="text-[10px] sm:text-[11px] text-muted-foreground mb-1 font-semibold">
                        Talles:
                      </p>
                      <div className="flex gap-1 flex-wrap">
                        {(() => {
                          const TALLES_KIDS = ["8", "10", "12", "14", "16"];
                          const TALLES_ADULTOS = ["S", "M", "L", "XL", "XXL"];

                          const isKids = product.category?.toLowerCase() === "niños";
                          const validSizes = isKids ? TALLES_KIDS : TALLES_ADULTOS;

                          const rawSizes = (product.sizes || []).filter((sz: string) =>
                            validSizes.includes(sz)
                          );

                          const sortedSizes = rawSizes.sort(
                            (a: string, b: string) =>
                              validSizes.indexOf(a) - validSizes.indexOf(b)
                          );

                          return sortedSizes.map((sz: string) => (
                            <button
                              key={sz}
                              type="button"
                              onClick={() => handleSizeSelect(product.id, sz)}
                              className={`px-2 py-0.5 sm:px-2.5 sm:py-1 text-[10px] sm:text-xs font-bold rounded-md sm:rounded-lg border transition-all ${
                                currentSize === sz
                                  ? "bg-primary text-primary-foreground border-primary shadow-sm"
                                  : "bg-secondary/80 text-foreground border-border hover:border-primary/50"
                              }`}
                            >
                              {sz}
                            </button>
                          ));
                        })()}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Botón Agregar al Carrito */}
                <div className="p-2.5 sm:p-4 pt-0">
                  <button
                    onClick={() => handleAddToCart(product)}
                    className="w-full bg-primary text-primary-foreground py-2 sm:py-2.5 rounded-lg sm:rounded-xl font-extrabold text-[10px] sm:text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 hover:opacity-90 transition-opacity"
                  >
                    <ShoppingCart className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">Agregar al Carrito</span>
                    <span className="sm:hidden">Agregar</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
     {/* Modal Lightbox con Loop Infinito, Flechas Fijas y Tap Mobile */}
{selectedProductZoom && (() => {
  const modalImages = getProductImages(selectedProductZoom);
  const totalImages = modalImages.length;
  const safeIndex = currentZoomIndex < totalImages ? currentZoomIndex : 0;

  const goPrev = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    setCurrentZoomIndex((prev) => (prev - 1 + totalImages) % totalImages);
  };

  const goNext = (e?: React.MouseEvent) => {
    e?.stopPropagation();
    setCurrentZoomIndex((prev) => (prev + 1) % totalImages);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-md p-3 sm:p-6 animate-in fade-in duration-200"
      onClick={() => setSelectedProductZoom(null)}
    >
      <div
        className="relative max-w-2xl w-full bg-[#090d0b] border border-emerald-500/30 rounded-3xl p-4 sm:p-6 shadow-[0_0_60px_rgba(16,185,129,0.2)] flex flex-col gap-4"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Encabezado Modal */}
        <div className="w-full flex items-center justify-between border-b border-white/10 pb-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <span
              className={`text-[10px] font-black px-2.5 py-0.5 rounded-full uppercase tracking-widest flex-shrink-0 border ${
                selectedProductZoom.category === "G5"
                  ? "bg-emerald-500 text-zinc-950 border-emerald-300 shadow-[0_0_12px_rgba(16,185,129,0.45)]"
                  : "bg-emerald-500/15 text-emerald-400 border-emerald-500/40"
              }`}
            >
              {selectedProductZoom.category === "G5" ? "CALIDAD G5" : selectedProductZoom.category}
            </span>
            <h3 className="text-sm sm:text-lg font-extrabold text-white truncate">
              {selectedProductZoom.title}
            </h3>
          </div>

          <div className="flex items-center gap-2 flex-shrink-0">
            {totalImages > 1 && (
              <span className="text-[11px] font-bold text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-full border border-emerald-500/30">
                {safeIndex + 1} / {totalImages}
              </span>
            )}
            <button
              type="button"
              onClick={() => setSelectedProductZoom(null)}
              className="p-2 rounded-full bg-white/5 hover:bg-red-500/20 hover:text-red-400 text-zinc-400 border border-white/10 transition-all"
              aria-label="Cerrar visor"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Visor Principal con Flechas Fijas en Loop Infinito */}
        <div
  className={`relative w-full aspect-square max-h-[54vh] rounded-2xl overflow-hidden bg-gradient-to-b from-zinc-900/90 to-black flex items-center justify-center border border-white/10 select-none touch-none ${
    isZoomed ? "cursor-zoom-out" : "cursor-zoom-in"
  }`}
  onClick={() => {
    setZoomOrigin("50% 50%");
    setIsZoomed((prev) => !prev);
  }}
  onMouseMove={(e) => {
    if (!isZoomed) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.min(100, Math.max(0, ((e.clientX - rect.left) / rect.width) * 100));
    const y = Math.min(100, Math.max(0, ((e.clientY - rect.top) / rect.height) * 100));
    setZoomOrigin(`${x}% ${y}%`);
  }}
  onTouchStart={(e) => {
    if (!isZoomed || e.touches.length !== 1) return;
    const touch = e.touches[0]!;
    const [ox = 50, oy = 50] = zoomOrigin
      .split(" ")
      .map((v) => parseFloat(v));
    touchDragRef.current = {
      startX: touch.clientX,
      startY: touch.clientY,
      originX: ox,
      originY: oy,
    };
  }}
  onTouchMove={(e) => {
    if (!isZoomed || e.touches.length !== 1 || !touchDragRef.current) return;
    const touch = e.touches[0]!;
    const rect = e.currentTarget.getBoundingClientRect();

    // Desplazamiento invertido (natural drag de galería móvil)
    const deltaX = ((touch.clientX - touchDragRef.current.startX) / rect.width) * 100;
    const deltaY = ((touch.clientY - touchDragRef.current.startY) / rect.height) * 100;

    const x = Math.min(100, Math.max(0, touchDragRef.current.originX - deltaX));
    const y = Math.min(100, Math.max(0, touchDragRef.current.originY - deltaY));
    setZoomOrigin(`${x}% ${y}%`);
  }}
  onMouseLeave={() => setIsZoomed(false)}
>
  <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(16,185,129,0.12),transparent_70%)]" />

  <img
    src={modalImages[safeIndex]}
    alt={`${selectedProductZoom.title} - foto ${safeIndex + 1}`}
    draggable={false}
    style={{ transformOrigin: zoomOrigin }}
    className={`relative z-10 w-full h-full object-contain p-3 sm:p-5 transition-transform duration-150 ease-out ${
      isZoomed ? "scale-[2.8]" : "scale-100"
    }`}
  />

  {/* Indicador discreto de lupa */}
  <span className="pointer-events-none absolute top-3 right-3 z-20 rounded-full bg-black/75 border border-white/10 px-2.5 py-1 text-[10px] font-semibold text-zinc-300 backdrop-blur-md">
    {isZoomed ? "Arrastrá para explorar · Tocá para salir" : "Tocá para hacer zoom"}
  </span>

  {/* Flecha Izquierda Fija (Loop Infinito) */}
  {totalImages > 1 && (
    <button
      type="button"
      onClick={(e) => {
        setIsZoomed(false);
        goPrev(e);
      }}
      aria-label="Foto anterior"
      className="absolute left-2.5 sm:left-3.5 top-1/2 -translate-y-1/2 z-20 h-9 w-9 sm:h-11 sm:w-11 rounded-full bg-black/75 hover:bg-emerald-500 text-white hover:text-zinc-950 border border-white/15 hover:border-emerald-300 backdrop-blur-md flex items-center justify-center shadow-lg transition-all active:scale-95"
    >
      <ChevronLeft className="h-5 w-5 sm:h-6 sm:w-6" />
    </button>
  )}

  {/* Flecha Derecha Fija (Loop Infinito) */}
  {totalImages > 1 && (
    <button
      type="button"
      onClick={(e) => {
        setIsZoomed(false);
        goNext(e);
      }}
      aria-label="Foto siguiente"
      className="absolute right-2.5 sm:right-3.5 top-1/2 -translate-y-1/2 z-20 h-9 w-9 sm:h-11 sm:w-11 rounded-full bg-black/75 hover:bg-emerald-500 text-white hover:text-zinc-950 border border-white/15 hover:border-emerald-300 backdrop-blur-md flex items-center justify-center shadow-lg transition-all active:scale-95"
    >
      <ChevronRight className="h-5 w-5 sm:h-6 sm:w-6" />
    </button>
  )}

  {/* Dots indicadores */}
  {totalImages > 1 && (
    <div
      onClick={(e) => e.stopPropagation()}
      className="absolute bottom-2.5 left-1/2 -translate-x-1/2 z-20 flex items-center gap-1.5 bg-black/70 backdrop-blur-md px-2.5 py-1 rounded-full border border-white/10"
    >
      {modalImages.map((_, idx) => (
        <button
          key={idx}
          type="button"
          onClick={() => {
            setIsZoomed(false);
            setCurrentZoomIndex(idx);
          }}
          className={`h-1.5 rounded-full transition-all ${
            idx === safeIndex
              ? "w-4 bg-emerald-400"
              : "w-1.5 bg-white/30 hover:bg-white/60"
          }`}
          aria-label={`Ir a foto ${idx + 1}`}
        />
      ))}
    </div>
  )}
</div>

        {/* Tira de Miniaturas */}
        {totalImages > 1 && (
          <div className="w-full flex items-center justify-center gap-2 overflow-x-auto py-1 px-1">
            {modalImages.map((imgUrl, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setCurrentZoomIndex(idx)}
                className={`relative h-14 w-14 sm:h-16 sm:w-16 rounded-xl overflow-hidden border-2 flex-shrink-0 transition-all ${
                  idx === safeIndex
                    ? "border-emerald-400 scale-105 shadow-[0_0_15px_rgba(16,185,129,0.45)] opacity-100"
                    : "border-white/10 opacity-50 hover:opacity-90"
                }`}
              >
                <img
                  src={imgUrl}
                  alt={`Miniatura ${idx + 1}`}
                  className="w-full h-full object-cover"
                />
              </button>
            ))}
          </div>
        )}

        {/* Pie del Modal con Precio y Talles */}
        <div className="w-full flex items-center justify-between pt-2 border-t border-white/10 text-xs">
          <div className="flex items-center gap-2 text-zinc-400">
            <span>Talles:</span>
            <span className="font-bold text-white">
              {(selectedProductZoom.sizes || []).join(" · ") || "Consultar"}
            </span>
          </div>
         <div className="flex items-center gap-2">
            {selectedProductZoom.category === "G5" && (
              <span className="text-[11px] sm:text-xs font-black px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/40">
                PROMO 2 x $80.000
              </span>
            )}
            <span className="text-base sm:text-lg font-black text-emerald-400">
              ${Number(selectedProductZoom.price).toLocaleString("es-AR")}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
})()}
    </section>
  );
}

export default Catalog;