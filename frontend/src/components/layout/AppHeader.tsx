import React from 'react';
import { Menu, Shield, Bell, CheckCircle2, LogOut } from 'lucide-react';
import { ThemeToggle } from './ThemeToggle';
import { useStore } from '@/context/StoreContext';
import { toast } from 'sonner';

interface AppHeaderProps {
  onOpenMobileSidebar: () => void;
  currentTitle: string;
}

export const AppHeader: React.FC<AppHeaderProps> = ({
  onOpenMobileSidebar,
  currentTitle
}) => {
  const { usuarioActual, logout, productos } = useStore();

  const stockBajoCount = productos.filter(p => p.activo && p.stock_actual <= p.stock_minimo).length;

  return (
    <header className="sticky top-0 z-30 h-16 bg-background/80 backdrop-blur-md border-b border-border px-4 lg:px-6 flex items-center justify-between gap-4 transition-all">
      {/* Botón menú móvil y Título de Sección */}
      <div className="flex items-center gap-3">
        <button
          onClick={onOpenMobileSidebar}
          className="lg:hidden p-2 -ml-2 rounded-xl hover:bg-accent text-foreground transition-colors focus:outline-none"
          aria-label="Abrir Menú"
        >
          <Menu className="w-6 h-6" />
        </button>

        <div>
          <h1 className="text-base lg:text-lg font-extrabold text-foreground tracking-tight flex items-center gap-2">
            {currentTitle}
          </h1>
        </div>
      </div>

      {/* Controles del Header: Selector de Rol (Auditoría/Prueba en vivo), Alertas y Modo Oscuro */}
      <div className="flex items-center gap-3">
        {/* Alertas rápidas */}
        {stockBajoCount > 0 ? (
          <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-red-500/10 border border-red-500/30 text-red-600 dark:text-red-400 text-xs font-bold animate-pulse">
            <Bell className="w-3.5 h-3.5" />
            <span>{stockBajoCount} producto(s) por agotarse</span>
          </div>
        ) : (
          <div className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 text-xs font-bold">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Bodega y stock al día</span>
          </div>
        )}

        {/* Perfil del Usuario Autenticado & Botón de Bloqueo/Cerrar Sesión */}
        <div className="flex items-center gap-2 bg-secondary/80 border border-border rounded-xl px-3 py-1.5 shadow-sm">
          <Shield className="w-4 h-4 text-primary" />
          <div className="flex flex-col text-right">
            <span className="text-xs font-bold text-foreground leading-tight">
              {usuarioActual.nombre_completo}
            </span>
            <span className="text-[10px] font-black uppercase text-primary tracking-wider">
              {usuarioActual.rol}
            </span>
          </div>
          <button
            onClick={() => {
              toast.info('Sesión cerrada correctamente. Hasta pronto.');
              logout();
            }}
            className="ml-1 p-1.5 rounded-lg bg-red-500/10 hover:bg-red-500 text-red-600 hover:text-white transition-all border border-red-500/20"
            title="Cerrar sesión (Salir)"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>

        {/* Toggle de Modo Oscuro */}
        <ThemeToggle />
      </div>
    </header>
  );
};
