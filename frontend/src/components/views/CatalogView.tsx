import React, { useState } from 'react';
import { 
  Package, 
  Plus, 
  Search, 
  Filter, 
  AlertTriangle, 
  Edit3, 
  Trash2, 
  ArrowUpRight, 
  Barcode, 
  Tag, 
  DollarSign, 
  Layers, 
  CheckCircle, 
  X,
  Upload,
  Image as ImageIcon
} from 'lucide-react';
import { useStore } from '@/context/StoreContext';
import type { Producto, Categoria, UnidadMedida } from '@/types';
import { toast } from 'sonner';

export const CatalogView: React.FC = () => {
  const { 
    configuracion, 
    productos, 
    categorias, 
    agregarProducto, 
    editarProducto, 
    eliminarProducto, 
    agregarCategoria,
    editarCategoria,
    eliminarCategoria,
    registrarEntradaInventario,
    usuarioActual
  } = useStore();

  // Estados de Búsqueda y Filtros
  const [busqueda, setBusqueda] = useState('');
  const [categoriaFiltro, setCategoriaFiltro] = useState<string>('todos');
  const [verSoloAlertaStock, setVerSoloAlertaStock] = useState(false);

  // Modales
  const [modalProductoOpen, setModalProductoOpen] = useState(false);
  const [productoEditando, setProductoEditando] = useState<Producto | null>(null);

  const [modalCategoriaOpen, setModalCategoriaOpen] = useState(false);
  const [modalEntradaOpen, setModalEntradaOpen] = useState(false);
  const [productoEntrada, setProductoEntrada] = useState<Producto | null>(null);

  // Campos de formulario Producto
  const [sku, setSku] = useState('');
  const [codigoBarras, setCodigoBarras] = useState('');
  const [nombre, setNombre] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [categoriaId, setCategoriaId] = useState(categorias[0]?.id || '');
  const [costo, setCosto] = useState<number>(0);
  const [precio, setPrecio] = useState<number>(0);
  const [impuesto, setImpuesto] = useState<number>(configuracion.porcentaje_impuesto_defecto);
  const [stock, setStock] = useState<number>(0);
  const [stockMin, setStockMin] = useState<number>(5);
  const [unidad, setUnidad] = useState<UnidadMedida>('UND');
  const [imagenUrl, setImagenUrl] = useState('');

  // Campos formulario Categoría
  const [nomCat, setNomCat] = useState('');
  const [descCat, setDescCat] = useState('');
  const [catEditando, setCatEditando] = useState<Categoria | null>(null);

  // Campos formulario Entrada Inventario
  const [cantEntrada, setCantEntrada] = useState<number>(10);
  const [costoEntrada, setCostoEntrada] = useState<number>(0);
  const [motivoEntrada, setMotivoEntrada] = useState('');

  const abrirModalNuevoProd = () => {
    setProductoEditando(null);
    setSku(`SKU-${Date.now().toString().slice(-6)}`);
    setCodigoBarras(`770${Math.floor(100000000 + Math.random() * 900000000)}`);
    setNombre('');
    setDescripcion('');
    setCategoriaId(categorias[0]?.id || '');
    setCosto(10000);
    setPrecio(24900);
    setImpuesto(configuracion.porcentaje_impuesto_defecto);
    setStock(10);
    setStockMin(5);
    setUnidad('UND');
    setImagenUrl('');
    setModalProductoOpen(true);
  };

  const abrirModalEditarProd = (p: Producto) => {
    setProductoEditando(p);
    setSku(p.sku);
    setCodigoBarras(p.codigo_barras || '');
    setNombre(p.nombre);
    setDescripcion(p.descripcion || '');
    setCategoriaId(p.categoria_id);
    setCosto(p.precio_costo);
    setPrecio(p.precio_venta);
    setImpuesto(p.porcentaje_impuesto);
    setStock(p.stock_actual);
    setStockMin(p.stock_minimo);
    setUnidad(p.unidad_medida);
    setImagenUrl(p.imagen_url || '');
    setModalProductoOpen(true);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        toast.error('Por favor selecciona una imagen (PNG, JPG, etc.)');
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        if (reader.result) {
          setImagenUrl(reader.result as string);
          toast.success('Foto de producto cargada correctamente');
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleGuardarProducto = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nombre.trim() || !sku.trim()) {
      toast.error('El Nombre y SKU son obligatorios');
      return;
    }

    if (productoEditando) {
      editarProducto(productoEditando.id, {
        sku,
        codigo_barras: codigoBarras,
        nombre,
        descripcion,
        categoria_id: categoriaId,
        precio_costo: Number(costo),
        precio_venta: Number(precio),
        porcentaje_impuesto: Number(impuesto),
        stock_actual: Number(stock),
        stock_minimo: Number(stockMin),
        unidad_medida: unidad,
        imagen_url: imagenUrl
      });
      toast.success('Producto actualizado correctamente');
    } else {
      agregarProducto({
        sku,
        codigo_barras: codigoBarras,
        nombre,
        descripcion,
        categoria_id: categoriaId,
        precio_costo: Number(costo),
        precio_venta: Number(precio),
        porcentaje_impuesto: Number(impuesto),
        stock_actual: Number(stock),
        stock_minimo: Number(stockMin),
        unidad_medida: unidad,
        imagen_url: imagenUrl,
        activo: true
      });
      toast.success('¡Nuevo producto registrado en el catálogo e inventario!');
    }
    setModalProductoOpen(false);
  };

  const handleEliminar = (p: Producto) => {
    if (confirm(`¿Estás seguro de marcar "${p.nombre}" como discontinuado? (Eliminación lógica para proteger historial)`)) {
      eliminarProducto(p.id);
      toast.info('Producto desactivado del catálogo activo');
    }
  };

  const abrirModalEntrada = (p: Producto) => {
    setProductoEntrada(p);
    setCantEntrada(10);
    setCostoEntrada(p.precio_costo);
    setMotivoEntrada(`Compra de mercadería - Factura #`);
    setModalEntradaOpen(true);
  };

  const handleGuardarEntrada = (e: React.FormEvent) => {
    e.preventDefault();
    if (!productoEntrada || cantEntrada <= 0) return;
    registrarEntradaInventario(
      productoEntrada.id,
      Number(cantEntrada),
      Number(costoEntrada),
      motivoEntrada || 'Entrada directa de inventario'
    );
    toast.success(`Se ingresaron +${cantEntrada} unidades al stock de "${productoEntrada.nombre}"`);
    setModalEntradaOpen(false);
  };

  // Filtrado final de productos
  const productosFiltrados = productos.filter(p => {
    if (!p.activo) return false;
    if (categoriaFiltro !== 'todos' && p.categoria_id !== categoriaFiltro) return false;
    if (verSoloAlertaStock && p.stock_actual > p.stock_minimo) return false;
    if (busqueda.trim()) {
      const q = busqueda.toLowerCase();
      return (
        p.nombre.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        (p.codigo_barras && p.codigo_barras.toLowerCase().includes(q))
      );
    }
    return true;
  });

  const getNombreCat = (id: string) => categorias.find(c => c.id === id)?.nombre || 'General';

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Barra superior de acciones */}
      <div className="bg-card border border-border rounded-2xl p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold tracking-tight flex items-center gap-2.5">
            <Package className="w-6 h-6 text-primary" />
            <span>Catálogo de Productos y Control de Stock</span>
            <span className={`px-2 py-0.5 rounded-md text-[10px] uppercase font-black border ${
              usuarioActual.rol === 'bodeguero' 
                ? 'bg-amber-500/15 text-amber-600 border-amber-500/30' 
                : 'bg-purple-500/15 text-purple-600 border-purple-500/30'
            }`}>
              {usuarioActual.rol === 'bodeguero' ? 'Portal Bodega' : 'Modo Admin'}
            </span>
          </h2>
          <p className="text-sm text-muted-foreground mt-1">
            {usuarioActual.rol === 'bodeguero'
              ? 'Control físico de almacén, revisión de existencias y reabastecimiento en tiempo real.'
              : 'Gestiona ítems, códigos SKU, precios y existencias con alertas de reabastecimiento en tiempo real.'}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => {
              setCatEditando(null);
              setNomCat('');
              setDescCat('');
              setModalCategoriaOpen(true);
            }}
            className="px-4 py-2.5 rounded-xl border border-border bg-secondary/60 text-secondary-foreground text-xs font-bold hover:bg-secondary transition-colors flex items-center gap-2"
          >
            <Layers className="w-4 h-4 text-blue-500" />
            <span>Categorías ({categorias.filter(c => c.activo).length})</span>
          </button>

          <button
            onClick={abrirModalNuevoProd}
            className="px-5 py-2.5 rounded-xl bg-primary text-primary-foreground text-xs font-extrabold hover:opacity-90 shadow-lg shadow-primary/25 transition-all flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            <span>Nuevo Producto</span>
          </button>
        </div>
      </div>

      {/* Barra de Búsqueda, Filtros y Badges de Alerta */}
      <div className="bg-card border border-border rounded-2xl p-5 shadow-sm space-y-4">
        <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
          {/* Buscador de barra */}
          <div className="relative w-full md:w-96">
            <Search className="w-4 h-4 absolute left-3.5 top-3.5 text-muted-foreground" />
            <input
              type="text"
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              placeholder="Buscar por Nombre, SKU o Código de Barras..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-border bg-background text-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary/50"
            />
            {busqueda && (
              <button onClick={() => setBusqueda('')} className="absolute right-3 top-3.5 text-muted-foreground hover:text-foreground">
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Filtros rápidos */}
          <div className="flex items-center gap-3 w-full md:w-auto overflow-x-auto pb-1 md:pb-0">
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-muted-foreground" />
              <select
                value={categoriaFiltro}
                onChange={(e) => setCategoriaFiltro(e.target.value)}
                className="px-3.5 py-2 rounded-xl border border-border bg-background text-xs font-bold focus:outline-none focus:ring-2 focus:ring-primary/50 cursor-pointer"
              >
                <option value="todos">Todas las Categorías</option>
                {categorias.filter(c => c.activo).map(c => (
                  <option key={c.id} value={c.id}>{c.nombre}</option>
                ))}
              </select>
            </div>

            <button
              onClick={() => setVerSoloAlertaStock(!verSoloAlertaStock)}
              className={`
                px-3.5 py-2 rounded-xl border text-xs font-bold flex items-center gap-2 transition-all
                ${verSoloAlertaStock
                  ? 'bg-red-500/15 border-red-500/40 text-red-600 dark:text-red-400'
                  : 'border-border bg-background hover:bg-accent text-muted-foreground'
                }
              `}
            >
              <AlertTriangle className={`w-3.5 h-3.5 ${verSoloAlertaStock ? 'text-red-500' : ''}`} />
              <span>{verSoloAlertaStock ? 'Mostrando Stock Crítico' : 'Filtrar Stock Crítico'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Tabla de Productos Responsive */}
      <div className="bg-card border border-border rounded-2xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-border bg-muted/40 text-muted-foreground font-bold text-xs uppercase tracking-wider">
                <th className="py-4 px-5">Producto & SKU</th>
                <th className="py-4 px-4">Categoría</th>
                <th className="py-4 px-4 text-right">Costo ({configuracion.simbolo_moneda})</th>
                <th className="py-4 px-4 text-right">P. Venta ({configuracion.simbolo_moneda})</th>
                <th className="py-4 px-4 text-center">Margen</th>
                <th className="py-4 px-4 text-center">Stock Actual</th>
                <th className="py-4 px-5 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60 text-sm">
              {productosFiltrados.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-muted-foreground">
                    <Package className="w-12 h-12 mx-auto mb-3 opacity-30" />
                    <p className="font-bold">No se encontraron productos que coincidan con la búsqueda.</p>
                    <p className="text-xs mt-1">Verifica tus filtros o haz clic en "Nuevo Producto".</p>
                  </td>
                </tr>
              ) : (
                productosFiltrados.map((prod) => {
                  const esAlerta = prod.stock_actual <= prod.stock_minimo;
                  const margenNum = prod.precio_venta > 0 ? ((prod.precio_venta - prod.precio_costo) / prod.precio_venta) * 100 : 0;

                  return (
                    <tr key={prod.id} className="hover:bg-accent/40 transition-colors group">
                      {/* Producto */}
                      <td className="py-4 px-5">
                        <div className="flex items-center gap-3">
                          {prod.imagen_url ? (
                            <div className="w-11 h-11 rounded-xl bg-card border border-border/80 shadow-sm overflow-hidden shrink-0 flex items-center justify-center p-1">
                              <img src={prod.imagen_url} alt={prod.nombre} className="w-full h-full object-contain" />
                            </div>
                          ) : (
                            <div className="w-11 h-11 rounded-xl bg-secondary/80 flex items-center justify-center text-primary font-bold text-xs border border-border shrink-0">
                              {prod.unidad_medida}
                            </div>
                          )}
                          <div>
                            <p className="font-extrabold text-foreground tracking-tight">{prod.nombre}</p>
                            <div className="flex items-center gap-2 text-xs text-muted-foreground mt-0.5 font-mono">
                              <span className="bg-muted px-1.5 py-0.5 rounded border border-border/60">SKU: {prod.sku}</span>
                              {prod.codigo_barras && (
                                <span className="flex items-center gap-1">
                                  <Barcode className="w-3.5 h-3.5" />
                                  {prod.codigo_barras}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Categoría */}
                      <td className="py-4 px-4">
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-secondary text-secondary-foreground border border-border/60">
                          <Tag className="w-3 h-3 text-blue-500" />
                          {getNombreCat(prod.categoria_id)}
                        </span>
                      </td>

                      {/* Costo */}
                      <td className="py-4 px-4 text-right font-mono font-medium text-muted-foreground">
                        {configuracion.simbolo_moneda}{prod.precio_costo.toLocaleString('es-CO')}
                      </td>

                      {/* Venta */}
                      <td className="py-4 px-4 text-right font-mono font-extrabold text-foreground">
                        {configuracion.simbolo_moneda}{prod.precio_venta.toLocaleString('es-CO')}
                      </td>

                      {/* Margen bruto */}
                      <td className="py-4 px-4 text-center">
                        <span className={`px-2 py-0.5 rounded text-xs font-bold font-mono ${margenNum >= 30 ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400' : 'bg-amber-500/15 text-amber-600'}`}>
                          {margenNum.toFixed(0)}%
                        </span>
                      </td>

                      {/* Stock */}
                      <td className="py-4 px-4 text-center">
                        <div className="flex flex-col items-center">
                          <span className={`
                            px-3 py-1 rounded-full text-xs font-extrabold font-mono flex items-center gap-1.5 shadow-sm
                            ${esAlerta 
                              ? 'bg-red-500/15 text-red-600 dark:text-red-400 border border-red-500/30 animate-pulse' 
                              : 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30'
                            }
                          `}>
                            {esAlerta && <AlertTriangle className="w-3.5 h-3.5" />}
                            <span>{prod.stock_actual} {prod.unidad_medida}</span>
                          </span>
                          {esAlerta && (
                            <span className="text-[10px] font-bold text-red-500 mt-0.5">Mín: {prod.stock_minimo}</span>
                          )}
                        </div>
                      </td>

                      {/* Acciones */}
                      <td className="py-4 px-5 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => abrirModalEntrada(prod)}
                            className="p-2 rounded-xl bg-emerald-500/10 text-emerald-600 hover:bg-emerald-500 hover:text-white transition-all border border-emerald-500/20"
                            title="Ingresar Stock Rápido (+)"
                          >
                            <ArrowUpRight className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => abrirModalEditarProd(prod)}
                            className="p-2 rounded-xl bg-secondary hover:bg-primary hover:text-primary-foreground transition-all border border-border"
                            title="Editar Producto"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleEliminar(prod)}
                            className="p-2 rounded-xl bg-red-500/10 text-red-600 hover:bg-red-500 hover:text-white transition-all border border-red-500/20"
                            title="Desactivar producto"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* MODAL CREAR / EDITAR PRODUCTO */}
      {modalProductoOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-card border border-border rounded-2xl max-w-2xl w-full p-6 shadow-2xl animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between border-b border-border/60 pb-4 mb-5">
              <h3 className="font-extrabold text-lg flex items-center gap-2">
                <Package className="w-5 h-5 text-primary" />
                <span>{productoEditando ? 'Editar Producto' : 'Crear Nuevo Producto'}</span>
              </h3>
              <button onClick={() => setModalProductoOpen(false)} className="text-muted-foreground hover:text-foreground p-1 rounded-lg">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleGuardarProducto} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1">SKU (Código Interno)</label>
                  <input
                    type="text"
                    value={sku}
                    onChange={(e) => setSku(e.target.value.toUpperCase())}
                    required
                    className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-background text-sm font-bold focus:outline-none focus:ring-2 focus:ring-primary/50 uppercase"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1">Código de Barras (EAN / UPC)</label>
                  <div className="relative">
                    <Barcode className="w-4 h-4 absolute left-3.5 top-3 text-muted-foreground" />
                    <input
                      type="text"
                      value={codigoBarras}
                      onChange={(e) => setCodigoBarras(e.target.value)}
                      placeholder="Ej: 770123456789"
                      className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-border bg-background text-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary/50 font-mono"
                    />
                  </div>
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1">Nombre del Producto</label>
                  <input
                    type="text"
                    value={nombre}
                    onChange={(e) => setNombre(e.target.value)}
                    required
                    placeholder="Ej: Taladro Percutor Profesional 750W"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-background text-sm font-bold focus:outline-none focus:ring-2 focus:ring-primary/50"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1">Descripción / Notas</label>
                  <textarea
                    rows={2}
                    value={descripcion}
                    onChange={(e) => setDescripcion(e.target.value)}
                    placeholder="Especificaciones, marca, color..."
                    className="w-full px-3.5 py-2 rounded-xl border border-border bg-background text-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary/50"
                  />
                </div>

                {/* Foto o Imagen del Producto */}
                <div className="sm:col-span-2 bg-muted/20 border border-border/70 rounded-xl p-3.5 space-y-2.5">
                  <label className="block text-xs font-bold uppercase tracking-wider text-foreground flex items-center gap-1.5">
                    <ImageIcon className="w-4 h-4 text-primary" />
                    <span>Fotografía o Imagen del Producto</span>
                  </label>
                  <div className="flex items-center gap-4">
                    <div className="w-14 h-14 rounded-xl border border-border bg-card flex items-center justify-center overflow-hidden shrink-0 shadow-sm">
                      {imagenUrl ? (
                        <img src={imagenUrl} alt="Preview" className="w-full h-full object-cover" />
                      ) : (
                        <Package className="w-7 h-7 text-muted-foreground/50" />
                      )}
                    </div>
                    <div className="flex-1 space-y-2">
                      <div className="flex items-center gap-2">
                        <label className="cursor-pointer inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-secondary hover:bg-secondary/80 text-foreground text-xs font-bold rounded-lg border border-border transition-all">
                          <Upload className="w-3.5 h-3.5 text-primary" />
                          <span>Subir foto desde archivo</span>
                          <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                        </label>
                        {imagenUrl && (
                          <button
                            type="button"
                            onClick={() => setImagenUrl('')}
                            className="text-xs text-red-500 hover:underline font-medium"
                          >
                            Quitar foto
                          </button>
                        )}
                      </div>
                      <input
                        type="text"
                        value={imagenUrl}
                        onChange={(e) => setImagenUrl(e.target.value)}
                        placeholder="O pega el enlace web de la imagen aquí (https://...)"
                        className="w-full px-3 py-1.5 rounded-lg border border-border bg-background text-xs text-muted-foreground focus:outline-none focus:ring-1 focus:ring-primary/50"
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1">Categoría</label>
                  <select
                    value={categoriaId}
                    onChange={(e) => setCategoriaId(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-background text-sm font-bold focus:outline-none focus:ring-2 focus:ring-primary/50 cursor-pointer"
                  >
                    {categorias.filter(c => c.activo).map(c => (
                      <option key={c.id} value={c.id}>{c.nombre}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1">Unidad de Medida</label>
                  <select
                    value={unidad}
                    onChange={(e) => setUnidad(e.target.value as UnidadMedida)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-background text-sm font-bold focus:outline-none focus:ring-2 focus:ring-primary/50 cursor-pointer"
                  >
                    <option value="UND">UND (Unidades)</option>
                    <option value="KG">KG (Kilogramos)</option>
                    <option value="MTR">MTR (Metros)</option>
                    <option value="CAJA">CAJA (Caja / Paquete)</option>
                    <option value="JUEGO">JUEGO (Set / Kit)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1">Precio de Costo ({configuracion.simbolo_moneda})</label>
                  <div className="relative">
                    <DollarSign className="w-4 h-4 absolute left-3 top-3 text-muted-foreground" />
                    <input
                      type="number"
                      min="0"
                      step="100"
                      value={costo}
                      onChange={(e) => setCosto(Number(e.target.value))}
                      required
                      className="w-full pl-8 pr-3 py-2.5 rounded-xl border border-border bg-background text-sm font-mono font-bold focus:outline-none focus:ring-2 focus:ring-primary/50"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1">Precio de Venta ({configuracion.simbolo_moneda})</label>
                  <div className="relative">
                    <DollarSign className="w-4 h-4 absolute left-3 top-3 text-muted-foreground" />
                    <input
                      type="number"
                      min="0"
                      step="100"
                      value={precio}
                      onChange={(e) => setPrecio(Number(e.target.value))}
                      required
                      className="w-full pl-8 pr-3 py-2.5 rounded-xl border border-border bg-background text-sm font-mono font-bold text-primary focus:outline-none focus:ring-2 focus:ring-primary/50"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1">Stock Actual</label>
                  <input
                    type="number"
                    min="0"
                    value={stock}
                    onChange={(e) => setStock(Number(e.target.value))}
                    disabled={!!productoEditando} // Si edita, que use el modal de ingreso o auditoría para trazabilidad
                    className={`w-full px-3.5 py-2.5 rounded-xl border border-border text-sm font-mono font-bold focus:outline-none ${productoEditando ? 'bg-muted text-muted-foreground cursor-not-allowed' : 'bg-background'}`}
                    title={productoEditando ? 'Para cambiar existencias utiliza Entrada Rápida o Auditoría de Bodega' : ''}
                  />
                  {productoEditando && (
                    <p className="text-[10px] text-muted-foreground mt-0.5">Para alterar stock usa el Kárdex o Auditoría.</p>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1">Stock Mínimo (Alerta)</label>
                  <input
                    type="number"
                    min="0"
                    value={stockMin}
                    onChange={(e) => setStockMin(Number(e.target.value))}
                    required
                    className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-background text-sm font-mono font-bold focus:outline-none focus:ring-2 focus:ring-primary/50"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-border/60">
                <button
                  type="button"
                  onClick={() => setModalProductoOpen(false)}
                  className="px-5 py-2.5 rounded-xl border border-border text-xs font-bold hover:bg-accent transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-primary text-primary-foreground text-xs font-extrabold hover:opacity-90 shadow-lg shadow-primary/25 transition-all flex items-center gap-2"
                >
                  <CheckCircle className="w-4 h-4" />
                  <span>{productoEditando ? 'Guardar Cambios' : 'Registrar Producto'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL ENTRADA DE STOCK RÁPIDA */}
      {modalEntradaOpen && productoEntrada && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-card border border-border rounded-2xl max-w-md w-full p-6 shadow-2xl animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between border-b border-border/60 pb-3 mb-4">
              <h3 className="font-extrabold text-base flex items-center gap-2 text-emerald-600 dark:text-emerald-400">
                <ArrowUpRight className="w-5 h-5" />
                <span>Ingreso de Stock (Entrada / Compra)</span>
              </h3>
              <button onClick={() => setModalEntradaOpen(false)} className="text-muted-foreground hover:text-foreground">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="bg-secondary/60 rounded-xl p-3 mb-4 border border-border/60">
              <p className="text-xs text-muted-foreground font-bold uppercase">Producto seleccionado:</p>
              <p className="font-extrabold text-sm text-foreground">{productoEntrada.nombre}</p>
              <p className="text-xs text-muted-foreground font-mono">Stock actual: <span className="font-bold text-primary">{productoEntrada.stock_actual} {productoEntrada.unidad_medida}</span></p>
            </div>

            <form onSubmit={handleGuardarEntrada} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1">Cantidad a Ingresar</label>
                <input
                  type="number"
                  min="1"
                  value={cantEntrada}
                  onChange={(e) => setCantEntrada(Number(e.target.value))}
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-background text-base font-mono font-extrabold focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1">Costo Unitario de Compra ({configuracion.simbolo_moneda})</label>
                <input
                  type="number"
                  min="0"
                  step="100"
                  value={costoEntrada}
                  onChange={(e) => setCostoEntrada(Number(e.target.value))}
                  required
                  className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-background text-sm font-mono font-bold focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1">Motivo / No. Factura Proveedor</label>
                <input
                  type="text"
                  value={motivoEntrada}
                  onChange={(e) => setMotivoEntrada(e.target.value)}
                  required
                  placeholder="Ej: Factura Proveedor #8801 - Lote A"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-background text-sm font-medium focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-border/60">
                <button
                  type="button"
                  onClick={() => setModalEntradaOpen(false)}
                  className="px-4 py-2 rounded-xl border border-border text-xs font-bold hover:bg-accent"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-emerald-600 text-white text-xs font-extrabold hover:bg-emerald-500 shadow-lg shadow-emerald-600/20 transition-all flex items-center gap-1.5"
                >
                  <CheckCircle className="w-4 h-4" />
                  <span>Confirmar Ingreso al Kárdex</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL CATEGORÍAS */}
      {modalCategoriaOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-card border border-border rounded-2xl max-w-lg w-full p-6 shadow-2xl animate-in zoom-in-95 duration-200 space-y-5">
            <div className="flex items-center justify-between border-b border-border/60 pb-3">
              <h3 className="font-extrabold text-lg flex items-center gap-2">
                <Layers className="w-5 h-5 text-blue-500" />
                <span>Gestión de Categorías</span>
              </h3>
              <button onClick={() => setModalCategoriaOpen(false)} className="text-muted-foreground hover:text-foreground">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Formulario rápido crear / editar categoría */}
            <div className="bg-secondary/40 p-4 rounded-xl border border-border/60 space-y-3">
              <h4 className="text-xs font-bold uppercase text-muted-foreground">{catEditando ? 'Editar Categoría' : 'Nueva Categoría'}</h4>
              <div className="grid grid-cols-1 gap-3">
                <input
                  type="text"
                  placeholder="Nombre categoría (ej: Calzado, Bebidas...)"
                  value={nomCat}
                  onChange={(e) => setNomCat(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-border bg-background text-sm font-bold focus:outline-none focus:ring-2 focus:ring-primary/50"
                />
                <input
                  type="text"
                  placeholder="Descripción corta"
                  value={descCat}
                  onChange={(e) => setDescCat(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-border bg-background text-xs font-medium focus:outline-none focus:ring-2 focus:ring-primary/50"
                />
              </div>
              <div className="flex justify-end gap-2">
                {catEditando && (
                  <button
                    onClick={() => { setCatEditando(null); setNomCat(''); setDescCat(''); }}
                    className="px-3 py-1.5 text-xs font-bold text-muted-foreground hover:text-foreground"
                  >
                    Cancelar
                  </button>
                )}
                <button
                  onClick={() => {
                    if (!nomCat.trim()) return;
                    if (catEditando) {
                      editarCategoria(catEditando.id, nomCat, descCat);
                      toast.success('Categoría editada');
                    } else {
                      agregarCategoria(nomCat, descCat);
                      toast.success('Categoría agregada');
                    }
                    setNomCat('');
                    setDescCat('');
                    setCatEditando(null);
                  }}
                  className="px-4 py-1.5 rounded-xl bg-primary text-primary-foreground text-xs font-bold shadow-sm"
                >
                  {catEditando ? 'Actualizar' : 'Crear'}
                </button>
              </div>
            </div>

            {/* Lista de Categorías actuales */}
            <div className="max-h-60 overflow-y-auto space-y-2 pr-1">
              {categorias.filter(c => c.activo).map(c => (
                <div key={c.id} className="flex items-center justify-between p-3 rounded-xl border border-border/60 bg-background hover:bg-accent/30 transition-colors">
                  <div>
                    <p className="font-extrabold text-sm">{c.nombre}</p>
                    <p className="text-xs text-muted-foreground">{c.descripcion || 'Sin descripción'}</p>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => { setCatEditando(c); setNomCat(c.nombre); setDescCat(c.descripcion); }}
                      className="p-1.5 rounded-lg text-muted-foreground hover:text-primary hover:bg-secondary"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => {
                        if (confirm(`¿Desactivar la categoría "${c.nombre}"?`)) eliminarCategoria(c.id);
                      }}
                      className="p-1.5 rounded-lg text-muted-foreground hover:text-red-600 hover:bg-red-500/10"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
