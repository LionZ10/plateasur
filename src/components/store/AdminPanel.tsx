import React, { useState, useEffect } from 'react';
import { useStore, Product } from '@/lib/store';
import { supabase } from '@/lib/supabase';
import { Upload, Trash2, Edit2, Loader2, X, Plus } from 'lucide-react';
import { toast } from 'sonner';

const CATEGORIES = [
  'G5',
  'Liga Argentina',
  'Ascenso Argentino',
  'Internacional',
  'Retro / Clásicas',
  'Niños',
  'Shorts',
  'Selecciones',
];

const TAGS = ['BAJO PEDIDO', 'MÁS VENDIDO', 'RETRO', 'ASCENSO'];
const TALLES_ADULTOS = ['S', 'M', 'L', 'XL', 'XXL'];
const TALLES_KIDS = ['8', '10', '12', '14', '16'];

export function AdminPanel() {
  const { products, addProduct, deleteProduct, fetchProducts } = useStore();

  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [price, setPrice] = useState('');
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [sizes, setSizes] = useState<string[]>(['S', 'M', 'L', 'XL', 'XXL']);

 // Galería de Imágenes (mezcla URLs ya subidas y archivos nuevos)
  type GalleryItem = { id: string; url: string; file?: File };
  const [gallery, setGallery] = useState<GalleryItem[]>([]);  

  const [uploading, setUploading] = useState(false);

 // En AdminPanel.tsx, actualizá el useEffect:
useEffect(() => {
  // Si cambia la categoría y no estamos editando la carga inicial
  if (category === 'Niños') {
    setSizes(['8', '10', '12', '14', '16']);
  } else {
    setSizes(['S', 'M', 'L', 'XL', 'XXL']);
  }
}, [category]);


  const currentAvailableSizes = category === 'Niños' ? TALLES_KIDS : TALLES_ADULTOS;

  const toggleTag = (tag: string) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const toggleSize = (size: string) => {
    setSizes((prev) =>
      prev.includes(size) ? prev.filter((s) => s !== size) : [...prev, size]
    );
  };

  const uploadFileToSupabase = async (file: File): Promise<string | null> => {
    const fileExt = file.name.split('.').pop();
    const fileName = `${Date.now()}_${Math.random().toString(36).substring(2)}.${fileExt}`;
    const filePath = `products/${fileName}`;

    const { error: uploadError } = await supabase.storage
      .from('product-images')
      .upload(filePath, file);

    if (uploadError) {
      toast.error(`Error en imagen: ${uploadError.message}`);
      return null;
    }

    const { data } = supabase.storage
      .from('product-images')
      .getPublicUrl(filePath);

    return data.publicUrl;
  };

  const handleEditInit = (product: Product) => {
  setEditingId(product.id);
  setTitle(product.title);
  setPrice(product.price.toString());
  setCategory(product.category || CATEGORIES[0]);
  setSizes(product.sizes || []);
  setSelectedTags(product.tags || []);

  const existingUrls =
    product.images && product.images.length > 0
      ? product.images
      : [product.image, product.secondary_image].filter(Boolean) as string[];

  setGallery(
    existingUrls.map((url, idx) => ({
      id: `existing-${idx}-${Date.now()}`,
      url,
    }))
  );
};

const resetForm = () => {
    setEditingId(null);
    setTitle('');
    setPrice('');
    setCategory(CATEGORIES[0]);
    setSelectedTags([]);
    setSizes(['S', 'M', 'L', 'XL', 'XXL']);
    setGallery([]);
  };

  const handleFilesSelected = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;

    const remaining = 8 - gallery.length;
    if (remaining <= 0) {
      toast.error('Máximo 8 fotos por prenda');
      return;
    }

    const newItems: GalleryItem[] = files.slice(0, remaining).map((file) => ({
      id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
      url: URL.createObjectURL(file),
      file,
    }));

    setGallery((prev) => [...prev, ...newItems]);
    e.target.value = '';
  };

  const removeGalleryItem = (id: string) => {
    setGallery((prev) => prev.filter((item) => item.id !== id));
  };

  const makeMainImage = (index: number) => {
    if (index === 0) return;
    setGallery((prev) => {
      const copy = [...prev];
      const [selected] = copy.splice(index, 1);
      copy.unshift(selected);
      return copy;
    });
  };
  const fileToDataUrl = (file: File): Promise<string> =>
  new Promise((resolve, reject) => {
    const img = new Image();
    const objectUrl = URL.createObjectURL(file);
    img.onload = () => {
      const maxDim = 600;
      const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      const ctx = canvas.getContext('2d');
      ctx?.drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(objectUrl);
      resolve(canvas.toDataURL('image/jpeg', 0.75));
    };
    img.onerror = reject;
    img.src = objectUrl;
  });

  const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();

  if (!title || !price) {
    toast.error('Completá título y precio');
    return;
  }

  if (gallery.length === 0) {
    toast.error('Cargá al menos 1 foto de la prenda');
    return;
  }

  setUploading(true);

  try {
   const isLocalDev = import.meta.env.DEV;
    const uploadedUrls: string[] = [];

    for (const item of gallery) {
      if (item.file) {
        const url = isLocalDev
          ? await fileToDataUrl(item.file)
          : await uploadFileToSupabase(item.file);
        if (url) uploadedUrls.push(url);
      } else {
        uploadedUrls.push(item.url);
      }
    }

    if (uploadedUrls.length === 0) {
      toast.error('No se pudieron procesar las imágenes');
      return;
    }

    const payload = {
      title,
      price: Number(price),
      category,
      sizes,
      tags: selectedTags,
      image: uploadedUrls[0],
      secondary_image: uploadedUrls[1] || '',
      images: uploadedUrls,
    };

    if (editingId) {
      if (isLocalDev) {
        const localItems: Product[] = JSON.parse(
          localStorage.getItem('plateasur_local_products') || '[]'
        );
        const updated = localItems.map((p) =>
          p.id === editingId ? { ...p, ...payload } : p
        );
        localStorage.setItem('plateasur_local_products', JSON.stringify(updated));
        toast.success('Producto actualizado (Modo Local)');
        await fetchProducts();
        resetForm();
        return;
      }

      const { error } = await supabase
        .from('products')
        .update(payload)
        .eq('id', editingId);

      if (error) {
        toast.error(`Error: ${error.message}`);
      } else {
        toast.success('Producto actualizado');
        await fetchProducts();
        resetForm();
      }
    } else {
      const success = await addProduct(payload);
      if (success) {
        toast.success(
          isLocalDev ? 'Guardado en Modo Local' : 'Producto guardado en Supabase'
        );
        await fetchProducts();
        resetForm();
      }
    }
  } catch (err: any) {
    toast.error('Error al guardar el producto');
  } finally {
    setUploading(false);
  }
};

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-foreground items-start">
      {/* Columna Izquierda: Formulario */}
      <div className="bg-card border border-border p-4 rounded-xl space-y-4">
        <div className="flex justify-between items-center border-b border-border/50 pb-2">
          <h3 className="font-bold text-sm">
            {editingId ? 'Editar producto' : 'Nuevo producto'}
          </h3>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="text-xs text-muted-foreground hover:text-foreground flex items-center gap-1"
            >
              <X className="h-3 w-3" /> Cancelar
            </button>
          )}
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          <input
            type="text"
            placeholder="Título"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full bg-secondary/80 border border-border rounded-lg px-3 py-2 text-xs outline-none focus:border-primary"
          />

          {/* Selección de Categoría */}
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full bg-secondary/80 border border-border rounded-lg px-3 py-2 text-xs outline-none focus:border-primary font-semibold"
          >
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>

          <input
            type="number"
            placeholder="Precio (ARS)"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            className="w-full bg-secondary/80 border border-border rounded-lg px-3 py-2 text-xs outline-none focus:border-primary"
          />

          <div className="space-y-2">
  <div className="flex items-center justify-between">
    <label className="text-xs font-semibold">
      Fotos de la prenda ({gallery.length}/8)
    </label>
    {gallery.length > 1 && (
      <span className="text-[10px] text-muted-foreground">
        Tocá una foto para ponerla como portada
      </span>
    )}
  </div>

  <label className="flex flex-col items-center justify-center gap-1 border border-dashed border-border hover:border-primary/60 rounded-xl p-4 cursor-pointer bg-secondary/20 transition-colors">
    <span className="text-xs font-semibold text-primary">
      + Seleccionar fotos (podés elegir varias juntas)
    </span>
    <span className="text-[10px] text-muted-foreground">
      La primera será la portada en el catálogo
    </span>
    <input
      type="file"
      accept="image/*"
      multiple
      onChange={handleFilesSelected}
      className="hidden"
    />
  </label>

  {gallery.length > 0 && (
    <div className="grid grid-cols-4 gap-2 pt-1">
      {gallery.map((item, idx) => (
        <div
          key={item.id}
          onClick={() => makeMainImage(idx)}
          className={`relative aspect-square rounded-lg overflow-hidden border cursor-pointer group ${
            idx === 0 ? 'border-emerald-500 ring-1 ring-emerald-500' : 'border-border'
          }`}
        >
          <img
            src={item.url}
            alt={`Vista ${idx + 1}`}
            className="w-full h-full object-cover"
          />
          {idx === 0 && (
            <span className="absolute bottom-1 left-1 bg-emerald-500 text-zinc-950 text-[9px] font-black px-1.5 py-0.2 rounded">
              PORTADA
            </span>
          )}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              removeGalleryItem(item.id);
            }}
            className="absolute top-1 right-1 bg-black/80 text-white hover:bg-red-500 rounded-full p-0.5 transition-colors"
            title="Quitar foto"
          >
            <X className="h-3 w-3" />
          </button>
        </div>
      ))}
    </div>
  )}
