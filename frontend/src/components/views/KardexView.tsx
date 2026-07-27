import React, { useState } from 'react';
import { 
  History, 
  Search, 
  Filter, 
  ArrowDownLeft, 
  ArrowUpRight, 
  RefreshCcw, 
  AlertOctagon, 
  Calendar, 
  User, 
  FileCheck,
  ShieldCheck
} from 'lucide-react';
import { useStore } from '@/context/StoreContext';
import type { TipoMovimiento } from '@/types';

export const KardexView: React.FC = () => {
  const { configuracion, movimientos, productos, usuarios } = useStore();

  const [busqueda, setBusqueda] = useState('');
  const [tipoFiltro, setTipoFiltro] = useState<string>('todos');
  const [productoFiltro, setProductoFiltro] = useState<string>('todos');

  const getNombreProd = (id: string) => {
    const p = productos.find(x => x.id === id);
    return p ? `${p.nombre} (${p.sku})` : 'Producto desconocido';
  };

  const getNombreUsuario = (id: string) => {
    const u = usuarios.find(x => x.id === id);
    return u ? u.nombre_completo : 'Usuario Sistema';
  };

  const formatearTipo = (tipo: TipoMovimiento) => {
    switch (tipo) {
      case 'ENTRADA_COMPRA':
        return { label: 'ENTRADA (COMPRA)', icon: <ArrowDownLeft className="w-4 h-4 text-emerald-500" />, color: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30' };
      case 'SALIDA_VENTA':
        return { label: 'SALIDA (VENTA)', icon: <ArrowUpRight className="w-4 h-4 text-blue-500" />, color: 'bg-blue-500/15 text-blue-600 dark:text-blue-400 border-blue-500/30' };
      case 'ANULACION_VENTA_DEVOLUCION':
        return { label: 'DEVOLUCIÓN / ANUL.', icon: <RefreshCcw className="w-4 h-4 text-purple-500" />, color: 'bg-purple-500/15 text-purple-600 dark:text-purple-400 border-purple-500/30' };
      case 'AJUSTE_POSITIVO_CONTEO':
        return { label: 'AJUSTE (+)', icon: <ArrowDownLeft className="w-4 h-4 text-teal-500" />, color: 'bg-teal-500/15 text-teal-600 dark:text-teal-400 border-teal-500/30' };
      case 'AJUSTE_NEGATIVO_CONTEO':
        return { label: 'AJUSTE (-)', icon: <ArrowUpRight className="w-4 h-4 text-amber-500" />, color: 'bg-amber-500/15 text-amber-600 border-amber-500/30' };
      case 'MERMA_DANO_VENCIMIENTO':
        return { label: 'MERMA / DAÑO', icon: <AlertOctagon className="w-4 h-4 text-red-500" />, color: 'bg-red-500/15 text-red-600 dark:text-red-400 border-red-500/30' };
      default:
        return { label: tipo, icon: <History className="w-4 h-4" />, color: 'bg-secondary text-secondary-foreground' };
    }
  };

  // Filtrado
  const movimientosFiltrados = movimientos.filter(m => {
    if (tipoFiltro !== 'todos' && m.tipo_movimiento !== tipoFiltro) return false;
    if (productoFiltro !== 'todos' && m.producto_id !== productoFiltro) return false;
    if (busqueda.trim()) {
      const q = busqueda.toLowerCase();
      const nombreProd = getNombreProd(m.producto_id).toLowerCase();
      const motivo = m.motivo.toLowerCase();
      return nombreProd.includes(q) || motivo.includes(q);
    }
    return true;
  });

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Cabecera */}
      <div className="bg-card border border-border rounded-2xl p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold tracking-tight flex items-center gap-2.5">
            <History className="w-6 h-6 text-primary" />
            <span>Historial 360° y Registro Completo de Bodega</span>
          </h2>
          <p className="text-sm text-muted-foreground mt-1">
            "El corazón de tu inventario": ningún producto entra ni sale del local o bodega sin registrar su fecha, usuario responsable, costo y motivo exacto.
          </p>
        </div>

        <div className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-secondary/80 border border-border text-xs font-bold text-muted-foreground">
          <ShieldCheck className="w-4 h-4 text-primary" />
          <span>Registro Auditado 100% Protegido</span>
        </div>
      </div>

      {/* Filtros y Buscador */}
      <div className="bg-card border border-border rounded-2xl p-5 shadow-sm space-y-4">
        <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
          <div className="relative w-full md:w-80">
            <Search className="w-4 h-4 absolute left-3.5 top-3.5 text-muted-foreground" />
            <input
              type="text"
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              placeholder="Buscar por producto, justificación, factura..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-border bg-background text-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary/50"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-muted-foreground" />
              <select
                value={tipoFiltro}
                onChange={(e) => setTipoFiltro(e.target.value)}
                className="px-3 py-2 rounded-xl border border-border bg-background text-xs font-bold focus:outline-none focus:ring-2 focus:ring-primary/50 cursor-pointer"
              >
                <option value="todos">Todos los Movimientos</option>
                <option value="ENTRADA_COMPRA">Entradas por Compra</option>
                <option value="SALIDA_VENTA">Salidas por Venta POS</option>
                <option value="ANULACION_VENTA_DEVOLUCION">Anulaciones / Devoluciones</option>
                <option value="AJUSTE_POSITIVO_CONTEO">Ajuste Positivo (+)</option>
                <option value="AJUSTE_NEGATIVO_CONTEO">Ajuste Negativo (-)</option>
                <option value="MERMA_DANO_VENCIMIENTO">Mermas y Daños</option>
              </select>
            </div>

            <select
              value={productoFiltro}
              onChange={(e) => setProductoFiltro(e.target.value)}
              className="px-3 py-2 rounded-xl border border-border bg-background text-xs font-bold focus:outline-none focus:ring-2 focus:ring-primary/50 cursor-pointer max-w-[200px] truncate"
            >
              <option value="todos">Todos los Productos</option>
              {productos.map(p => (
                <option key={p.id} value={p.id}>{p.nombre} ({p.sku})</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Tabla del Historial de Movimientos */}
      <div className="bg-card border border-border rounded-2xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-border bg-muted/40 text-muted-foreground font-bold text-xs uppercase tracking-wider">
                <th className="py-4 px-5">Fecha & Hora</th>
                <th className="py-4 px-4">Tipo de Movimiento</th>
                <th className="py-4 px-4">Producto & SKU</th>
                <th className="py-4 px-4 text-center">Cantidad</th>
                <th className="py-4 px-4 text-right">Costo Unit.</th>
                <th className="py-4 px-4 text-center">Stock Anterior</th>
                <th className="py-4 px-4 text-center">Stock Resultante</th>
                <th className="py-4 px-5">Responsable & Justificación</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60 text-sm">
              {movimientosFiltrados.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-muted-foreground">
                    <History className="w-12 h-12 mx-auto mb-3 opacity-30" />
                    <p className="font-bold">No hay movimientos registrados en el Kárdex para este filtro.</p>
                  </td>
                </tr>
              ) : (
                movimientosFiltrados.map((mov) => {
                  const t = formatearTipo(mov.tipo_movimiento);
                  return (
                    <tr key={mov.id} className="hover:bg-accent/40 transition-colors">
                      {/* Fecha */}
                      <td className="py-4 px-5 whitespace-nowrap text-xs font-mono text-muted-foreground">
                        <div className="flex items-center gap-1.5 font-bold text-foreground">
                          <Calendar className="w-3.5 h-3.5 text-muted-foreground" />
                          <span>{new Date(mov.fecha_movimiento).toLocaleDateString()}</span>
                        </div>
                        <p className="text-[11px] ml-5">{new Date(mov.fecha_movimiento).toLocaleTimeString()}</p>
                      </td>

                      {/* Tipo */}
                      <td className="py-4 px-4 whitespace-nowrap">
                        <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold border ${t.color}`}>
                          {t.icon}
                          <span>{t.label}</span>
                        </span>
                      </td>

                      {/* Producto */}
                      <td className="py-4 px-4 font-bold text-foreground max-w-[220px] truncate">
                        {getNombreProd(mov.producto_id)}
                      </td>

                      {/* Cantidad */}
                      <td className="py-4 px-4 text-center font-mono font-extrabold text-base">
                        {mov.tipo_movimiento === 'SALIDA_VENTA' || mov.tipo_movimiento === 'AJUSTE_NEGATIVO_CONTEO' || mov.tipo_movimiento === 'MERMA_DANO_VENCIMIENTO' 
                          ? <span className="text-red-500">-{mov.cantidad}</span>
                          : <span className="text-emerald-500">+{mov.cantidad}</span>
                        }
                      </td>

                      {/* Costo congelado */}
                      <td className="py-4 px-4 text-right font-mono font-bold text-muted-foreground">
                        {configuracion.simbolo_moneda}{mov.costo_unitario.toLocaleString('es-CO')}
                      </td>

                      {/* Stock anterior */}
                      <td className="py-4 px-4 text-center font-mono text-xs text-muted-foreground">
                        {mov.stock_anterior}
                      </td>

                      {/* Stock resultante */}
                      <td className="py-4 px-4 text-center font-mono font-extrabold text-primary">
                        {mov.stock_resultante}
                      </td>

                      {/* Responsable & Justificación */}
                      <td className="py-4 px-5">
                        <div className="flex items-center gap-1.5 text-xs font-bold text-foreground">
                          <User className="w-3.5 h-3.5 text-primary" />
                          <span>{getNombreUsuario(mov.usuario_id)}</span>
                        </div>
                        <p className="text-xs text-muted-foreground mt-0.5 flex items-center gap-1">
                          <FileCheck className="w-3.5 h-3.5 flex-shrink-0" />
                          <span className="truncate max-w-[250px]" title={mov.motivo}>{mov.motivo}</span>
                        </p>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
