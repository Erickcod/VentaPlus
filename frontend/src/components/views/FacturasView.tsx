import React, { useState } from 'react';
import { 
  FileText, 
  Search, 
  Filter, 
  Eye, 
  RefreshCcw, 
  Printer, 
  X, 
  Calendar, 
  CreditCard
} from 'lucide-react';
import { useStore } from '@/context/StoreContext';
import type { Factura, DetalleFactura, Cliente } from '@/types';
import { toast } from 'sonner';

export const FacturasView: React.FC = () => {
  const { configuracion, facturas, detallesFactura, clientes, usuarios, anularFacturaYDevolverStock, usuarioActual } = useStore();

  const [busqueda, setBusqueda] = useState('');
  const [estadoFiltro, setEstadoFiltro] = useState<string>('todos');
  const [metodoFiltro, setMetodoFiltro] = useState<string>('todos');

  // Modal Ver Detalle / Reimpresión
  const [facturaSeleccionada, setFacturaSeleccionada] = useState<{
    factura: Factura;
    detalles: DetalleFactura[];
    cliente: Cliente;
  } | null>(null);

  const getCliente = (id: string): Cliente => clientes.find(c => c.id === id) || {
    id: 'unknown',
    documento: '222222222221',
    numero_documento: '222222222221',
    tipo_documento: 'NIT_CEDULA',
    nombre_completo: 'Consumidor Final',
    nombre_completo_o_razon: 'Consumidor Final',
    email: 'info@tiendapos.com',
    correo_electronico: 'info@tiendapos.com',
    telefono: 'N/A',
    direccion: 'Mostrador principal',
    es_consumidor_final: true,
    activo: true,
    creado_en: new Date().toISOString()
  };

  const getNombreUsuario = (id: string) => {
    const u = usuarios.find(x => x.id === id);
    return u ? u.nombre_completo : 'Cajero / Sistema';
  };

  const abrirDetalle = (f: Factura) => {
    const dets = detallesFactura.filter(d => d.factura_id === f.id);
    const cli = getCliente(f.cliente_id);
    setFacturaSeleccionada({
      factura: f,
      detalles: dets,
      cliente: cli
    });
  };

  const handleAnular = (f: Factura) => {
    if (f.estado !== 'PAGADA') {
      toast.error('Esta factura ya fue anulada previamente.');
      return;
    }

    const motivo = prompt(`Escribe el motivo de la anulación o devolución para la factura ${f.numero_factura}:`, 'Devolución del cliente por defecto de fábrica');
    if (motivo === null) return;
    if (!motivo.trim()) {
      toast.error('Debes indicar un motivo válido para auditoría.');
      return;
    }

    if (confirm(`¿Estás seguro de ANULAR la factura ${f.numero_factura} por ${configuracion.simbolo_moneda}${f.total.toLocaleString()}?\n\nLos ítems regresarán automáticamente al stock y se registrará en el Kárdex.`)) {
      const ok = anularFacturaYDevolverStock(f.id, motivo);
      if (ok) {
        toast.success(`Factura ${f.numero_factura} anulada. Mercadería devuelta al stock de bodega.`);
        if (facturaSeleccionada?.factura.id === f.id) {
          setFacturaSeleccionada(null);
        }
      }
    }
  };

  const facturasFiltradas = facturas.filter(f => {
    if (estadoFiltro !== 'todos' && f.estado !== estadoFiltro) return false;
    if (metodoFiltro !== 'todos' && f.metodo_pago !== metodoFiltro) return false;
    if (busqueda.trim()) {
      const q = busqueda.toLowerCase();
      const cli = getCliente(f.cliente_id);
      const nom = (cli.nombre_completo_o_razon || cli.nombre_completo || '').toLowerCase();
      const doc = (cli.numero_documento || cli.documento || '').toLowerCase();
      return (
        f.numero_factura.toString().toLowerCase().includes(q) ||
        nom.includes(q) ||
        doc.includes(q)
      );
    }
    return true;
  });

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Cabecera */}
      <div className="bg-card border border-border rounded-2xl p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold tracking-tight flex items-center gap-2.5">
            <FileText className="w-6 h-6 text-primary" />
            <span>Historial de Ventas, Facturas y Devoluciones</span>
            <span className={`px-2 py-0.5 rounded-md text-[10px] uppercase font-black border ${
              usuarioActual.rol === 'cajero' 
                ? 'bg-emerald-500/15 text-emerald-600 border-emerald-500/30' 
                : 'bg-purple-500/15 text-purple-600 border-purple-500/30'
            }`}>
              {usuarioActual.rol === 'cajero' ? 'Portal Cajero (Reimpresiones)' : 'Modo Admin'}
            </span>
          </h2>
          <p className="text-sm text-muted-foreground mt-1">
            {usuarioActual.rol === 'cajero'
              ? 'Revisa comprobantes emitidos y reimprime tickets térmicos de tus cobros en caja.'
              : 'Revisa comprobantes emitidos, reimprime tickets térmicos de 80mm o gestiona devoluciones de mercadería con restauración automática de stock.'}
          </p>
        </div>

        <div className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-secondary/80 border border-border text-xs font-bold text-muted-foreground">
          <span>Facturas totales: <span className="text-foreground font-mono">{facturas.length}</span></span>
        </div>
      </div>

      {/* Buscador y Filtros */}
      <div className="bg-card border border-border rounded-2xl p-5 shadow-sm space-y-4">
        <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
          <div className="relative w-full md:w-80">
            <Search className="w-4 h-4 absolute left-3.5 top-3.5 text-muted-foreground" />
            <input
              type="text"
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              placeholder="Buscar por #FAC, cliente o NIT..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-border bg-background text-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary/50"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-muted-foreground" />
              <select
                value={estadoFiltro}
                onChange={(e) => setEstadoFiltro(e.target.value)}
                className="px-3 py-2 rounded-xl border border-border bg-background text-xs font-bold focus:outline-none focus:ring-2 focus:ring-primary/50 cursor-pointer"
              >
                <option value="todos">Todos los Estados</option>
                <option value="PAGADA">PAGADA (Completada)</option>
                <option value="ANULADA_DEVOLUCION">ANULADA / DEVOLUCIÓN</option>
              </select>
            </div>

            <select
              value={metodoFiltro}
              onChange={(e) => setMetodoFiltro(e.target.value)}
              className="px-3 py-2 rounded-xl border border-border bg-background text-xs font-bold focus:outline-none focus:ring-2 focus:ring-primary/50 cursor-pointer"
            >
              <option value="todos">Todos los Métodos de Pago</option>
              <option value="EFECTIVO">Efectivo</option>
              <option value="TARJETA">Tarjeta</option>
              <option value="TRANSFERENCIA">Transferencia</option>
              <option value="MIXTO_CREDITO">Mixto / Crédito</option>
            </select>
          </div>
        </div>
      </div>

      {/* Tabla de Facturas */}
      <div className="bg-card border border-border rounded-2xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-border bg-muted/40 text-muted-foreground font-bold text-xs uppercase tracking-wider">
                <th className="py-4 px-5">No. Factura</th>
                <th className="py-4 px-4">Fecha & Cajero</th>
                <th className="py-4 px-4">Cliente / Empresa</th>
                <th className="py-4 px-4">Método Pago</th>
                <th className="py-4 px-4 text-right">Total ({configuracion.simbolo_moneda})</th>
                <th className="py-4 px-4 text-center">Estado</th>
                <th className="py-4 px-5 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60 text-sm">
              {facturasFiltradas.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-muted-foreground">
                    <FileText className="w-12 h-12 mx-auto mb-3 opacity-30" />
                    <p className="font-bold">No se encontraron facturas con los filtros seleccionados.</p>
                  </td>
                </tr>
              ) : (
                facturasFiltradas.map((fac) => {
                  const cli = getCliente(fac.cliente_id);
                  const anulada = fac.estado === 'ANULADA_DEVOLUCION';

                  return (
                    <tr key={fac.id} className={`hover:bg-accent/40 transition-colors ${anulada ? 'bg-red-500/5 opacity-80' : ''}`}>
                      {/* No Factura */}
                      <td className="py-4 px-5 font-mono font-extrabold text-foreground">
                        {fac.numero_factura}
                      </td>

                      {/* Fecha y Usuario */}
                      <td className="py-4 px-4 text-xs">
                        <div className="flex items-center gap-1.5 font-bold text-foreground">
                          <Calendar className="w-3.5 h-3.5 text-muted-foreground" />
                          <span>{new Date(fac.fecha_emision).toLocaleDateString()}</span>
                        </div>
                        <p className="text-[11px] text-muted-foreground mt-0.5 ml-5">
                          {new Date(fac.fecha_emision).toLocaleTimeString()} | <span className="font-medium text-foreground">{getNombreUsuario(fac.usuario_id)}</span>
                        </p>
                      </td>

                      {/* Cliente */}
                      <td className="py-4 px-4">
                        <p className="font-extrabold text-foreground tracking-tight max-w-[180px] truncate">{cli.nombre_completo_o_razon || cli.nombre_completo || 'Cliente'}</p>
                        <p className="text-xs font-mono text-muted-foreground">{cli.numero_documento || cli.documento || 'S/N'}</p>
                      </td>

                      {/* Método */}
                      <td className="py-4 px-4">
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-secondary text-secondary-foreground border border-border">
                          <CreditCard className="w-3 h-3 text-primary" />
                          <span>{fac.metodo_pago}</span>
                        </span>
                      </td>

                      {/* Total */}
                      <td className={`py-4 px-4 text-right font-mono font-extrabold text-base ${anulada ? 'line-through text-muted-foreground' : 'text-primary'}`}>
                        {configuracion.simbolo_moneda}{fac.total.toLocaleString('es-CO', { minimumFractionDigits: 2 })}
                      </td>

                      {/* Estado */}
                      <td className="py-4 px-4 text-center">
                        <span className={`px-3 py-1 rounded-full text-xs font-extrabold ${
                          anulada 
                            ? 'bg-red-500/15 text-red-600 dark:text-red-400 border border-red-500/30' 
                            : 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30'
                        }`}>
                          {anulada ? 'ANULADA / DEV' : 'PAGADA'}
                        </span>
                      </td>

                      {/* Acciones */}
                      <td className="py-4 px-5 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => abrirDetalle(fac)}
                            className="px-3 py-1.5 rounded-xl bg-secondary hover:bg-primary hover:text-primary-foreground text-xs font-bold transition-all flex items-center gap-1.5 border border-border"
                            title="Ver detalle de factura y reimprimir ticket"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>Detalle</span>
                          </button>

                          {!anulada && usuarioActual.rol === 'admin' && (
                            <button
                              onClick={() => handleAnular(fac)}
                              className="p-2 rounded-xl bg-red-500/10 text-red-600 hover:bg-red-500 hover:text-white transition-all border border-red-500/20"
                              title="Anular factura y devolver ítems al stock (Kárdex)"
                            >
                              <RefreshCcw className="w-4 h-4" />
                            </button>
                          )}
                          {!anulada && usuarioActual.rol !== 'admin' && (
                            <span
                              className="p-2 rounded-xl bg-muted text-muted-foreground/50 border border-border cursor-not-allowed inline-flex"
                              title="🔒 Solo el Administrador puede anular facturas o procesar devoluciones"
                            >
                              <RefreshCcw className="w-4 h-4 opacity-40" />
                            </span>
                          )}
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

      {/* MODAL DETALLE Y REIMPRESIÓN TICKET */}
      {facturaSeleccionada && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-card border border-border rounded-2xl max-w-lg w-full p-6 shadow-2xl animate-in zoom-in-95 duration-200 space-y-5">
            <div className="flex items-center justify-between border-b border-border/60 pb-3">
              <div>
                <h3 className="font-extrabold text-lg flex items-center gap-2">
                  <FileText className="w-5 h-5 text-primary" />
                  <span>Detalle de {facturaSeleccionada.factura.numero_factura}</span>
                </h3>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Emitida el {new Date(facturaSeleccionada.factura.fecha_emision).toLocaleString()} por {getNombreUsuario(facturaSeleccionada.factura.usuario_id)}
                </p>
              </div>
              <button onClick={() => setFacturaSeleccionada(null)} className="text-muted-foreground hover:text-foreground">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Simulación y Previsualización Ticket para Imprimir */}
            <div className="bg-secondary/40 border border-dashed border-border rounded-xl p-5 font-mono text-xs space-y-3 shadow-inner max-h-96 overflow-y-auto">
              <div className="text-center border-b border-border/60 pb-3">
                {configuracion.logo_url && (
                  <img src={configuracion.logo_url} alt="Logo" className="w-10 h-10 object-contain mx-auto mb-1 rounded" />
                )}
                <p className="font-extrabold text-sm uppercase text-foreground">{configuracion.nombre_empresa}</p>
                <p className="text-[11px] text-muted-foreground">NIT: {configuracion.nit_documento}</p>
                <p className="text-[11px] text-muted-foreground">{configuracion.direccion}</p>
              </div>

              <div className="space-y-1 text-muted-foreground">
                <div className="flex justify-between">
                  <span>CLIENTE:</span>
                  <span className="font-bold text-foreground">{facturaSeleccionada.cliente.nombre_completo_o_razon || facturaSeleccionada.cliente.nombre_completo || 'Cliente'}</span>
                </div>
                <div className="flex justify-between">
                  <span>DOCUMENTO:</span>
                  <span>{facturaSeleccionada.cliente.numero_documento || facturaSeleccionada.cliente.documento || 'S/N'}</span>
                </div>
                <div className="flex justify-between">
                  <span>ESTADO:</span>
                  <span className={facturaSeleccionada.factura.estado === 'ANULADA_DEVOLUCION' ? 'text-red-500 font-bold' : 'text-emerald-500 font-bold'}>
                    {facturaSeleccionada.factura.estado}
                  </span>
                </div>
              </div>

              <div className="border-t border-b border-border/60 py-2 space-y-1.5">
                {facturaSeleccionada.detalles.map((d, idx) => (
                  <div key={idx} className="flex justify-between font-medium text-foreground">
                    <div>
                      <span>{d.cantidad}x {d.nombre_producto_snapshot}</span>
                      <p className="text-[10px] text-muted-foreground">SKU: {d.sku_snapshot} | Unit: {configuracion.simbolo_moneda}{d.precio_unitario.toLocaleString()}</p>
                    </div>
                    <span className="font-bold">{configuracion.simbolo_moneda}{d.subtotal.toLocaleString('es-CO')}</span>
                  </div>
                ))}
              </div>

              <div className="space-y-1 text-foreground font-bold">
                <div className="flex justify-between text-muted-foreground font-normal">
                  <span>SUBTOTAL:</span>
                  <span>{configuracion.simbolo_moneda}{facturaSeleccionada.factura.subtotal.toLocaleString('es-CO')}</span>
                </div>
                <div className="flex justify-between text-muted-foreground font-normal">
                  <span>IMPUESTOS:</span>
                  <span>{configuracion.simbolo_moneda}{facturaSeleccionada.factura.impuestos.toLocaleString('es-CO', { minimumFractionDigits: 2 })}</span>
                </div>
                <div className="flex justify-between text-base pt-1 border-t border-border/60">
                  <span>TOTAL:</span>
                  <span className="text-primary">{configuracion.simbolo_moneda}{facturaSeleccionada.factura.total.toLocaleString('es-CO', { minimumFractionDigits: 2 })}</span>
                </div>
              </div>

              {facturaSeleccionada.factura.notas && (
                <div className="border-t border-border/60 pt-2 text-[11px] text-muted-foreground italic">
                  <p>Notas: {facturaSeleccionada.factura.notas}</p>
                </div>
              )}
            </div>

            <div className="flex items-center justify-between gap-3 pt-3 border-t border-border/60">
              {facturaSeleccionada.factura.estado === 'PAGADA' && (
                <button
                  onClick={() => handleAnular(facturaSeleccionada.factura)}
                  className="px-4 py-2.5 rounded-xl bg-red-500/15 text-red-600 hover:bg-red-500 hover:text-white transition-all text-xs font-extrabold flex items-center gap-1.5 border border-red-500/30"
                >
                  <RefreshCcw className="w-4 h-4" />
                  <span>Anular / Devolver Stock</span>
                </button>
              )}

              <div className="flex items-center gap-2 ml-auto">
                <button
                  onClick={() => setFacturaSeleccionada(null)}
                  className="px-4 py-2.5 rounded-xl border border-border text-xs font-bold hover:bg-accent"
                >
                  Cerrar
                </button>
                <button
                  onClick={() => window.print()}
                  className="px-5 py-2.5 rounded-xl bg-primary text-primary-foreground font-extrabold text-xs hover:opacity-90 shadow-lg shadow-primary/25 transition-all flex items-center gap-2"
                >
                  <Printer className="w-4 h-4" />
                  <span>Reimprimir Ticket</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
