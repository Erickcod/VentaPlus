import React, { useState } from 'react';
import { 
  ClipboardCheck, 
  Plus, 
  CheckCircle2, 
  Save, 
  ArrowLeft, 
  Info, 
  User, 
  Search,
  X
} from 'lucide-react';
import { useStore } from '@/context/StoreContext';
import type { TipoChequeo, ChequeoInventario } from '@/types';
import { toast } from 'sonner';

export const AuditoriaView: React.FC = () => {
  const { 
    chequeos, 
    detallesChequeo, 
    productos, 
    usuarios, 
    crearChequeo, 
    guardarLineasChequeo, 
    aprobarYAplicarChequeo 
  } = useStore();

  // Vista activa: Lista de sesiones o Sesión específica abierta
  const [chequeoActivoId, setChequeoActivoId] = useState<string | null>(null);

  // Modal Nueva Sesión
  const [modalNuevoOpen, setModalNuevoOpen] = useState(false);
  const [tipoNuevo, setTipoNuevo] = useState<TipoChequeo>('CONTEO_FISICO');
  const [obsNuevo, setObsNuevo] = useState('');

  // Estado temporal de conteo para la sesión activa
  const [lineasBorrador, setLineasBorrador] = useState<{
    producto_id: string;
    stock_teorico: number;
    stock_fisico: number;
    cantidad_danada: number;
    motivo: string;
  }[]>([]);

  const [busquedaProd, setBusquedaProd] = useState('');

  const handleCrearSesion = (e: React.FormEvent) => {
    e.preventDefault();
    const chq = crearChequeo(tipoNuevo, obsNuevo || `Sesión de ${tipoNuevo.replace('_', ' ')}`);
    
    // Inicializar las líneas con todos los productos activos
    const lineasInit = productos.filter(p => p.activo).map(p => ({
      producto_id: p.id,
      stock_teorico: p.stock_actual,
      stock_fisico: p.stock_actual, // por defecto asume teórico hasta que el bodeguero cuente
      cantidad_danada: 0,
      motivo: ''
    }));

    guardarLineasChequeo(chq.id, lineasInit.map(l => ({
      producto_id: l.producto_id,
      stock_teorico: l.stock_teorico,
      stock_fisico_encontrado: l.stock_fisico,
      cantidad_danada_vencida: l.cantidad_danada,
      motivo_detalle: l.motivo
    })));

    setLineasBorrador(lineasInit);
    setChequeoActivoId(chq.id);
    setModalNuevoOpen(false);
    setObsNuevo('');
    toast.success(`Sesión ${chq.codigo_chequeo} abierta. Puedes empezar el conteo físico en bodega.`);
  };

  const abrirSesionExistente = (chq: ChequeoInventario) => {
    setChequeoActivoId(chq.id);
    const dets = detallesChequeo.filter(d => d.chequeo_id === chq.id);
    setLineasBorrador(dets.map(d => ({
      producto_id: d.producto_id,
      stock_teorico: d.stock_teorico,
      stock_fisico: d.stock_fisico_encontrado,
      cantidad_danada: d.cantidad_danada_vencida,
      motivo: d.motivo_detalle || ''
    })));
  };

  const handleActualizarLinea = (prodId: string, campo: 'stock_fisico' | 'cantidad_danada' | 'motivo', valor: any) => {
    setLineasBorrador(prev => prev.map(l => {
      if (l.producto_id !== prodId) return l;
      return {
        ...l,
        [campo]: campo === 'motivo' ? valor : Math.max(0, Number(valor))
      };
    }));
  };

  const handleGuardarBorrador = () => {
    if (!chequeoActivoId) return;
    guardarLineasChequeo(chequeoActivoId, lineasBorrador.map(l => ({
      producto_id: l.producto_id,
      stock_teorico: l.stock_teorico,
      stock_fisico_encontrado: l.stock_fisico,
      cantidad_danada_vencida: l.cantidad_danada,
      motivo_detalle: l.motivo
    })));
    toast.success('Borrador de conteo guardado en base de datos.');
  };

  const handleAprobarYFinalizar = () => {
    if (!chequeoActivoId) return;
    const chq = chequeos.find(c => c.id === chequeoActivoId);
    if (!chq) return;

    // Guardar primero por si acaso
    handleGuardarBorrador();

    // Confirmación con resumen de impacto
    const conDiferencia = lineasBorrador.filter(l => ((l.stock_fisico - l.cantidad_danada) - l.stock_teorico) !== 0 || l.cantidad_danada > 0);

    if (confirm(`¿Estás seguro de FINALIZAR Y APLICAR el chequeo "${chq.codigo_chequeo}"?\n\nSe impactarán ${conDiferencia.length} ítem(s) en el Kárdex con ajustes por merma y diferencia de conteo.`)) {
      const ok = aprobarYAplicarChequeo(chequeoActivoId);
      if (ok) {
        toast.success('¡Chequeo aplicado con éxito! El Kárdex y las existencias han sido actualizadas.');
        setChequeoActivoId(null);
      }
    }
  };

  const getNombreUsuario = (id: string) => usuarios.find(u => u.id === id)?.nombre_completo || 'Staff';
  const getProd = (id: string) => productos.find(p => p.id === id);

  const chequeoActivo = chequeos.find(c => c.id === chequeoActivoId);

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* SI NO HAY SESIÓN ACTIVA SELECCIONADA: MOSTRAR LISTA DE CHEQUEOS */}
      {!chequeoActivoId ? (
        <>
          <div className="bg-card border border-border rounded-2xl p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-extrabold tracking-tight flex items-center gap-2.5">
                <ClipboardCheck className="w-6 h-6 text-amber-500" />
                <span>Auditoría de Bodega, Conteo Físico y Control de Mermas</span>
              </h2>
              <p className="text-sm text-muted-foreground mt-1">
                Módulo especializado para registrar discrepancias, mercancía dañada o robos sin alterar la limpieza contable ni el historial.
              </p>
            </div>

            <button
              onClick={() => setModalNuevoOpen(true)}
              className="px-5 py-2.5 rounded-xl bg-amber-500 text-white font-extrabold text-xs hover:bg-amber-600 shadow-lg shadow-amber-500/25 transition-all flex items-center gap-2 flex-shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>Nueva Sesión de Chequeo / Merma</span>
            </button>
          </div>

          {/* Tarjeta Informativa del Flujo */}
          <div className="bg-gradient-to-r from-amber-500/10 via-orange-500/10 to-transparent border border-amber-500/30 rounded-2xl p-5 flex items-start gap-3.5">
            <Info className="w-5 h-5 text-amber-500 flex-shrink-0 mt-0.5" />
            <div className="text-xs space-y-1 text-foreground">
              <p className="font-extrabold">¿Cómo funciona la Auditoría de Inventario?</p>
              <p className="text-muted-foreground leading-relaxed">
                1. Abre una sesión al ir a bodega (`CONTEO_FISICO` o `REPORTE_MERMA_DANO`). <br />
                2. Ingresa cuánto cuentas realmente y si encuentras unidades rotas o vencidas, regístralas en **Dañado/Vencido** con su motivo. <br />
                3. Al presionar **Aprobar y Aplicar**, el sistema genera los movimientos exactos en el Kárdex y calibra las existencias automáticamente.
              </p>
            </div>
          </div>

          {/* Tabla de Sesiones de Chequeo */}
          <div className="bg-card border border-border rounded-2xl shadow-sm overflow-hidden">
            <div className="p-4 border-b border-border bg-muted/30 flex items-center justify-between">
              <h3 className="font-extrabold text-sm text-foreground">Historial de Sesiones y Conteos</h3>
              <span className="text-xs text-muted-foreground font-medium">{chequeos.length} sesiones registradas</span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-border bg-muted/40 text-muted-foreground font-bold text-xs uppercase tracking-wider">
                    <th className="py-4 px-5">Código</th>
                    <th className="py-4 px-4">Tipo de Sesión</th>
                    <th className="py-4 px-4">Responsable</th>
                    <th className="py-4 px-4">Fecha Inicio / Cierre</th>
                    <th className="py-4 px-4">Observaciones</th>
                    <th className="py-4 px-4 text-center">Estado</th>
                    <th className="py-4 px-5 text-right">Acción</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60 text-sm">
                  {chequeos.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="py-12 text-center text-muted-foreground">
                        <ClipboardCheck className="w-12 h-12 mx-auto mb-3 opacity-30 text-amber-500" />
                        <p className="font-bold">Aún no has abierto ninguna sesión de conteo ni reporte de merma.</p>
                        <p className="text-xs mt-1">Haz clic en "Nueva Sesión" para comenzar tu primera auditoría.</p>
                      </td>
                    </tr>
                  ) : (
                    chequeos.map((chq) => (
                      <tr key={chq.id} className="hover:bg-accent/40 transition-colors">
                        <td className="py-4 px-5 font-mono font-extrabold text-foreground">
                          {chq.codigo_chequeo}
                        </td>
                        <td className="py-4 px-4">
                          <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-secondary text-secondary-foreground border border-border">
                            {chq.tipo.replace('_', ' ')}
                          </span>
                        </td>
                        <td className="py-4 px-4 font-medium text-foreground flex items-center gap-1.5">
                          <User className="w-3.5 h-3.5 text-muted-foreground" />
                          <span>{getNombreUsuario(chq.usuario_id)}</span>
                        </td>
                        <td className="py-4 px-4 font-mono text-xs text-muted-foreground">
                          <div><span className="font-bold">Inicio:</span> {new Date(chq.fecha_inicio).toLocaleString()}</div>
                          {chq.fecha_cierre && (
                            <div><span className="font-bold">Cierre:</span> {new Date(chq.fecha_cierre).toLocaleString()}</div>
                          )}
                        </td>
                        <td className="py-4 px-4 text-xs text-muted-foreground max-w-xs truncate" title={chq.observaciones}>
                          {chq.observaciones || '---'}
                        </td>
                        <td className="py-4 px-4 text-center">
                          <span className={`
                            px-3 py-1 rounded-full text-xs font-extrabold
                            ${chq.estado === 'BORRADOR_EN_PROCESO' 
                              ? 'bg-amber-500/20 text-amber-600 dark:text-amber-400 border border-amber-500/30 animate-pulse' 
                              : 'bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30'
                            }
                          `}>
                            {chq.estado === 'BORRADOR_EN_PROCESO' ? 'EN CONTEO / BORRADOR' : 'APROBADO Y APLICADO'}
                          </span>
                        </td>
                        <td className="py-4 px-5 text-right">
                          <button
                            onClick={() => abrirSesionExistente(chq)}
                            className={`px-3.5 py-1.5 rounded-xl text-xs font-extrabold transition-all ${
                              chq.estado === 'BORRADOR_EN_PROCESO'
                                ? 'bg-amber-500 text-white hover:bg-amber-600 shadow-md'
                                : 'bg-secondary hover:bg-accent border border-border text-foreground'
                            }`}
                          >
                            {chq.estado === 'BORRADOR_EN_PROCESO' ? 'Continuar Conteo ->' : 'Ver Detalle'}
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      ) : (
        /* VISTA DE SESIÓN DE CONTEO EN VIVO / HOJA DE TRABAJO */
        chequeoActivo && (
          <div className="space-y-6">
            {/* Cabecera de la Sesión abierta */}
            <div className="bg-card border border-border rounded-2xl p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <button
                  onClick={() => setChequeoActivoId(null)}
                  className="p-2.5 rounded-xl border border-border bg-secondary hover:bg-accent text-foreground transition-colors flex items-center gap-1.5 text-xs font-bold"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Volver a Sesiones</span>
                </button>

                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-xl font-extrabold text-foreground tracking-tight font-mono">
                      {chequeoActivo.codigo_chequeo}
                    </h2>
                    <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
                      chequeoActivo.estado === 'BORRADOR_EN_PROCESO' 
                        ? 'bg-amber-500/20 text-amber-600 border border-amber-500/30' 
                        : 'bg-emerald-500/20 text-emerald-600 border border-emerald-500/30'
                    }`}>
                      {chequeoActivo.estado === 'BORRADOR_EN_PROCESO' ? 'CONTEO EN CURSO' : 'SESIÓN CERRADA'}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    Tipo: <span className="font-bold text-foreground">{chequeoActivo.tipo}</span> | Responsable: <span className="font-bold text-foreground">{getNombreUsuario(chequeoActivo.usuario_id)}</span>
                  </p>
                </div>
              </div>

              {chequeoActivo.estado === 'BORRADOR_EN_PROCESO' && (
                <div className="flex items-center gap-3">
                  <button
                    onClick={handleGuardarBorrador}
                    className="px-4 py-2.5 rounded-xl border border-border bg-secondary text-secondary-foreground text-xs font-extrabold hover:bg-accent transition-colors flex items-center gap-2"
                  >
                    <Save className="w-4 h-4 text-blue-500" />
                    <span>Guardar Progreso</span>
                  </button>

                  <button
                    onClick={handleAprobarYFinalizar}
                    className="px-5 py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-extrabold hover:bg-emerald-500 shadow-lg shadow-emerald-600/25 transition-all flex items-center gap-2"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Aprobar y Aplicar al Kárdex</span>
                  </button>
                </div>
              )}
            </div>

            {/* Buscador dentro de la hoja de conteo */}
            <div className="bg-card border border-border rounded-2xl p-4 shadow-sm flex items-center justify-between gap-4">
              <div className="relative w-full max-w-md">
                <Search className="w-4 h-4 absolute left-3.5 top-3 text-muted-foreground" />
                <input
                  type="text"
                  value={busquedaProd}
                  onChange={(e) => setBusquedaProd(e.target.value)}
                  placeholder="Filtrar por nombre o SKU en la hoja de conteo..."
                  className="w-full pl-10 pr-4 py-2 rounded-xl border border-border bg-background text-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary/50"
                />
              </div>

              <div className="text-xs font-bold text-muted-foreground">
                Ítems totales en hoja: <span className="text-foreground">{lineasBorrador.length}</span>
              </div>
            </div>

            {/* Hoja de Trabajo de Conteo Físico y Mermas */}
            <div className="bg-card border border-border rounded-2xl shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-border bg-muted/40 text-muted-foreground font-bold text-xs uppercase tracking-wider">
                      <th className="py-4 px-5">Producto & SKU</th>
                      <th className="py-4 px-4 text-center">Stock Teórico (Sistema)</th>
                      <th className="py-4 px-4 text-center bg-amber-500/5">Conteo Físico Real</th>
                      <th className="py-4 px-4 text-center bg-red-500/5">Dañado / Roto / Vencido</th>
                      <th className="py-4 px-4 text-center">Diferencia Neta</th>
                      <th className="py-4 px-5">Motivo / Causa Específica</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/60 text-sm">
                    {lineasBorrador
                      .filter(l => {
                        if (!busquedaProd.trim()) return true;
                        const p = getProd(l.producto_id);
                        if (!p) return false;
                        return p.nombre.toLowerCase().includes(busquedaProd.toLowerCase()) || p.sku.toLowerCase().includes(busquedaProd.toLowerCase());
                      })
                      .map((lin) => {
                        const prod = getProd(lin.producto_id);
                        if (!prod) return null;

                        const dif = (lin.stock_fisico - lin.cantidad_danada) - lin.stock_teorico;
                        const editable = chequeoActivo.estado === 'BORRADOR_EN_PROCESO';

                        return (
                          <tr key={lin.producto_id} className="hover:bg-accent/40 transition-colors">
                            {/* Producto */}
                            <td className="py-4 px-5">
                              <p className="font-extrabold text-foreground tracking-tight">{prod.nombre}</p>
                              <p className="text-xs font-mono text-muted-foreground">SKU: {prod.sku} | Unidad: {prod.unidad_medida}</p>
                            </td>

                            {/* Stock Teórico */}
                            <td className="py-4 px-4 text-center font-mono font-bold text-muted-foreground">
                              {lin.stock_teorico}
                            </td>

                            {/* Conteo Físico */}
                            <td className="py-4 px-4 text-center bg-amber-500/5">
                              <input
                                type="number"
                                min="0"
                                disabled={!editable}
                                value={lin.stock_fisico}
                                onChange={(e) => handleActualizarLinea(prod.id, 'stock_fisico', e.target.value)}
                                className={`w-24 text-center px-2 py-1.5 rounded-xl border font-mono font-extrabold text-base focus:outline-none ${
                                  editable 
                                    ? 'border-border bg-background focus:ring-2 focus:ring-amber-500 text-foreground' 
                                    : 'border-transparent bg-transparent text-foreground cursor-not-allowed'
                                }`}
                              />
                            </td>

                            {/* Cantidad Dañada / Vencida */}
                            <td className="py-4 px-4 text-center bg-red-500/5">
                              <input
                                type="number"
                                min="0"
                                disabled={!editable}
                                value={lin.cantidad_danada}
                                onChange={(e) => handleActualizarLinea(prod.id, 'cantidad_danada', e.target.value)}
                                className={`w-20 text-center px-2 py-1.5 rounded-xl border font-mono font-bold focus:outline-none ${
                                  editable 
                                    ? 'border-border bg-background focus:ring-2 focus:ring-red-500 text-red-600 dark:text-red-400' 
                                    : 'border-transparent bg-transparent text-red-500 cursor-not-allowed'
                                }`}
                              />
                            </td>

                            {/* Diferencia */}
                            <td className="py-4 px-4 text-center font-mono font-extrabold">
                              {dif === 0 ? (
                                <span className="text-muted-foreground bg-muted px-2.5 py-1 rounded-full text-xs">0 (Exacto)</span>
                              ) : dif > 0 ? (
                                <span className="text-emerald-600 dark:text-emerald-400 bg-emerald-500/15 px-2.5 py-1 rounded-full text-xs border border-emerald-500/30">+{dif} (Sobrante)</span>
                              ) : (
                                <span className="text-red-600 dark:text-red-400 bg-red-500/15 px-2.5 py-1 rounded-full text-xs border border-red-500/30">{dif} (Faltante)</span>
                              )}
                            </td>

                            {/* Motivo */}
                            <td className="py-4 px-5">
                              <input
                                type="text"
                                disabled={!editable}
                                value={lin.motivo}
                                onChange={(e) => handleActualizarLinea(prod.id, 'motivo', e.target.value)}
                                placeholder="Ej: Gotera en estante / Caja rota..."
                                className={`w-full px-3 py-1.5 rounded-xl border text-xs font-medium focus:outline-none ${
                                  editable 
                                    ? 'border-border bg-background focus:ring-2 focus:ring-primary/50 text-foreground' 
                                    : 'border-transparent bg-transparent text-muted-foreground cursor-not-allowed'
                                }`}
                              />
                            </td>
                          </tr>
                        );
                      })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )
      )}

      {/* MODAL NUEVA SESIÓN DE AUDITORÍA */}
      {modalNuevoOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-card border border-border rounded-2xl max-w-md w-full p-6 shadow-2xl animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between border-b border-border/60 pb-3 mb-4">
              <h3 className="font-extrabold text-lg flex items-center gap-2 text-amber-500">
                <ClipboardCheck className="w-5 h-5" />
                <span>Abrir Sesión de Auditoría</span>
              </h3>
              <button onClick={() => setModalNuevoOpen(false)} className="text-muted-foreground hover:text-foreground">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCrearSesion} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1.5">
                  Tipo de Chequeo o Reporte
                </label>
                <select
                  value={tipoNuevo}
                  onChange={(e) => setTipoNuevo(e.target.value as TipoChequeo)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-background text-sm font-bold focus:outline-none focus:ring-2 focus:ring-amber-500 cursor-pointer"
                >
                  <option value="CONTEO_FISICO">Conteo Físico General de Bodega</option>
                  <option value="AUDITORIA_ROBUSTA">Auditoría Robusta por Supervisión</option>
                  <option value="REPORTE_MERMA_DANO">Reporte Expreso de Merma / Daño en Mercadería</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1.5">
                  Observaciones Generales de Apertura
                </label>
                <textarea
                  rows={3}
                  value={obsNuevo}
                  onChange={(e) => setObsNuevo(e.target.value)}
                  placeholder="Ej: Conteo del estante A al C. Supervisado por Don José..."
                  className="w-full px-3.5 py-2 rounded-xl border border-border bg-background text-sm font-medium focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-border/60">
                <button
                  type="button"
                  onClick={() => setModalNuevoOpen(false)}
                  className="px-4 py-2 rounded-xl border border-border text-xs font-bold hover:bg-accent"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-amber-500 text-white text-xs font-extrabold hover:bg-amber-600 shadow-lg shadow-amber-500/25 transition-all flex items-center gap-1.5"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Comenzar Conteo en Bodega</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
