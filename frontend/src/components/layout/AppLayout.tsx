import React, { useState } from 'react';
import { Sidebar } from './Sidebar';
import type { AppView } from './Sidebar';
import { AppHeader } from './AppHeader';

interface AppLayoutProps {
  currentView: AppView;
  onSelectView: (view: AppView) => void;
  children: React.ReactNode;
}

export const AppLayout: React.FC<AppLayoutProps> = ({
  currentView,
  onSelectView,
  children
}) => {
  const [isOpenMobile, setIsOpenMobile] = useState(false);

  // Mapeo de títulos por vista para el Header
  const getTitle = (view: AppView): string => {
    switch (view) {
      case 'pos': return 'Caja Registradora / Terminal POS';
      case 'catalogo': return 'Catálogo del Negocio & Productos';
      case 'kardex': return 'Kárdex 360° & Historial de Movimientos';
      case 'auditoria': return 'Auditoría de Bodega, Chequeo & Mermas';
      case 'clientes': return 'Directorio de Clientes & Empresas';
      case 'facturas': return 'Historial de Ventas & Facturación';
      case 'dashboard': return 'Dashboard Analítico & KPIs de Negocio';
      case 'configuracion': return 'Configuración General & Marca Blanca';
      default: return 'Sistema POS & Inventario';
    }
  };

  return (
    <div className="flex h-screen w-full bg-background text-foreground overflow-hidden font-sans">
      {/* Sidebar Colapsable / Responsivo */}
      <Sidebar
        currentView={currentView}
        onSelectView={onSelectView}
        isOpenMobile={isOpenMobile}
        onCloseMobile={() => setIsOpenMobile(false)}
      />

      {/* Área Central de Contenido */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <AppHeader
          onOpenMobileSidebar={() => setIsOpenMobile(true)}
          currentTitle={getTitle(currentView)}
        />

        <main className="flex-1 overflow-y-auto p-4 md:p-6 lg:p-8 bg-muted/20">
          <div className="max-w-7xl mx-auto space-y-6">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
};