</div>

          {/* Badges / Etiquetas */}
          <div className="flex gap-1.5 flex-wrap pt-1">
            {TAGS.map((tag) => (
              <button
                type="button"
                key={tag}
                onClick={() => toggleTag(tag)}
                className={`px-2 py-1 text-[10px] font-extrabold rounded-md border uppercase transition-colors ${
                  selectedTags.includes(tag)
                    ? 'bg-primary/20 text-primary border-primary'
                    : 'bg-secondary/60 text-muted-foreground border-border'
                }`}
              >
                {tag}
              </button>
            ))}
          </div>

          {/* Talles */}
          <div className="flex gap-1 flex-wrap pt-1">
            {currentAvailableSizes.map((size) => (
              <button
                key={size}
                type="button"
                onClick={() => toggleSize(size)}
                className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition-all ${
                  sizes.includes(size)
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-secondary/40 text-muted-foreground hover:text-foreground'
                }`}
              >
                {size}
                </button>
            ))}
          </div>

          <button
            type="submit"
            disabled={uploading}
            className="w-full bg-primary text-primary-foreground py-2.5 rounded-lg font-bold text-xs flex items-center justify-center gap-1.5 hover:opacity-90 transition-opacity disabled:opacity-50 mt-2"
          >
            {uploading ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" /> Guardando...
              </>
            ) : editingId ? (
              'Guardar Cambios'
            ) : (
              <>
                <Plus className="h-4 w-4" /> Agregar producto
              </>
            )}
          </button>
        </form>
      </div>

      {/* Columna Derecha: Lista de Productos */}
      <div className="bg-card border border-border p-4 rounded-xl space-y-3">
        <h3 className="font-bold text-sm border-b border-border/50 pb-2">
          Productos ({products.length})
        </h3>

        <div className="space-y-2 max-h-[380px] overflow-y-auto pr-1">
          {products.map((p) => (
            <div
              key={p.id}
              className="flex items-center justify-between bg-secondary/30 border border-border p-2 rounded-lg hover:border-border/80 transition-colors"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <img
                  src={p.image}
                  alt={p.title}
                  className="w-9 h-9 rounded object-cover border border-border/50 flex-shrink-0"
                />
                <div className="min-w-0">
                  <p className="font-bold text-xs truncate">{p.title}</p>
                  <p className="text-[10px] text-muted-foreground truncate">
                    {p.category} · ${p.price.toLocaleString('es-AR')}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1 flex-shrink-0">
                <button
                  type="button"
                  onClick={() => handleEditInit(p)}
                  className="p-1 hover:bg-secondary rounded text-muted-foreground hover:text-foreground transition-colors"
                  title="Editar"
                >
                  <Edit2 className="h-3.5 w-3.5" />
                </button>

                <button
                  type="button"
                  onClick={async () => {
                    if (confirm(`¿Borrar ${p.title}?`)) {
                      await deleteProduct(p.id);
                      toast.success('Eliminado');
                    }
                  }}
                  className="p-1 hover:bg-secondary rounded text-muted-foreground hover:text-red-500 transition-colors"
                  title="Borrar"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default AdminPanel;