import React from 'react';
import { 
  ShoppingCart, 
  Package, 
  History, 
  ClipboardCheck, 
  Users, 
  FileText, 
  BarChart3, 
  Settings, 
  Store,
  ChevronRight
} from 'lucide-react';
import { useStore } from '@/context/StoreContext';

export type AppView = 'pos' | 'catalogo' | 'kardex' | 'auditoria' | 'clientes' | 'facturas' | 'dashboard' | 'configuracion' | 'empleados';

interface SidebarProps {
  currentView: AppView;
  onSelectView: (view: AppView) => void;
  isOpenMobile: boolean;
  onCloseMobile: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  currentView,
  onSelectView,
  isOpenMobile,
  onCloseMobile
}) => {
  const { configuracion, usuarioActual, productos } = useStore();

  // Calcular alertas en tiempo real para mostrar badges
  const stockBajoCount = productos.filter(p => p.activo && p.stock_actual <= p.stock_minimo).length;

  const navItems: { id: AppView; label: string; icon: React.ReactNode; badge?: number | string; roles: string[] }[] = [
    { id: 'pos', label: 'Caja de Cobro (POS)', icon: <ShoppingCart className="w-5 h-5" />, roles: ['admin', 'cajero'] },
    { id: 'catalogo', label: 'Lista de Productos y Precios', icon: <Package className="w-5 h-5" />, badge: stockBajoCount > 0 ? stockBajoCount : undefined, roles: ['admin', 'bodeguero'] },
    { id: 'kardex', label: 'Historial de Entradas y Salidas', icon: <History className="w-5 h-5" />, roles: ['admin', 'bodeguero'] },
    { id: 'auditoria', label: 'Revisión y Ajustes de Stock', icon: <ClipboardCheck className="w-5 h-5 text-amber-500" />, roles: ['admin', 'bodeguero'] },
    { id: 'clientes', label: 'Directorio de Clientes', icon: <Users className="w-5 h-5" />, roles: ['admin', 'cajero'] },
    { id: 'empleados', label: 'Equipo y Personal', icon: <Users className="w-5 h-5 text-indigo-500" />, roles: ['admin'] },
    { id: 'facturas', label: 'Historial de Ventas y Tickets', icon: <FileText className="w-5 h-5" />, roles: ['admin', 'cajero'] },
    { id: 'dashboard', label: 'Estadísticas y Reportes', icon: <BarChart3 className="w-5 h-5 text-emerald-500" />, roles: ['admin'] },
    { id: 'configuracion', label: 'Ajustes del Negocio y Logo', icon: <Settings className="w-5 h-5 text-blue-500" />, roles: ['admin'] },
  ];

  const handleItemClick = (view: AppView) => {
    onSelectView(view);
    onCloseMobile();
  };

  return (
    <>
      {/* Overlay Móvil */}
      {isOpenMobile && (
        <div 
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden transition-opacity" 
          onClick={onCloseMobile}
        />
      )}

      <aside className={`
        fixed lg:static inset-y-0 left-0 z-50
        w-64 bg-card/95 backdrop-blur-xl border-r border-border
        flex flex-col transition-transform duration-300 ease-in-out
        ${isOpenMobile ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        shadow-2xl lg:shadow-none
      `}>
        {/* Cabecera Sidebar / White-label Logo */}
        <div className="p-5 border-b border-border/60 flex items-center gap-3">
          {configuracion.logo_url ? (
            <div className="h-11 max-w-[160px] flex items-center justify-start shrink-0 overflow-hidden py-0.5">
              <img src={configuracion.logo_url} alt="Logo de la Empresa" className="max-h-10 w-auto object-contain transition-transform hover:scale-105 duration-300 drop-shadow-sm" />
            </div>
          ) : (
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-primary via-primary/80 to-primary/60 flex items-center justify-center text-primary-foreground shadow-lg shadow-primary/20 font-bold text-lg shrink-0">
              <Store className="w-6 h-6" />
            </div>
          )}
          <div className="flex-1 min-w-0">
            <h1 className="font-extrabold text-sm tracking-tight text-foreground truncate">
              {configuracion.nombre_empresa}
            </h1>
            <p className="text-[11px] text-muted-foreground font-medium flex items-center gap-1">
              Moneda: <span className="text-primary font-bold">{configuracion.simbolo_moneda}</span> ({configuracion.codigo_moneda})
            </p>
          </div>
        </div>

        {/* Menú Principal */}
        <div className="flex-1 overflow-y-auto py-4 px-3 space-y-1">
          <div className="px-3 pb-2 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
            Módulos del Sistema
          </div>

          {navItems.map((item) => {
            // Verificar si el rol del usuario puede ver esta opción
            const tieneAcceso = item.roles.includes(usuarioActual.rol) || usuarioActual.rol === 'admin';
            if (!tieneAcceso) return null;

            const active = currentView === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleItemClick(item.id)}
                className={`
                  w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium
                  transition-all duration-200 group
                  ${active 
                    ? 'bg-primary text-primary-foreground shadow-md shadow-primary/25 font-semibold' 
                    : 'text-muted-foreground hover:bg-accent hover:text-foreground'
                  }
                `}
              >
                <div className="flex items-center gap-3">
                  <span className={`transition-transform group-hover:scale-110 ${active ? 'text-primary-foreground' : ''}`}>
                    {item.icon}
                  </span>
                  <span>{item.label}</span>
                </div>

                <div className="flex items-center gap-1.5">
                  {item.badge !== undefined && (
                    <span className={`
                      px-2 py-0.5 rounded-full text-[10px] font-bold
                      ${active 
                        ? 'bg-white text-red-600' 
                        : 'bg-red-500/20 text-red-600 dark:text-red-400 border border-red-500/30'
                      }
                    `}>
                      {item.badge}
                    </span>
                  )}
                  <ChevronRight className={`w-4 h-4 transition-transform ${active ? 'opacity-100 translate-x-0.5' : 'opacity-0 -translate-x-1 group-hover:opacity-60 group-hover:translate-x-0'}`} />
                </div>
              </button>
            );
          })}
        </div>

        {/* Indicador de Rol Actual & Alertas RLS/Permisos */}
        <div className="p-4 border-t border-border/60 bg-muted/30">
          <div className="flex items-center gap-3">
            <div className={`w-9 h-9 rounded-full border flex items-center justify-center text-xs font-bold uppercase tracking-wider ${
              usuarioActual.rol === 'admin' 
                ? 'bg-purple-500/20 border-purple-500/40 text-purple-600 dark:text-purple-300' 
                : usuarioActual.rol === 'cajero' 
                ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-600 dark:text-emerald-300' 
                : 'bg-amber-500/20 border-amber-500/40 text-amber-600 dark:text-amber-300'
            }`}>
              {usuarioActual.nombre_completo.substring(0, 2)}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-bold text-foreground truncate">
                {usuarioActual.nombre_completo}
              </p>
              <div className="flex items-center gap-1.5 mt-0.5">
                <span className={`w-2 h-2 rounded-full ${usuarioActual.rol === 'admin' ? 'bg-purple-500' : usuarioActual.rol === 'cajero' ? 'bg-emerald-500' : 'bg-amber-500'}`} />
                <span className="text-[10px] uppercase font-bold text-muted-foreground">
                  Portal: {usuarioActual.rol.toUpperCase()}
                </span>
              </div>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
};
