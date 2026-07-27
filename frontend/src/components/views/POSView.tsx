import React, { useState, useRef, useEffect } from 'react';
import { 
  ShoppingCart, 
  Barcode, 
  LayoutGrid, 
  Search, 
  Plus, 
  Minus, 
  Trash2, 
  User, 
  CreditCard, 
  Banknote, 
  Smartphone, 
  CheckCircle2, 
  Printer, 
  X, 
  Tag
} from 'lucide-react';
import { useStore } from '@/context/StoreContext';
import type { Cliente, MetodoPago, Factura, DetalleFactura } from '@/types';
import { toast } from 'sonner';

export const POSView: React.FC = () => {
  const { 
    configuracion, 
    productos, 
    categorias, 
    clientes, 
    carrito, 
    agregarAlCarrito, 
    actualizarCantidadCarrito, 
    eliminarDelCarrito, 
    vaciarCarrito, 
    procesarVentaPOS,
    agregarCliente,
    usuarioActual
  } = useStore();

  // Modo de operación de la caja: Visual (Tarjetas/Touch) vs Escáner de Código de Barras
  const [modoCaja, setModoCaja] = useState<'GRID' | 'SCAN'>('GRID');

  // Filtros en modo GRID
  const [catFiltro, setCatFiltro] = useState<string>('todos');
  const [busquedaProd, setBusquedaProd] = useState('');

  // Input de código de barras para modo SCAN
  const [inputBarras, setInputBarras] = useState('');
  const inputBarrasRef = useRef<HTMLInputElement>(null);

  // Cliente seleccionado (Por defecto Consumidor Final)
  const consumidorFinal = clientes.find(c => c.es_consumidor_final || c.numero_documento === '222222222221') || clientes[0];
  const [clienteId, setClienteId] = useState<string>(consumidorFinal?.id || '');

  // Descuento Global
  const [descuentoPorcentaje, setDescuentoPorcentaje] = useState<number>(0);

  // Modal de Cobro (Pago)
  const [modalPagoOpen, setModalPagoOpen] = useState(false);
  const [metodoPago, setMetodoPago] = useState<MetodoPago>('EFECTIVO');
  const [montoRecibido, setMontoRecibido] = useState<string>('');
  const [notasFactura, setNotasFactura] = useState('');

  // Modal Ticket Emitido (80mm)
  const [modalTicketOpen, setModalTicketOpen] = useState(false);
  const [facturaEmitida, setFacturaEmitida] = useState<{
    factura: Factura;
    detalles: DetalleFactura[];
    cliente: Cliente;
    montoRecibidoNum: number;
    cambioDevuelto: number;
  } | null>(null);

  // Modal Cliente Rápido
  const [modalClienteRapidoOpen, setModalClienteRapidoOpen] = useState(false);
  const [docRapido, setDocRapido] = useState('');
  const [nomRapido, setNomRapido] = useState('');
  const [telRapido, setTelRapido] = useState('');

  // Mantener foco en el escáner si está en modo SCAN
  useEffect(() => {
    if (modoCaja === 'SCAN' && inputBarrasRef.current) {
      inputBarrasRef.current.focus();
    }
  }, [modoCaja]);

  // Manejo del Enter en el Escáner
  const handleScanSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputBarras.trim()) return;

    const codigo = inputBarras.trim().toLowerCase();
    const prod = productos.find(p => 
      p.activo && (p.sku.toLowerCase() === codigo || (p.codigo_barras && p.codigo_barras.toLowerCase() === codigo))
    );

    if (prod) {
      if (prod.stock_actual <= 0) {
        toast.error(`Producto "${prod.nombre}" sin stock disponible en bodega.`);
      } else {
        agregarAlCarrito(prod);
        toast.success(`+1 ${prod.nombre}`);
      }
      setInputBarras('');
    } else {
      toast.error(`No se encontró ningún producto con código o SKU: "${inputBarras}"`);
      setInputBarras('');
    }
  };

  // Cálculos financieros en tiempo real
  const subtotalBruto = carrito.reduce((acc, item) => acc + (item.precio_unitario * item.cantidad), 0);
  const montoDescuento = subtotalBruto * (descuentoPorcentaje / 100);
  const baseImponible = Math.max(0, subtotalBruto - montoDescuento);
  const porcentajeImpuesto = configuracion.porcentaje_impuesto_defecto;
  const montoImpuesto = baseImponible * (porcentajeImpuesto / 100);
  const totalAPagar = baseImponible + montoImpuesto;

  const montoRecibidoNum = montoRecibido ? Number(montoRecibido) : totalAPagar;
  const cambioDevuelto = Math.max(0, montoRecibidoNum - totalAPagar);

  const abrirModalCobro = () => {
    if (carrito.length === 0) {
      toast.error('El carrito de compras está vacío');
      return;
    }
    setMetodoPago('EFECTIVO');
    setMontoRecibido(totalAPagar.toString());
    setNotasFactura('');
    setModalPagoOpen(true);
  };

  const handleConfirmarPago = (e: React.FormEvent) => {
    e.preventDefault();
    if (carrito.length === 0) return;

    if (metodoPago === 'EFECTIVO' && montoRecibidoNum < totalAPagar) {
      toast.error('El monto recibido en efectivo no puede ser menor al total a pagar.');
      return;
    }

    const clienteObj = clientes.find(c => c.id === clienteId) || consumidorFinal;

    const res = procesarVentaPOS(
      clienteObj.id,
      metodoPago,
      descuentoPorcentaje,
      notasFactura
    );

    if (res) {
      setFacturaEmitida({
        factura: res.factura,
        detalles: res.detalles,
        cliente: clienteObj,
        montoRecibidoNum: metodoPago === 'EFECTIVO' ? montoRecibidoNum : totalAPagar,
        cambioDevuelto: metodoPago === 'EFECTIVO' ? cambioDevuelto : 0
      });
      setModalPagoOpen(false);
      setModalTicketOpen(true);
      toast.success('¡Venta procesada y facturada con éxito!');
    }
  };

  const handleCrearClienteRapido = (e: React.FormEvent) => {
    e.preventDefault();
    if (!docRapido.trim() || !nomRapido.trim()) return;
    const nuevo = agregarCliente({
      tipo_documento: 'NIT_CEDULA',
      numero_documento: docRapido,
      nombre_completo_o_razon: nomRapido,
      telefono: telRapido,
      es_consumidor_final: false,
      activo: true
    });
    setClienteId(nuevo.id);
    setModalClienteRapidoOpen(false);
    setDocRapido('');
    setNomRapido('');
    setTelRapido('');
    toast.success('Cliente registrado y seleccionado para esta factura');
  };

  const productosFiltrados = productos.filter(p => {
    if (!p.activo) return false;
    if (catFiltro !== 'todos' && p.categoria_id !== catFiltro) return false;
    if (busquedaProd.trim()) {
      const q = busquedaProd.toLowerCase();
      return p.nombre.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q) || (p.codigo_barras && p.codigo_barras.toLowerCase().includes(q));
    }
    return true;
  });

  const clienteSeleccionadoObj = clientes.find(c => c.id === clienteId) || consumidorFinal;

  return (
    <div className="h-[calc(100vh-6rem)] flex flex-col lg:flex-row gap-6 animate-in fade-in duration-300">
      {/* SECCIÓN IZQUIERDA: CATÁLOGO DE PRODUCTOS / ESCÁNER */}
      <div className="flex-1 flex flex-col min-w-0 bg-card border border-border rounded-2xl p-5 shadow-sm overflow-hidden">
        {/* Cabecera Superior con Selector de Modo Dual */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pb-4 border-b border-border/60">
          <div className="flex items-center gap-2.5">
            <ShoppingCart className="w-6 h-6 text-primary" />
            <div>
              <h2 className="text-lg font-extrabold tracking-tight flex items-center gap-2">
                Terminal POS de Alta Velocidad
                <span className={`px-2 py-0.5 rounded-md text-[10px] uppercase font-black border ${
                  usuarioActual.rol === 'cajero' 
                    ? 'bg-emerald-500/15 text-emerald-600 border-emerald-500/30' 
                    : 'bg-purple-500/15 text-purple-600 border-purple-500/30'
                }`}>
                  {usuarioActual.rol === 'cajero' ? 'Cajero En Turno' : 'Modo Admin'}
                </span>
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2 bg-secondary p-1 rounded-xl border border-border">
            <button
              onClick={() => setModoCaja('GRID')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all ${
                modoCaja === 'GRID' 
                  ? 'bg-primary text-primary-foreground shadow-sm' 
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span>Modo Visual (Touch)</span>
            </button>
            <button
              onClick={() => setModoCaja('SCAN')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all ${
                modoCaja === 'SCAN' 
                  ? 'bg-primary text-primary-foreground shadow-sm' 
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <Barcode className="w-3.5 h-3.5" />
              <span>Escáner Rápido (Lector)</span>
            </button>
          </div>
        </div>

        {/* CONTENIDO SEGÚN MODO */}
        {modoCaja === 'SCAN' ? (
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-6 bg-secondary/20 rounded-xl my-4 border border-dashed border-border">
            <div className="w-20 h-20 rounded-full bg-primary/15 flex items-center justify-center text-primary animate-pulse">
              <Barcode className="w-10 h-10" />
            </div>

            <div className="space-y-2 max-w-md">
              <h3 className="text-xl font-extrabold">Escáner de Código de Barras / SKU Activo</h3>
              <p className="text-sm text-muted-foreground">
                Apunta con el lector láser o pistola de códigos de barras. El sistema añadirá el ítem y sumará la cantidad instantáneamente.
              </p>
            </div>

            <form onSubmit={handleScanSubmit} className="w-full max-w-md">
              <div className="relative">
                <Barcode className="w-5 h-5 absolute left-4 top-3.5 text-primary" />
                <input
                  ref={inputBarrasRef}
                  type="text"
                  value={inputBarras}
                  onChange={(e) => setInputBarras(e.target.value)}
                  placeholder="Escanea o escribe código SKU / EAN y presiona Enter..."
                  autoFocus
                  className="w-full pl-12 pr-4 py-3.5 rounded-2xl border-2 border-primary bg-background text-base font-mono font-bold shadow-lg focus:outline-none focus:ring-4 focus:ring-primary/20"
                />
              </div>
            </form>
          </div>
        ) : (
          /* MODO GRID (TOUCH / TARJETAS) */
          <>
            {/* Buscador y Pastillas de Categoría */}
            <div className="py-4 space-y-3">
              <div className="relative">
                <Search className="w-4 h-4 absolute left-3.5 top-3 text-muted-foreground" />
                <input
                  type="text"
                  value={busquedaProd}
                  onChange={(e) => setBusquedaProd(e.target.value)}
                  placeholder="Buscar producto por nombre o SKU..."
                  className="w-full pl-10 pr-4 py-2 rounded-xl border border-border bg-background text-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary/50"
                />
                {busquedaProd && (
                  <button onClick={() => setBusquedaProd('')} className="absolute right-3 top-3 text-muted-foreground hover:text-foreground">
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>

              {/* Categorías pill selector */}
              <div className="flex items-center gap-2 overflow-x-auto pb-1.5 scrollbar-thin">
                <button
                  onClick={() => setCatFiltro('todos')}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all ${
                    catFiltro === 'todos' 
                      ? 'bg-primary text-primary-foreground shadow-sm' 
                      : 'bg-secondary text-secondary-foreground hover:bg-accent border border-border/60'
                  }`}
                >
                  Todos los ítems
                </button>
                {categorias.filter(c => c.activo).map(c => (
                  <button
                    key={c.id}
                    onClick={() => setCatFiltro(c.id)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all flex items-center gap-1.5 ${
                      catFiltro === c.id 
                        ? 'bg-primary text-primary-foreground shadow-sm' 
                        : 'bg-secondary text-secondary-foreground hover:bg-accent border border-border/60'
                    }`}
                  >
                    <Tag className="w-3 h-3 opacity-70" />
                    <span>{c.nombre}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Grid de Tarjetas de Producto */}
            <div className="flex-1 overflow-y-auto pr-1 grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-3">
              {productosFiltrados.map(prod => {
                const sinStock = prod.stock_actual <= 0;
                const stockCritico = prod.stock_actual <= prod.stock_minimo;

                return (
                  <button
                    key={prod.id}
                    disabled={sinStock}
                    onClick={() => {
                      agregarAlCarrito(prod);
                      toast.success(`+1 ${prod.nombre}`);
                    }}
                    className={`
                      text-left p-3.5 rounded-2xl border flex flex-col justify-between transition-all group relative overflow-hidden
                      ${sinStock 
                        ? 'bg-muted/50 border-border/40 opacity-50 cursor-not-allowed' 
                        : 'bg-card border-border hover:border-primary hover:shadow-md active:scale-[0.98]'
                      }
                    `}
                  >
                    <div className="w-full">
                      {/* Foto del Producto en Tarjeta POS */}
                      {prod.imagen_url && (
                        <div className="w-[calc(100%+1.75rem)] -mx-3.5 -mt-3.5 mb-3 aspect-[4/3] overflow-hidden bg-muted/40 border-b border-border/60 relative rounded-t-2xl flex items-center justify-center p-2">
                          <img src={prod.imagen_url} alt={prod.nombre} className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300 drop-shadow-sm" />
                        </div>
                      )}

                      <div className="flex items-start justify-between gap-2 mb-1.5">
                        <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-muted-foreground bg-muted px-1.5 py-0.5 rounded border border-border/60">
                          {prod.sku}
                        </span>
                        <span className={`text-[10px] font-extrabold px-1.5 py-0.5 rounded-full font-mono ${
                          sinStock 
                            ? 'bg-red-500/20 text-red-600' 
                            : stockCritico 
                            ? 'bg-amber-500/20 text-amber-600 animate-pulse' 
                            : 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                        }`}>
                          {prod.stock_actual} {prod.unidad_medida}
                        </span>
                      </div>
                      <h4 className="font-extrabold text-xs sm:text-sm text-foreground line-clamp-2 leading-snug group-hover:text-primary transition-colors">
                        {prod.nombre}
                      </h4>
                    </div>

                    <div className="mt-3 pt-2 border-t border-border/40 flex items-center justify-between">
                      <span className="font-mono font-extrabold text-sm sm:text-base text-foreground">
                        {configuracion.simbolo_moneda}{prod.precio_venta.toLocaleString('es-CO')}
                      </span>
                      <div className="w-7 h-7 rounded-lg bg-primary/10 text-primary group-hover:bg-primary group-hover:text-primary-foreground flex items-center justify-center transition-colors shadow-sm">
                        <Plus className="w-4 h-4" />
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </>
        )}
      </div>

      {/* SECCIÓN DERECHA: CARRITO Y PANEL DE COBRO (FACTURACIÓN) */}
      <div className="w-full lg:w-96 flex flex-col bg-card border border-border rounded-2xl shadow-sm overflow-hidden flex-shrink-0">
        {/* Selector de Cliente */}
        <div className="p-4 border-b border-border/60 bg-secondary/30 space-y-2">
          <div className="flex items-center justify-between text-xs font-bold text-muted-foreground">
            <span className="flex items-center gap-1.5">
              <User className="w-3.5 h-3.5 text-primary" />
              <span>Cliente Facturación:</span>
            </span>
            <button
              onClick={() => setModalClienteRapidoOpen(true)}
              className="text-primary hover:underline font-extrabold flex items-center gap-0.5"
            >
              <Plus className="w-3 h-3" />
              <span>Nuevo Rápido</span>
            </button>
          </div>

          <select
            value={clienteId}
            onChange={(e) => setClienteId(e.target.value)}
            className="w-full px-3 py-2 rounded-xl border border-border bg-background text-xs font-extrabold text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 cursor-pointer"
          >
            {clientes.filter(c => c.activo).map(c => (
              <option key={c.id} value={c.id}>
                {c.nombre_completo_o_razon || c.nombre_completo || 'Cliente'} ({c.numero_documento || c.documento || 'S/N'}) {c.es_consumidor_final ? '[DEFECTO]' : ''}
              </option>
            ))}
          </select>
        </div>

        {/* Lista del Carrito */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-muted-foreground pb-1 border-b border-border/60">
            <span>Ítems en Carrito ({carrito.length})</span>
            {carrito.length > 0 && (
              <button
                onClick={vaciarCarrito}
                className="text-red-500 hover:text-red-600 flex items-center gap-1 normal-case font-extrabold"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Vaciar todo</span>
              </button>
            )}
          </div>

          {carrito.length === 0 ? (
            <div className="py-16 text-center text-muted-foreground flex flex-col items-center justify-center">
              <ShoppingCart className="w-12 h-12 mb-3 opacity-25" />
              <p className="font-extrabold text-sm">Tu carrito está vacío</p>
              <p className="text-xs mt-1 max-w-[200px]">Selecciona productos del catálogo o escanea con el lector láser.</p>
            </div>
          ) : (
            carrito.map(item => (
              <div key={item.producto_id} className="p-3 rounded-xl border border-border/60 bg-background flex flex-col gap-2">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h5 className="font-extrabold text-xs text-foreground line-clamp-1">{item.nombre_producto}</h5>
                    <p className="text-[11px] font-mono text-muted-foreground">SKU: {item.sku} | Unitario: {configuracion.simbolo_moneda}{item.precio_unitario.toLocaleString()}</p>
                  </div>
                  <button
                    onClick={() => eliminarDelCarrito(item.producto_id)}
                    className="text-muted-foreground hover:text-red-600 p-1 rounded-md"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="flex items-center justify-between pt-1 border-t border-border/40">
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => actualizarCantidadCarrito(item.producto_id, item.cantidad - 1)}
                      className="w-6 h-6 rounded-lg bg-secondary hover:bg-accent flex items-center justify-center font-bold text-xs"
                    >
                      <Minus className="w-3 h-3" />
                    </button>
                    <span className="w-8 text-center font-mono font-extrabold text-xs">{item.cantidad}</span>
                    <button
                      onClick={() => actualizarCantidadCarrito(item.producto_id, item.cantidad + 1)}
                      className="w-6 h-6 rounded-lg bg-secondary hover:bg-accent flex items-center justify-center font-bold text-xs"
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                  </div>

                  <span className="font-mono font-extrabold text-xs text-foreground">
                    {configuracion.simbolo_moneda}{item.subtotal.toLocaleString('es-CO')}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>

        {/* PANEL FINANCIERO Y COBRO */}
        <div className="p-4 border-t border-border bg-muted/30 space-y-3">
          <div className="space-y-1.5 text-xs">
            <div className="flex justify-between text-muted-foreground">
              <span>Subtotal Bruto:</span>
              <span className="font-mono font-bold">{configuracion.simbolo_moneda}{subtotalBruto.toLocaleString('es-CO')}</span>
            </div>

            <div className="flex justify-between items-center text-muted-foreground">
              <span>Descuento (%):</span>
              <div className="flex items-center gap-1">
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={descuentoPorcentaje}
                  onChange={(e) => setDescuentoPorcentaje(Math.max(0, Math.min(100, Number(e.target.value))))}
                  className="w-14 px-1.5 py-0.5 rounded border border-border bg-background font-mono text-center text-xs font-bold"
                />
                <span>%</span>
              </div>
            </div>

            <div className="flex justify-between text-muted-foreground">
              <span>Impuesto ({porcentajeImpuesto}%):</span>
              <span className="font-mono font-bold">{configuracion.simbolo_moneda}{montoImpuesto.toLocaleString('es-CO', { minimumFractionDigits: 2 })}</span>
            </div>

            <div className="flex justify-between items-center text-base font-extrabold text-foreground pt-2 border-t border-border/60">
              <span>TOTAL A PAGAR:</span>
              <span className="font-mono text-primary text-lg">{configuracion.simbolo_moneda}{totalAPagar.toLocaleString('es-CO', { minimumFractionDigits: 2 })}</span>
            </div>
          </div>

          <button
            onClick={abrirModalCobro}
            disabled={carrito.length === 0}
            className={`
              w-full py-3.5 px-6 rounded-xl font-extrabold text-sm shadow-lg transition-all flex items-center justify-center gap-2
              ${carrito.length === 0 
                ? 'bg-muted text-muted-foreground cursor-not-allowed shadow-none' 
                : 'bg-primary text-primary-foreground hover:opacity-95 shadow-primary/25 active:scale-[0.99]'
              }
            `}
          >
            <CreditCard className="w-5 h-5" />
            <span>Cobrar y Emitir Comprobante</span>
          </button>
        </div>
      </div>

      {/* MODAL DE COBRO (PAGO Y VUELTO) */}
      {modalPagoOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-card border border-border rounded-2xl max-w-lg w-full p-6 shadow-2xl animate-in zoom-in-95 duration-200 space-y-5">
            <div className="flex items-center justify-between border-b border-border/60 pb-3">
              <h3 className="font-extrabold text-lg flex items-center gap-2">
                <CreditCard className="w-5 h-5 text-primary" />
                <span>Confirmar Pago y Facturar</span>
              </h3>
              <button onClick={() => setModalPagoOpen(false)} className="text-muted-foreground hover:text-foreground">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Resumen Total */}
            <div className="bg-primary/10 border border-primary/30 rounded-xl p-4 text-center">
              <p className="text-xs font-bold uppercase text-muted-foreground">Total a Facturar:</p>
              <p className="font-mono font-extrabold text-3xl text-primary mt-0.5">
                {configuracion.simbolo_moneda}{totalAPagar.toLocaleString('es-CO', { minimumFractionDigits: 2 })}
              </p>
              <p className="text-xs text-muted-foreground mt-1">Cliente: <span className="font-bold text-foreground">{clienteSeleccionadoObj.nombre_completo_o_razon || clienteSeleccionadoObj.nombre_completo || 'Consumidor Final'}</span></p>
            </div>

            <form onSubmit={handleConfirmarPago} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-muted-foreground mb-2">
                  Selecciona Método de Pago
                </label>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => setMetodoPago('EFECTIVO')}
                    className={`p-3 rounded-xl border flex flex-col items-center gap-1.5 transition-all text-xs font-extrabold ${
                      metodoPago === 'EFECTIVO' 
                        ? 'border-primary bg-primary/15 text-primary shadow-sm' 
                        : 'border-border bg-background text-muted-foreground hover:bg-accent'
                    }`}
                  >
                    <Banknote className="w-5 h-5" />
                    <span>Efectivo</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setMetodoPago('TARJETA')}
                    className={`p-3 rounded-xl border flex flex-col items-center gap-1.5 transition-all text-xs font-extrabold ${
                      metodoPago === 'TARJETA' 
                        ? 'border-primary bg-primary/15 text-primary shadow-sm' 
                        : 'border-border bg-background text-muted-foreground hover:bg-accent'
                    }`}
                  >
                    <CreditCard className="w-5 h-5" />
                    <span>Tarjeta</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setMetodoPago('TRANSFERENCIA')}
                    className={`p-3 rounded-xl border flex flex-col items-center gap-1.5 transition-all text-xs font-extrabold ${
                      metodoPago === 'TRANSFERENCIA' 
                        ? 'border-primary bg-primary/15 text-primary shadow-sm' 
                        : 'border-border bg-background text-muted-foreground hover:bg-accent'
                    }`}
                  >
                    <Smartphone className="w-5 h-5" />
                    <span>Transferencia</span>
                  </button>
                </div>
              </div>

              {metodoPago === 'EFECTIVO' && (
                <div className="bg-secondary/40 p-4 rounded-xl border border-border/60 space-y-3">
                  <div>
                    <label className="block text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1">
                      Dinero Recibido en Efectivo ({configuracion.simbolo_moneda})
                    </label>
                    <input
                      type="number"
                      step="100"
                      value={montoRecibido}
                      onChange={(e) => setMontoRecibido(e.target.value)}
                      required
                      placeholder="Ej: 50000"
                      autoFocus
                      className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-background text-lg font-mono font-extrabold focus:outline-none focus:ring-2 focus:ring-primary/50"
                    />
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-border/60">
                    <span className="text-xs font-bold text-muted-foreground uppercase">Cambio / Vuelto a Devolver:</span>
                    <span className={`font-mono font-extrabold text-lg ${cambioDevuelto >= 0 ? 'text-emerald-500' : 'text-red-500'}`}>
                      {configuracion.simbolo_moneda}{cambioDevuelto.toLocaleString('es-CO', { minimumFractionDigits: 2 })}
                    </span>
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1">
                  Notas de Comprobante (Opcional)
                </label>
                <input
                  type="text"
                  value={notasFactura}
                  onChange={(e) => setNotasFactura(e.target.value)}
                  placeholder="Ej: Entrega inmediata en mostrador"
                  className="w-full px-3.5 py-2 rounded-xl border border-border bg-background text-xs font-medium focus:outline-none focus:ring-2 focus:ring-primary/50"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-border/60">
                <button
                  type="button"
                  onClick={() => setModalPagoOpen(false)}
                  className="px-4 py-2.5 rounded-xl border border-border text-xs font-bold hover:bg-accent"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-primary text-primary-foreground text-xs font-extrabold hover:opacity-90 shadow-lg shadow-primary/25 transition-all flex items-center gap-2"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Confirmar y Facturar</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL TICKET 80MM EMITIDO (IMPRESIÓN TÉRMICA) */}
      {modalTicketOpen && facturaEmitida && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-card border border-border rounded-2xl max-w-sm w-full p-6 shadow-2xl animate-in zoom-in-95 duration-200 flex flex-col items-center">
            <div className="w-12 h-12 rounded-full bg-emerald-500/15 text-emerald-500 flex items-center justify-center mb-3">
              <CheckCircle2 className="w-7 h-7" />
            </div>
            <h3 className="font-extrabold text-base text-foreground">¡Venta Exitosa!</h3>
            <p className="text-xs text-muted-foreground mb-4">El Kárdex y stock han sido actualizados al instante.</p>

            {/* Simulación Ticket 80mm Listado para Imprimir */}
            <div id="print-ticket" className="w-full bg-white text-black p-5 rounded-xl font-mono text-[11px] shadow-inner space-y-3 border border-gray-300">
              <div className="text-center border-b border-gray-300 pb-3">
                {configuracion.logo_url && (
                  <img src={configuracion.logo_url} alt="Logo" className="w-12 h-12 object-contain mx-auto mb-1.5" />
                )}
                <p className="font-extrabold text-sm uppercase leading-tight">{configuracion.nombre_empresa}</p>
                <p className="text-[10px] text-gray-600">NIT: {configuracion.nit_documento}</p>
                <p className="text-[10px] text-gray-600">{configuracion.direccion}</p>
                <p className="text-[10px] text-gray-600">Tel: {configuracion.telefono}</p>
              </div>

              <div className="space-y-1 text-gray-700">
                <div className="flex justify-between font-bold">
                  <span>FACTURA:</span>
                  <span>{facturaEmitida.factura.numero_factura}</span>
                </div>
                <div className="flex justify-between">
                  <span>FECHA:</span>
                  <span>{new Date(facturaEmitida.factura.fecha_emision).toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span>CLIENTE:</span>
                  <span className="truncate max-w-[140px]">{facturaEmitida.cliente.nombre_completo_o_razon || facturaEmitida.cliente.nombre_completo || 'Cliente'}</span>
                </div>
                <div className="flex justify-between">
                  <span>NIT/CÉD:</span>
                  <span>{facturaEmitida.cliente.numero_documento || facturaEmitida.cliente.documento || 'S/N'}</span>
                </div>
              </div>

              <div className="border-t border-b border-gray-300 py-2 space-y-1.5">
                {facturaEmitida.detalles.map((d, i) => (
                  <div key={i} className="flex justify-between font-medium">
                    <span className="truncate max-w-[150px]">{d.cantidad}x {d.nombre_producto_snapshot}</span>
                    <span className="font-bold">{configuracion.simbolo_moneda}{d.subtotal.toLocaleString('es-CO')}</span>
                  </div>
                ))}
              </div>

              <div className="space-y-1 text-gray-800">
                <div className="flex justify-between">
                  <span>SUBTOTAL:</span>
                  <span>{configuracion.simbolo_moneda}{facturaEmitida.factura.subtotal.toLocaleString('es-CO')}</span>
                </div>
                {facturaEmitida.factura.descuento > 0 && (
                  <div className="flex justify-between text-red-600">
                    <span>DESCUENTO:</span>
                    <span>-{configuracion.simbolo_moneda}{facturaEmitida.factura.descuento.toLocaleString('es-CO')}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span>IMPUESTO ({configuracion.porcentaje_impuesto_defecto}%):</span>
                  <span>{configuracion.simbolo_moneda}{facturaEmitida.factura.impuestos.toLocaleString('es-CO', { minimumFractionDigits: 2 })}</span>
                </div>
                <div className="flex justify-between font-extrabold text-sm text-black pt-1 border-t border-gray-300">
                  <span>TOTAL PAGADO:</span>
                  <span>{configuracion.simbolo_moneda}{facturaEmitida.factura.total.toLocaleString('es-CO', { minimumFractionDigits: 2 })}</span>
                </div>
              </div>

              <div className="border-t border-gray-300 pt-2 space-y-1 text-[10px] text-gray-700">
                <div className="flex justify-between">
                  <span>MÉTODO PAGO:</span>
                  <span className="font-bold">{facturaEmitida.factura.metodo_pago}</span>
                </div>
                {facturaEmitida.factura.metodo_pago === 'EFECTIVO' && (
                  <>
                    <div className="flex justify-between">
                      <span>RECIBIDO:</span>
                      <span>{configuracion.simbolo_moneda}{facturaEmitida.montoRecibidoNum.toLocaleString('es-CO')}</span>
                    </div>
                    <div className="flex justify-between font-bold text-black">
                      <span>CAMBIO / VUELTO:</span>
                      <span>{configuracion.simbolo_moneda}{facturaEmitida.cambioDevuelto.toLocaleString('es-CO', { minimumFractionDigits: 2 })}</span>
                    </div>
                  </>
                )}
              </div>

              <div className="text-center pt-3 border-t border-gray-300 text-[10px] text-gray-600 italic">
                <p>{configuracion.mensaje_ticket_pie}</p>
                <p className="text-[9px] mt-1 opacity-70">Software POS & Inventario (Marca Blanca)</p>
              </div>
            </div>

            <div className="w-full flex items-center gap-3 mt-5">
              <button
                onClick={() => window.print()}
                className="flex-1 py-2.5 rounded-xl bg-primary text-primary-foreground font-extrabold text-xs shadow-lg shadow-primary/25 hover:opacity-90 transition-all flex items-center justify-center gap-2"
              >
                <Printer className="w-4 h-4" />
                <span>Imprimir Ticket (80mm)</span>
              </button>
              <button
                onClick={() => {
                  setModalTicketOpen(false);
                  setFacturaEmitida(null);
                }}
                className="px-4 py-2.5 rounded-xl border border-border bg-secondary hover:bg-accent text-xs font-bold transition-all"
              >
                Nueva Venta
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL CLIENTE RÁPIDO */}
      {modalClienteRapidoOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-card border border-border rounded-2xl max-w-md w-full p-6 shadow-2xl animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between border-b border-border/60 pb-3 mb-4">
              <h3 className="font-extrabold text-base flex items-center gap-2">
                <User className="w-5 h-5 text-primary" />
                <span>Registro de Cliente Express</span>
              </h3>
              <button onClick={() => setModalClienteRapidoOpen(false)} className="text-muted-foreground hover:text-foreground">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCrearClienteRapido} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1">Cédula o NIT</label>
                <input
                  type="text"
                  value={docRapido}
                  onChange={(e) => setDocRapido(e.target.value)}
                  required
                  placeholder="Ej: 1020304050"
                  className="w-full px-3.5 py-2 rounded-xl border border-border bg-background text-sm font-bold focus:outline-none focus:ring-2 focus:ring-primary/50"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1">Nombre Completo o Empresa</label>
                <input
                  type="text"
                  value={nomRapido}
                  onChange={(e) => setNomRapido(e.target.value)}
                  required
                  placeholder="Ej: Carlos Sánchez"
                  className="w-full px-3.5 py-2 rounded-xl border border-border bg-background text-sm font-bold focus:outline-none focus:ring-2 focus:ring-primary/50"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1">Teléfono (Opcional)</label>
                <input
                  type="text"
                  value={telRapido}
                  onChange={(e) => setTelRapido(e.target.value)}
                  placeholder="Ej: 300 123 4567"
                  className="w-full px-3.5 py-2 rounded-xl border border-border bg-background text-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary/50"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-border/60">
                <button
                  type="button"
                  onClick={() => setModalClienteRapidoOpen(false)}
                  className="px-4 py-2 rounded-xl border border-border text-xs font-bold hover:bg-accent"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-primary text-primary-foreground text-xs font-extrabold hover:opacity-90 shadow-sm"
                >
                  Registrar y Seleccionar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
