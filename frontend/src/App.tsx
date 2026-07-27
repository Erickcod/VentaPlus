import { useState, useEffect } from 'react';
import { Toaster } from 'sonner';
import { ThemeProvider } from '@/context/ThemeContext';
import { StoreProvider, useStore } from '@/context/StoreContext';
import { AppLayout } from '@/components/layout/AppLayout';
import type { AppView } from '@/components/layout/Sidebar';

// Vistas del Sistema POS e Inventario
import { POSView } from '@/components/views/POSView';
import { CatalogView } from '@/components/views/CatalogView';
import { KardexView } from '@/components/views/KardexView';
import { AuditoriaView } from '@/components/views/AuditoriaView';
import { ClientesView } from '@/components/views/ClientesView';
import { FacturasView } from '@/components/views/FacturasView';
import { DashboardView } from '@/components/views/DashboardView';
import { StoreConfigView } from '@/components/views/StoreConfigView';
import { EmpleadosView } from '@/components/views/EmpleadosView';
import { LoginView } from '@/components/views/LoginView';

export function POSApplication() {
  const [currentView, setCurrentView] = useState<AppView>('pos');
  const { usuarioActual, isAuthenticated } = useStore();

  // Redirección y protección de rutas por rol (RBAC en vivo)
  useEffect(() => {
    if (usuarioActual.rol === 'cajero') {
      const vistasCajero: AppView[] = ['pos', 'clientes', 'facturas'];
      if (!vistasCajero.includes(currentView)) {
        setCurrentView('pos');
      }
    } else if (usuarioActual.rol === 'bodeguero') {
      const vistasBodeguero: AppView[] = ['catalogo', 'kardex', 'auditoria'];
      if (!vistasBodeguero.includes(currentView)) {
        setCurrentView('catalogo');
      }
    }
  }, [usuarioActual.rol, currentView]);

  if (!isAuthenticated) {
    return <LoginView />;
  }

  const renderContent = () => {
    // Doble verificación de permisos antes de renderizar
    if (usuarioActual.rol === 'cajero' && !['pos', 'clientes', 'facturas'].includes(currentView)) {
      return <POSView />;
    }
    if (usuarioActual.rol === 'bodeguero' && !['catalogo', 'kardex', 'auditoria'].includes(currentView)) {
      return <CatalogView />;
    }

    switch (currentView) {
      case 'pos':
        return <POSView />;
      case 'catalogo':
        return <CatalogView />;
      case 'kardex':
        return <KardexView />;
      case 'auditoria':
        return <AuditoriaView />;
      case 'clientes':
        return <ClientesView />;
      case 'empleados':
        return <EmpleadosView />;
      case 'facturas':
        return <FacturasView />;
      case 'dashboard':
        return <DashboardView />;
      case 'configuracion':
        return <StoreConfigView />;
      default:
        return <POSView />;
    }
  };

  return (
    <AppLayout currentView={currentView} onSelectView={setCurrentView}>
      {renderContent()}
    </AppLayout>
  );
}

function App() {
  return (
    <ThemeProvider defaultTheme="dark" storageKey="vite-ui-theme">
      <StoreProvider>
        <div className="min-h-screen bg-background text-foreground font-sans antialiased selection:bg-primary/20 selection:text-primary">
          <Toaster position="top-right" richColors closeButton theme="system" />
          <POSApplication />
        </div>
      </StoreProvider>
    </ThemeProvider>
  );
}

export default App;
