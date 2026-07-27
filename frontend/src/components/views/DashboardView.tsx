import React from 'react';
import { 
  BarChart3, 
  TrendingUp, 
  DollarSign, 
  ShoppingCart, 
  AlertTriangle, 
  CreditCard, 
  Banknote, 
  Smartphone, 
  History, 
  Award, 
  ClipboardCheck
} from 'lucide-react';
import { useStore } from '@/context/StoreContext';

export const DashboardView: React.FC = () => {
  const { configuracion, facturas, detallesFactura, productos, movimientos, chequeos } = useStore();

  // 1. Filtrar facturas válidas (no anuladas)
  const facturasPagadas = facturas.filter(f => f.estado === 'PAGADA');

  // 2. Ventas Totales y Subtotal
  const ventasTotales = facturasPagadas.reduce((acc, f) => acc + f.total, 0);
  const subtotalNeto = facturasPagadas.reduce((acc, f) => acc + f.subtotal, 0);

  // 3. Costo de la mercadería vendida estimada
  const costoTotalVendido = facturasPagadas.reduce((acc, f) => {
    const dets = detallesFactura.filter(d => d.factura_id === f.id);
    const costoFactura = dets.reduce((accD, d) => {
      const p = productos.find(x => x.id === d.producto_id);
      const cUnit = p ? p.precio_costo : (d.precio_unitario * 0.6); // fallback 60%
      return accD + (cUnit * d.cantidad);
    }, 0);
    return acc + costoFactura;
  }, 0);

  // 4. Utilidad Bruta y Margen
  const utilidadBruta = subtotalNeto - costoTotalVendido;
  const margenPorcentaje = subtotalNeto > 0 ? (utilidadBruta / subtotalNeto) * 100 : 0;

  // 5. Alertas de Stock
  const productosCríticos = productos.filter(p => p.activo && p.stock_actual <= p.stock_minimo);

  // 6. Desglose por Método de Pago
  const ventasEfectivo = facturasPagadas.filter(f => f.metodo_pago === 'EFECTIVO').reduce((acc, f) => acc + f.total, 0);
  const ventasTarjeta = facturasPagadas.filter(f => f.metodo_pago === 'TARJETA').reduce((acc, f) => acc + f.total, 0);
  const ventasTransf = facturasPagadas.filter(f => f.metodo_pago === 'TRANSFERENCIA').reduce((acc, f) => acc + f.total, 0);

  // 7. Top Productos Más Vendidos
  const rankingProductos: { [id: string]: { nombre: string; sku: string; cant: number; total: number } } = {};
  facturasPagadas.forEach(f => {
    const dets = detallesFactura.filter(d => d.factura_id === f.id);
    dets.forEach(d => {
      if (!rankingProductos[d.producto_id]) {
        rankingProductos[d.producto_id] = {
          nombre: d.nombre_producto_snapshot || 'Producto Desconocido',
          sku: d.sku_snapshot || 'SKU-000',
          cant: 0,
          total: 0
        };
      }
      rankingProductos[d.producto_id].cant += d.cantidad;
      rankingProductos[d.producto_id].total += d.subtotal;
    });
  });

  const topProductos = Object.values(rankingProductos)
    .sort((a, b) => b.cant - a.cant)
    .slice(0, 5);

  // 8. Chequeos realizados
  const chequeosCompletados = chequeos.filter(c => c.estado === 'APROBADO_APLICADO').length;

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Cabecera */}
      <div className="bg-card border border-border rounded-2xl p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold tracking-tight flex items-center gap-2.5">
            <BarChart3 className="w-6 h-6 text-emerald-500" />
            <span>Dashboard Analítico y Salud del Negocio</span>
          </h2>
          <p className="text-sm text-muted-foreground mt-1">
            Métricas clave de rendimiento en tiempo real: ingresos, márgenes brutos, rotación de inventario y estado operacional.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="bg-secondary px-4 py-2 rounded-xl border border-border text-xs font-bold flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-emerald-500" />
            <span>Margen Promedio: <span className="text-foreground">{margenPorcentaje.toFixed(1)}%</span></span>
          </div>
        </div>
      </div>

      {/* GRID DE KPIs ALTO NIVEL (4 TARJETAS) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* Ventas Totales */}
        <div className="bg-card border border-border rounded-2xl p-5 shadow-sm space-y-3 relative overflow-hidden group hover:border-primary/50 transition-colors">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Ingresos / Ventas Totales</span>
            <div className="w-10 h-10 rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <DollarSign className="w-5 h-5" />
            </div>
          </div>
          <div>
            <p className="font-mono font-extrabold text-2xl tracking-tight text-foreground">
              {configuracion.simbolo_moneda}{ventasTotales.toLocaleString('es-CO', { minimumFractionDigits: 0 })}
            </p>
            <div className="flex items-center gap-1.5 mt-1 text-xs text-emerald-600 dark:text-emerald-400 font-semibold">
              <TrendingUp className="w-3.5 h-3.5" />
              <span>{facturasPagadas.length} transacciones exitosas</span>
            </div>
          </div>
        </div>

        {/* Utilidad Bruta */}
        <div className="bg-card border border-border rounded-2xl p-5 shadow-sm space-y-3 relative overflow-hidden group hover:border-blue-500/50 transition-colors">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Utilidad Bruta (Ganancia)</span>
            <div className="w-10 h-10 rounded-xl bg-blue-500/15 text-blue-600 dark:text-blue-400 flex items-center justify-center">
              <TrendingUp className="w-5 h-5" />
            </div>
          </div>
          <div>
            <p className="font-mono font-extrabold text-2xl tracking-tight text-foreground">
              {configuracion.simbolo_moneda}{utilidadBruta.toLocaleString('es-CO', { minimumFractionDigits: 0 })}
            </p>
            <div className="flex items-center gap-1.5 mt-1 text-xs text-muted-foreground font-semibold">
              <span>Costo est: {configuracion.simbolo_moneda}{costoTotalVendido.toLocaleString()}</span>
            </div>
          </div>
        </div>

        {/* Alertas Stock Crítico */}
        <div className="bg-card border border-border rounded-2xl p-5 shadow-sm space-y-3 relative overflow-hidden group hover:border-red-500/50 transition-colors">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Stock Crítico en Bodega</span>
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${productosCríticos.length > 0 ? 'bg-red-500/15 text-red-600 dark:text-red-400 animate-pulse' : 'bg-emerald-500/15 text-emerald-600'}`}>
              <AlertTriangle className="w-5 h-5" />
            </div>
          </div>
          <div>
            <p className="font-mono font-extrabold text-2xl tracking-tight text-foreground">
              {productosCríticos.length} ítems
            </p>
            <p className="text-xs text-muted-foreground mt-1 font-medium">
              {productosCríticos.length > 0 ? 'Requieren orden de compra inmediata' : '¡Todo el inventario sobre stock mínimo!'}
            </p>
          </div>
        </div>

        {/* Auditorías y Trazabilidad */}
        <div className="bg-card border border-border rounded-2xl p-5 shadow-sm space-y-3 relative overflow-hidden group hover:border-amber-500/50 transition-colors">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Chequeos / Auditorías</span>
            <div className="w-10 h-10 rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400 flex items-center justify-center">
              <ClipboardCheck className="w-5 h-5" />
            </div>
          </div>
          <div>
            <p className="font-mono font-extrabold text-2xl tracking-tight text-foreground">
              {chequeosCompletados} sesiones
            </p>
            <p className="text-xs text-muted-foreground mt-1 font-medium">
              Aprobadas y reflejadas en el historial
            </p>
          </div>
        </div>
      </div>

      {/* SECCIÓN INTERMEDIA: GRÁFICOS Y DESGLOSE POR MÉTODOS DE PAGO */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Desglose de Ventas por Método de Pago */}
        <div className="lg:col-span-1 bg-card border border-border rounded-2xl p-6 shadow-sm space-y-5 flex flex-col justify-between">
          <div>
            <h3 className="font-extrabold text-base border-b border-border/60 pb-3 flex items-center gap-2">
              <CreditCard className="w-5 h-5 text-primary" />
              <span>Desglose por Canal de Cobro</span>
            </h3>

            <div className="space-y-4 mt-4">
              {/* Efectivo */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs font-bold">
                  <span className="flex items-center gap-1.5 text-foreground">
                    <Banknote className="w-4 h-4 text-emerald-500" />
                    <span>Efectivo en Caja</span>
                  </span>
                  <span className="font-mono">{configuracion.simbolo_moneda}{ventasEfectivo.toLocaleString()}</span>
                </div>
                <div className="w-full bg-secondary h-2 rounded-full overflow-hidden">
                  <div 
                    className="bg-emerald-500 h-full rounded-full transition-all duration-500" 
                    style={{ width: `${ventasTotales > 0 ? (ventasEfectivo / ventasTotales) * 100 : 0}%` }}
                  />
                </div>
              </div>

              {/* Tarjeta */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs font-bold">
                  <span className="flex items-center gap-1.5 text-foreground">
                    <CreditCard className="w-4 h-4 text-blue-500" />
                    <span>Tarjetas Débito/Crédito</span>
                  </span>
                  <span className="font-mono">{configuracion.simbolo_moneda}{ventasTarjeta.toLocaleString()}</span>
                </div>
                <div className="w-full bg-secondary h-2 rounded-full overflow-hidden">
                  <div 
                    className="bg-blue-500 h-full rounded-full transition-all duration-500" 
                    style={{ width: `${ventasTotales > 0 ? (ventasTarjeta / ventasTotales) * 100 : 0}%` }}
                  />
                </div>
              </div>

              {/* Transferencia */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs font-bold">
                  <span className="flex items-center gap-1.5 text-foreground">
                    <Smartphone className="w-4 h-4 text-purple-500" />
                    <span>Transferencia / QR</span>
                  </span>
                  <span className="font-mono">{configuracion.simbolo_moneda}{ventasTransf.toLocaleString()}</span>
                </div>
                <div className="w-full bg-secondary h-2 rounded-full overflow-hidden">
                  <div 
                    className="bg-purple-500 h-full rounded-full transition-all duration-500" 
                    style={{ width: `${ventasTotales > 0 ? (ventasTransf / ventasTotales) * 100 : 0}%` }}
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="bg-secondary/40 rounded-xl p-4 border border-border/60 mt-4">
            <p className="text-xs text-muted-foreground text-center font-medium">
              Todos los ingresos están respaldados con comprobantes y numeración correlativa en el historial del sistema.
            </p>
          </div>
        </div>

        {/* Top 5 Productos Más Vendidos */}
        <div className="lg:col-span-2 bg-card border border-border rounded-2xl p-6 shadow-sm space-y-5">
          <div className="flex items-center justify-between border-b border-border/60 pb-3">
            <h3 className="font-extrabold text-base flex items-center gap-2">
              <Award className="w-5 h-5 text-amber-500" />
              <span>Top 5 Productos de Mayor Rotación (Ventas)</span>
            </h3>
            <span className="text-xs font-bold text-muted-foreground">Por volumen de unidades</span>
          </div>

          <div className="space-y-3">
            {topProductos.length === 0 ? (
              <div className="py-12 text-center text-muted-foreground">
                <ShoppingCart className="w-10 h-10 mx-auto mb-2 opacity-30" />
                <p className="text-xs font-bold">Aún no hay suficientes datos para generar el ranking.</p>
              </div>
            ) : (
              topProductos.map((item, idx) => {
                const maxCant = topProductos[0]?.cant || 1;
                const pct = Math.min(100, Math.round((item.cant / maxCant) * 100));
                return (
                  <div key={item.sku} className="p-3.5 rounded-xl border border-border/60 bg-background hover:bg-accent/40 transition-all space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-secondary text-primary font-extrabold text-xs flex items-center justify-center border border-border">
                          #{idx + 1}
                        </div>
                        <div>
                          <p className="font-extrabold text-sm text-foreground tracking-tight">{item.nombre}</p>
                          <p className="text-xs font-mono text-muted-foreground">SKU: {item.sku}</p>
                        </div>
                      </div>

                      <div className="text-right">
                        <p className="font-mono font-extrabold text-sm text-foreground">
                          {item.cant} <span className="text-xs font-normal text-muted-foreground">unidades</span>
                        </p>
                        <p className="font-mono text-xs text-primary font-bold">
                          {configuracion.simbolo_moneda}{item.total.toLocaleString('es-CO')}
                        </p>
                      </div>
                    </div>
                    
                    {/* Barra visual proporcional */}
                    <div className="w-full bg-secondary h-2 rounded-full overflow-hidden">
                      <div 
                        className="bg-gradient-to-r from-amber-500 to-primary h-full rounded-full transition-all duration-700" 
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>

      {/* HISTORIAL RECIENTE Y REGISTRO GENERAL DE MOVIMIENTOS */}
      <div className="bg-card border border-border rounded-2xl p-6 shadow-sm space-y-4">
        <h3 className="font-extrabold text-base border-b border-border/60 pb-3 flex items-center gap-2">
          <History className="w-5 h-5 text-primary" />
          <span>Últimos Movimientos en Bodega y Tienda (Actividad en Vivo)</span>
        </h3>

        <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
          {movimientos.slice(0, 6).map((mov) => {
            const p = productos.find(x => x.id === mov.producto_id);
            return (
              <div key={mov.id} className="flex items-center justify-between p-3 rounded-xl border border-border/60 bg-background/50 hover:bg-accent/30 text-xs">
                <div className="flex items-center gap-3">
                  <span className={`px-2 py-0.5 rounded font-bold uppercase text-[10px] ${
                    mov.tipo_movimiento === 'SALIDA_VENTA' ? 'bg-blue-500/15 text-blue-600' :
                    mov.tipo_movimiento === 'ENTRADA_COMPRA' ? 'bg-emerald-500/15 text-emerald-600' : 'bg-purple-500/15 text-purple-600'
                  }`}>
                    {mov.tipo_movimiento.replace('_', ' ')}
                  </span>
                  <div>
                    <p className="font-extrabold text-foreground">{p?.nombre || 'Producto'}</p>
                    <p className="text-[11px] text-muted-foreground truncate max-w-sm">{mov.motivo}</p>
                  </div>
                </div>

                <div className="text-right font-mono">
                  <p className="font-bold text-foreground">
                    {mov.tipo_movimiento.includes('SALIDA') || mov.tipo_movimiento.includes('NEGATIVO') ? `-${mov.cantidad}` : `+${mov.cantidad}`} {p?.unidad_medida || 'UND'}
                  </p>
                  <p className="text-[10px] text-muted-foreground">{new Date(mov.fecha_movimiento).toLocaleTimeString()}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
