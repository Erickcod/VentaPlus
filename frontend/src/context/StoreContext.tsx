import React, { createContext, useContext, useState, useEffect } from 'react';
import type {
  PerfilUsuario,
  ConfiguracionTienda,
  Categoria,
  Producto,
  Cliente,
  MovimientoInventario,
  ChequeoInventario,
  DetalleChequeoInventario,
  Factura,
  DetalleFactura,
  ItemCarritoPOS,
  MetodoPago,
  TipoChequeo,
  TipoMovimiento
} from '@/types';

// ==============================================================================
// DATOS SEMILLA (SEED DATA) EXACTOS SEGÚN NUESTRO SQL MAESTRO
// ==============================================================================
const CONFIGURACION_INIT: ConfiguracionTienda = {
  id: 1,
  nombre_empresa: 'VentaPlus POS Pro (Marca Blanca)',
  nit_documento: '900.123.456-7',
  simbolo_moneda: '$',
  codigo_moneda: 'COP',
  porcentaje_impuesto_defecto: 19.00,
  logo_url: '',
  color_primario: '160 84% 39%',
  direccion: 'Calle Comercial # 45 - Bogotá',
  telefono: '+57 322 721 8443',
  mensaje_ticket_pie: '¡Gracias por su compra! Vuelva pronto.',
  actualizado_en: new Date().toISOString()
};

const USUARIOS_INIT: PerfilUsuario[] = [
  {
    id: '11111111-1111-1111-1111-111111111111',
    nombre_completo: 'Erick Rivera (Admin)',
    rol: 'admin',
    email: 'admin@tiendapos.com',
    telefono: '+57 322 721 8443',
    pin_acceso: '0000',
    password_hash: 'admin123',
    activo: true,
    creado_en: new Date().toISOString()
  },
  {
    id: '22222222-2222-2222-2222-222222222222',
    nombre_completo: 'Carlos Cajero Principal',
    rol: 'cajero',
    email: 'cajero@tiendapos.com',
    telefono: '+57 311 000 0002',
    pin_acceso: '1234',
    password_hash: 'cajero123',
    activo: true,
    creado_en: new Date().toISOString()
  },
  {
    id: '33333333-3333-3333-3333-333333333333',
    nombre_completo: 'Don José (Bodega & Auditoría)',
    rol: 'bodeguero',
    email: 'bodega@tiendapos.com',
    telefono: '+57 311 000 0003',
    pin_acceso: '5678',
    password_hash: 'bodega123',
    activo: true,
    creado_en: new Date().toISOString()
  }
];

const CATEGORIAS_INIT: Categoria[] = [
  { id: 'c1000000-0000-0000-0000-000000000001', nombre: 'Electrónica & Audio', descripcion: 'Audífonos, cargadores, cables y parlantes', activo: true, creado_en: new Date().toISOString() },
  { id: 'c2000000-0000-0000-0000-000000000002', nombre: 'Ropa & Moda', descripcion: 'Camisetas, pantalones, chaquetas y accesorios', activo: true, creado_en: new Date().toISOString() },
  { id: 'c3000000-0000-0000-0000-000000000003', nombre: 'Alimentos & Bebidas', descripcion: 'Snacks, bebidas energéticas, cafés y dulces', activo: true, creado_en: new Date().toISOString() },
  { id: 'c4000000-0000-0000-0000-000000000004', nombre: 'Ferretería & Herramientas', descripcion: 'Herramientas de mano, cintas, tornillería básica', activo: true, creado_en: new Date().toISOString() }
];

const PRODUCTOS_INIT: Producto[] = [
  { id: 'a1000000-0000-0000-0000-000000000001', sku: 'AUD-BT-PRO', codigo_barras: '770123456001', nombre: 'Audífonos Bluetooth Pro ANC', descripcion: 'Cancelación de ruido activa y estuche de carga', categoria_id: 'c1000000-0000-0000-0000-000000000001', precio_costo: 45000, precio_venta: 89900, porcentaje_impuesto: 19, stock_actual: 24, stock_minimo: 5, unidad_medida: 'UND', imagen_url: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&auto=format&fit=crop&q=80', activo: true, creado_en: new Date().toISOString(), actualizado_en: new Date().toISOString() },
  { id: 'a2000000-0000-0000-0000-000000000002', sku: 'CAB-USBC-2M', codigo_barras: '770123456002', nombre: 'Cable USB-C a USB-C Rápido 2M', descripcion: 'Cable trenzado 60W de alta durabilidad', categoria_id: 'c1000000-0000-0000-0000-000000000001', precio_costo: 8500, precio_venta: 22000, porcentaje_impuesto: 19, stock_actual: 48, stock_minimo: 10, unidad_medida: 'UND', imagen_url: 'https://images.unsplash.com/photo-1583863788434-e58a36330cf0?w=500&auto=format&fit=crop&q=80', activo: true, creado_en: new Date().toISOString(), actualizado_en: new Date().toISOString() },
  { id: 'a3000000-0000-0000-0000-000000000003', sku: 'CAM-OVR-NEGRA-L', codigo_barras: '770123456003', nombre: 'Camiseta Oversize Algodón Premium L', descripcion: '100% algodón preencogido color negro mate', categoria_id: 'c2000000-0000-0000-0000-000000000002', precio_costo: 22000, precio_venta: 54900, porcentaje_impuesto: 19, stock_actual: 15, stock_minimo: 6, unidad_medida: 'UND', imagen_url: 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=500&auto=format&fit=crop&q=80', activo: true, creado_en: new Date().toISOString(), actualizado_en: new Date().toISOString() },
  { id: 'a4000000-0000-0000-0000-000000000004', sku: 'CAF-ESP-500G', codigo_barras: '770123456004', nombre: 'Café Especial Tostado en Grano 500g', descripcion: 'Origen Sierra Nevada, notas chocolate y caramelo', categoria_id: 'c3000000-0000-0000-0000-000000000003', precio_costo: 18000, precio_venta: 36000, porcentaje_impuesto: 0, stock_actual: 32, stock_minimo: 8, unidad_medida: 'UND', imagen_url: 'https://images.unsplash.com/photo-1559056199-641a0ac8b55e?w=500&auto=format&fit=crop&q=80', activo: true, creado_en: new Date().toISOString(), actualizado_en: new Date().toISOString() },
  { id: 'a5000000-0000-0000-0000-000000000005', sku: 'JUE-DEST-6PZ', codigo_barras: '770123456005', nombre: 'Juego de Destornilladores Precisión 6 Pzs', descripcion: 'Punta plana y cruz con mango ergonómico', categoria_id: 'c4000000-0000-0000-0000-000000000004', precio_costo: 12000, precio_venta: 28500, porcentaje_impuesto: 19, stock_actual: 4, stock_minimo: 6, unidad_medida: 'JUEGO', imagen_url: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=500&auto=format&fit=crop&q=80', activo: true, creado_en: new Date().toISOString(), actualizado_en: new Date().toISOString() }
];

const CLIENTES_INIT: Cliente[] = [
  { id: '00000000-0000-0000-0000-000000000001', documento: '222222222221', numero_documento: '222222222221', tipo_documento: 'CONSUMIDOR_FINAL', nombre_completo: 'Consumidor Final / Cliente General', nombre_completo_o_razon: 'Consumidor Final / Cliente General', email: 'info@tiendapos.com', correo_electronico: 'info@tiendapos.com', telefono: 'N/A', direccion: 'Mostrador principal', es_consumidor_final: true, activo: true, creado_en: new Date().toISOString() },
  { id: 'c0000001-0000-0000-0000-000000000001', documento: '1020304050', numero_documento: '1020304050', tipo_documento: 'CEDULA', nombre_completo: 'María Fernanda Londoño', nombre_completo_o_razon: 'María Fernanda Londoño', email: 'mfernanda@correo.com', correo_electronico: 'mfernanda@correo.com', telefono: '+57 310 987 6543', direccion: 'Cra 15 # 85 - 20, Bogotá', es_consumidor_final: false, activo: true, creado_en: new Date().toISOString() },
  { id: 'c0000002-0000-0000-0000-000000000002', documento: '901234567-1', numero_documento: '901234567-1', tipo_documento: 'NIT', nombre_completo: 'Soluciones Comerciales S.A.S.', nombre_completo_o_razon: 'Soluciones Comerciales S.A.S.', email: 'compras@soluciones.co', correo_electronico: 'compras@soluciones.co', telefono: '+57 601 234 5678', direccion: 'Calle 100 # 19 - 61, Of 402', es_consumidor_final: false, activo: true, creado_en: new Date().toISOString() }
];

const MOVIMIENTOS_INIT: MovimientoInventario[] = [
  {
    id: 'e1000000-0000-0000-0000-000000000001',
    producto_id: 'a1000000-0000-0000-0000-000000000001',
    usuario_id: '11111111-1111-1111-1111-111111111111',
    tipo_movimiento: 'ENTRADA_COMPRA',
    cantidad: 24,
    costo_unitario: 45000,
    precio_venta_snapshot: 89900,
    referencia_tipo: 'COMPRA_PROVEEDOR',
    motivo: 'Inventario inicial - Factura proveedor #FAC-PRV-088',
    stock_anterior: 0,
    stock_resultante: 24,
    fecha_movimiento: new Date(Date.now() - 86400000 * 3).toISOString()
  },
  {
    id: 'e2000000-0000-0000-0000-000000000002',
    producto_id: 'a4000000-0000-0000-0000-000000000004',
    usuario_id: '11111111-1111-1111-1111-111111111111',
    tipo_movimiento: 'ENTRADA_COMPRA',
    cantidad: 35,
    costo_unitario: 18000,
    precio_venta_snapshot: 36000,
    referencia_tipo: 'COMPRA_PROVEEDOR',
    motivo: 'Lote fresco Sierra Nevada #LOTE-2026-A',
    stock_anterior: 0,
    stock_resultante: 35,
    fecha_movimiento: new Date(Date.now() - 86400000 * 2).toISOString()
  }
];

// INTERFAZ DEL CONTEXTO
export interface StoreContextType {
  configuracion: ConfiguracionTienda;
  actualizarConfiguracion: (nuevaConfig: Partial<ConfiguracionTienda>) => void;
  usuarios: PerfilUsuario[];
  usuarioActual: PerfilUsuario;
  cambiarUsuarioActual: (id: string) => void;
  isAuthenticated: boolean;
  login: (email: string, claveOpin: string) => Promise<boolean> | boolean;
  logout: () => void;
  sincronizarConBackend: () => Promise<void>;
  
  crearUsuario: (usr: Omit<PerfilUsuario, 'id' | 'creado_en'>) => void;
  actualizarUsuario: (id: string, usr: Partial<PerfilUsuario>) => void;
  suspenderUsuario: (id: string, activo: boolean) => void;
  
  categorias: Categoria[];
  agregarCategoria: (nombre: string, descripcion: string) => void;
  editarCategoria: (id: string, nombre: string, descripcion: string) => void;
  eliminarCategoria: (id: string) => void;

  productos: Producto[];
  agregarProducto: (prod: Omit<Producto, 'id' | 'creado_en' | 'actualizado_en'>) => void;
  editarProducto: (id: string, prod: Partial<Producto>) => void;
  eliminarProducto: (id: string) => void;
  registrarEntradaInventario: (producto_id: string, cantidad: number, costo_unitario: number, motivo: string) => void;

  clientes: Cliente[];
  agregarCliente: (cli: Partial<Cliente> & { numero_documento?: string; nombre_completo_o_razon?: string }) => Cliente;
  editarCliente: (id: string, cli: Partial<Cliente> & { numero_documento?: string; nombre_completo_o_razon?: string }) => void;
  eliminarCliente: (id: string) => void;

  movimientos: MovimientoInventario[];

  // Submódulo de Chequeos y Mermas
  chequeos: ChequeoInventario[];
  detallesChequeo: DetalleChequeoInventario[];
  crearChequeo: (tipo: TipoChequeo, observaciones: string) => ChequeoInventario;
  guardarLineasChequeo: (chequeo_id: string, lineas: any[]) => void;
  aprobarYAplicarChequeo: (chequeo_id: string) => boolean;

  // POS y Facturación
  carrito: ItemCarritoPOS[];
  clientePOS: Cliente;
  seleccionarClientePOS: (cli: Cliente) => void;
  agregarAlCarrito: (prod: Producto, cantidad?: number) => void;
  actualizarCantidadCarrito: (producto_id: string, cantidad: number) => void;
  removerDelCarrito: (producto_id: string) => void;
  eliminarDelCarrito: (producto_id: string) => void;
  limpiarCarrito: () => void;
  vaciarCarrito: () => void;
  procesarVentaPOS: (cliente_id?: string, metodo_pago?: MetodoPago, descuento_pct?: number, notas?: string, pago_efectivo?: number) => { factura: Factura; detalles: DetalleFactura[] } | null;
  facturas: Factura[];
  detallesFactura: DetalleFactura[];
  anularFactura: (factura_id: string, motivo: string) => void;
  anularFacturaYDevolverStock: (factura_id: string, motivo: string) => boolean;
}

const StoreContext = createContext<StoreContextType | undefined>(undefined);

const STORAGE_KEY = 'tiendapos_storage_v2';

const normalizarCliente = (c: any): Cliente => {
  if (!c) return CLIENTES_INIT[0];
  const doc = c.numero_documento || c.documento || 'S/N';
  const nom = c.nombre_completo_o_razon || c.nombre_completo || 'Cliente';
  const email = c.correo_electronico || c.email || '';
  const esCF = Boolean(c.es_consumidor_final || doc === '222222222221' || doc === '222222222222');
  return {
    ...c,
    id: c.id || `cli-${Date.now()}`,
    documento: esCF ? '222222222221' : doc,
    numero_documento: esCF ? '222222222221' : doc,
    tipo_documento: c.tipo_documento || (esCF ? 'CONSUMIDOR_FINAL' : 'NIT_CEDULA'),
    nombre_completo: nom,
    nombre_completo_o_razon: nom,
    email: email,
    correo_electronico: email,
    telefono: c.telefono || '',
    direccion: c.direccion || '',
    es_consumidor_final: esCF,
    activo: c.activo !== undefined ? Boolean(c.activo) : true,
    creado_en: c.creado_en || new Date().toISOString()
  };
};

const normalizarConfiguracion = (c: any): ConfiguracionTienda => {
  if (!c) return CONFIGURACION_INIT;
  return {
    ...CONFIGURACION_INIT,
    ...c,
    nombre_empresa: (c.nombre_empresa === 'Mi Tienda POS' || !c.nombre_empresa) ? CONFIGURACION_INIT.nombre_empresa : c.nombre_empresa,
    direccion: (c.direccion?.includes('Calle Principal # 123') || !c.direccion) ? CONFIGURACION_INIT.direccion : c.direccion,
    simbolo_moneda: c.simbolo_moneda || '$',
    codigo_moneda: c.codigo_moneda || 'COP',
    porcentaje_impuesto_defecto: c.porcentaje_impuesto_defecto !== undefined ? Number(c.porcentaje_impuesto_defecto) : 19.00
  };
};

const normalizarUsuario = (u: any): PerfilUsuario => {
  if (!u) return USUARIOS_INIT[0];
  if (u.id === '11111111-1111-1111-1111-111111111111' || u.email?.includes('admin@opin.com')) {
    return { ...u, rol: 'admin', email: 'admin@tiendapos.com', pin_acceso: '0000', password_hash: 'admin123' };
  }
  if (u.id === '22222222-2222-2222-2222-222222222222' || u.email?.includes('cajero@opin.com')) {
    return { ...u, rol: 'cajero', email: 'cajero@tiendapos.com', pin_acceso: '1234', password_hash: 'cajero123' };
  }
  if (u.id === '33333333-3333-3333-3333-333333333333' || u.email?.includes('bodega@opin.com')) {
    return { ...u, rol: 'bodeguero', email: 'bodega@tiendapos.com', pin_acceso: '5678', password_hash: 'bodega123' };
  }
  return u;
};

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const loadState = <T,>(key: string, init: T): T => {
    try {
      const saved = localStorage.getItem(`${STORAGE_KEY}_${key}`);
      return saved ? JSON.parse(saved) : init;
    } catch (e) {
      return init;
    }
  };

  const saveState = <T,>(key: string, value: T) => {
    try {
      localStorage.setItem(`${STORAGE_KEY}_${key}`, JSON.stringify(value));
    } catch (e) {
      console.error('Error guardando en localStorage', e);
    }
  };

  const [configuracion, setConfiguracion] = useState<ConfiguracionTienda>(() => {
    const cfg = loadState('config', CONFIGURACION_INIT);
    return normalizarConfiguracion(cfg);
  });
  const [usuarios, setUsuarios] = useState<PerfilUsuario[]>(() => {
    const list: PerfilUsuario[] = loadState('usuarios', USUARIOS_INIT);
    return list.map(normalizarUsuario);
  });
  const [usuarioActual, setUsuarioActual] = useState<PerfilUsuario>(() => {
    const usr: PerfilUsuario = loadState('user', USUARIOS_INIT[0]);
    return normalizarUsuario(usr);
  });
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    return sessionStorage.getItem('pos_auth_session') === 'ACTIVE';
  });
  
  // Sincronización de Paleta CSS según Color del Negocio / Logo
  useEffect(() => {
    const hexToHslString = (hex: string): string => {
      let c = hex.replace('#', '');
      if (c.length === 3) c = c.split('').map(x => x + x).join('');
      const r = parseInt(c.substring(0, 2), 16) / 255;
      const g = parseInt(c.substring(2, 4), 16) / 255;
      const b = parseInt(c.substring(4, 6), 16) / 255;
      const max = Math.max(r, g, b), min = Math.min(r, g, b);
      let h = 0, s = 0;
      const l = (max + min) / 2;
      if (max !== min) {
        const d = max - min;
        s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
        switch (max) {
          case r: h = (g - b) / d + (g < b ? 6 : 0); break;
          case g: h = (b - r) / d + 2; break;
          case b: h = (r - g) / d + 4; break;
        }
        h /= 6;
      }
      return `${Math.round(h * 360)} ${Math.round(s * 100)}% ${Math.round(l * 100)}%`;
    };

    const color = configuracion.color_primario || '160 84% 39%';
    const hsl = color.startsWith('#') ? hexToHslString(color) : color;
    document.documentElement.style.setProperty('--primary', hsl);
    document.documentElement.style.setProperty('--ring', hsl);
  }, [configuracion.color_primario]);

  const [categorias, setCategorias] = useState<Categoria[]>(() => loadState('categorias', CATEGORIAS_INIT));
  const [productos, setProductos] = useState<Producto[]>(() => loadState('productos', PRODUCTOS_INIT));
  const [clientes, setClientes] = useState<Cliente[]>(() => {
    const list: Cliente[] = loadState('clientes', CLIENTES_INIT);
    return list.map(normalizarCliente);
  });
  const [movimientos, setMovimientos] = useState<MovimientoInventario[]>(() => loadState('movimientos', MOVIMIENTOS_INIT));
  
  const [chequeos, setChequeos] = useState<ChequeoInventario[]>(() => loadState('chequeos', []));
  const [detallesChequeo, setDetallesChequeo] = useState<DetalleChequeoInventario[]>(() => loadState('detallesChequeo', []));
  
  const [facturas, setFacturas] = useState<Factura[]>(() => loadState('facturas', []));
  const [detallesFactura, setDetallesFactura] = useState<DetalleFactura[]>(() => loadState('detallesFactura', []));
  
  const [carrito, setCarrito] = useState<ItemCarritoPOS[]>(() => loadState('carrito', []));
  const [clientePOS, setClientePOS] = useState<Cliente>(() => {
    const cli: Cliente = loadState('clientePOS', CLIENTES_INIT[0]);
    return normalizarCliente(cli);
  });

  const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000/api/v1';

  const sincronizarConBackend = async () => {
    try {
      const token = sessionStorage.getItem('pos_auth_token');
      if (!token) return;

      const res = await fetch(`${API_URL}/sync`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        const json = await res.json();
        if (json.exito && json.data) {
          if (json.data.configuracion) { setConfiguracion(json.data.configuracion); saveState('config', json.data.configuracion); }
          if (json.data.categorias && json.data.categorias.length > 0) { setCategorias(json.data.categorias); saveState('categorias', json.data.categorias); }
          if (json.data.productos && json.data.productos.length > 0) { setProductos(json.data.productos); saveState('productos', json.data.productos); }
          if (json.data.clientes && json.data.clientes.length > 0) { 
            const clisNormalizados = json.data.clientes.map(normalizarCliente);
            setClientes(clisNormalizados); 
            saveState('clientes', clisNormalizados); 
          }
          if (json.data.kardex && json.data.kardex.length > 0) { setMovimientos(json.data.kardex); saveState('movimientos', json.data.kardex); }
          if (json.data.facturas && json.data.facturas.length > 0) { setFacturas(json.data.facturas); saveState('facturas', json.data.facturas); }
          console.log('✅ [Sync Backend] Datos sincronizados desde Supabase PostgreSQL exitosamente.');
        }
      }
    } catch (e) {
      console.warn('⚠️ [Sync Backend] Operando en modo Local-First (Backend no accesible en el momento):', e);
    }
  };

  useEffect(() => {
    if (isAuthenticated) {
      sincronizarConBackend();
    }
  }, [isAuthenticated]);

  const actualizarConfiguracion = (nuevaConfig: Partial<ConfiguracionTienda>) => {
    setConfiguracion(prev => {
      const updated = { ...prev, ...nuevaConfig, actualizado_en: new Date().toISOString() };
      saveState('config', updated);
      return updated;
    });
  };

  const cambiarUsuarioActual = (id: string) => {
    const usr = usuarios.find(u => u.id === id);
    if (usr) {
      setUsuarioActual(usr);
      saveState('user', usr);
    }
  };

  const crearUsuario = (usr: Omit<PerfilUsuario, 'id' | 'creado_en'>) => {
    const nuevo: PerfilUsuario = {
      ...usr,
      id: `usr-${Date.now()}`,
      creado_en: new Date().toISOString()
    };
    setUsuarios(prev => {
      const arr = [...prev, nuevo];
      saveState('usuarios', arr);
      return arr;
    });
  };

  const actualizarUsuario = (id: string, usr: Partial<PerfilUsuario>) => {
    setUsuarios(prev => {
      const arr = prev.map(u => u.id === id ? { ...u, ...usr } : u);
      saveState('usuarios', arr);
      return arr;
    });
    if (usuarioActual.id === id) {
      setUsuarioActual(prev => ({ ...prev, ...usr }));
    }
  };

  const suspenderUsuario = (id: string, activo: boolean) => {
    setUsuarios(prev => {
      const arr = prev.map(u => u.id === id ? { ...u, activo } : u);
      saveState('usuarios', arr);
      return arr;
    });
  };

  const login = async (email: string, claveOpin: string): Promise<boolean> => {
    // 1. Intentar autenticación real con el backend PostgreSQL / Supabase
    try {
      const esEmail = email.trim() !== '';
      const payload: any = esEmail
        ? { email: email.trim(), password: claveOpin }
        : { pin: claveOpin };

      const res = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        const json = await res.json();
        if (json.exito && json.token && json.usuario) {
          const usrObj: PerfilUsuario = normalizarUsuario({
            id: json.usuario.id,
            nombre_completo: json.usuario.nombre_completo,
            rol: json.usuario.rol,
            email: json.usuario.email,
            telefono: '+57 300 000 0000',
            pin_acceso: esEmail ? '0000' : claveOpin,
            password_hash: '',
            activo: true,
            creado_en: new Date().toISOString()
          });
          setUsuarioActual(usrObj);
          saveState('user', usrObj);
          setIsAuthenticated(true);
          sessionStorage.setItem('pos_auth_token', json.token);
          sessionStorage.setItem('pos_auth_session', 'ACTIVE');
          await sincronizarConBackend();
          return true;
        }
      } else {
        const errJson = await res.json().catch(() => ({}));
        if (errJson && errJson.error) {
          console.warn('Login backend falló:', errJson.error);
        }
      }
    } catch (err) {
      console.warn('⚠️ [Auth Backend] Servidor offline, validando en modo Local-First:', err);
    }

    // 2. Fallback local en memoria de alta disponibilidad
    const usr = usuarios.find(u => {
      if (email.trim() !== '') {
        return u.email.toLowerCase() === email.toLowerCase() && u.password_hash === claveOpin;
      } else {
        return u.pin_acceso === claveOpin;
      }
    });

    if (usr && usr.activo) {
      const usrNorm = normalizarUsuario(usr);
      setUsuarioActual(usrNorm);
      saveState('user', usrNorm);
      setIsAuthenticated(true);
      sessionStorage.setItem('pos_auth_session', 'ACTIVE');
      return true;
    }
    return false;
  };

  const logout = () => {
    setIsAuthenticated(false);
    sessionStorage.removeItem('pos_auth_session');
    sessionStorage.removeItem('pos_auth_token');
  };

  const agregarCategoria = (nombre: string, descripcion: string) => {
    const nueva: Categoria = {
      id: `cat-${Date.now()}`,
      nombre,
      descripcion,
      activo: true,
      creado_en: new Date().toISOString()
    };
    setCategorias(prev => {
      const arr = [...prev, nueva];
      saveState('categorias', arr);
      return arr;
    });
  };

  const editarCategoria = (id: string, nombre: string, descripcion: string) => {
    setCategorias(prev => {
      const arr = prev.map(c => c.id === id ? { ...c, nombre, descripcion } : c);
      saveState('categorias', arr);
      return arr;
    });
  };

  const eliminarCategoria = (id: string) => {
    setCategorias(prev => {
      const arr = prev.map(c => c.id === id ? { ...c, activo: false } : c);
      saveState('categorias', arr);
      return arr;
    });
  };

  const agregarProducto = (prod: Omit<Producto, 'id' | 'creado_en' | 'actualizado_en'>) => {
    const nuevo: Producto = {
      ...prod,
      id: `prod-${Date.now()}`,
      creado_en: new Date().toISOString(),
      actualizado_en: new Date().toISOString()
    };

    setProductos(prev => {
      const arr = [...prev, nuevo];
      saveState('productos', arr);
      return arr;
    });

    if (nuevo.stock_actual > 0) {
      const mov: MovimientoInventario = {
        id: `mov-${Date.now()}`,
        producto_id: nuevo.id,
        usuario_id: usuarioActual.id,
        tipo_movimiento: 'ENTRADA_COMPRA',
        cantidad: nuevo.stock_actual,
        costo_unitario: nuevo.precio_costo,
        precio_venta_snapshot: nuevo.precio_venta,
        referencia_tipo: 'AJUSTE_MANUAL',
        motivo: 'Stock inicial al crear producto',
        stock_anterior: 0,
        stock_resultante: nuevo.stock_actual,
        fecha_movimiento: new Date().toISOString()
      };
      setMovimientos(prev => {
        const arr = [mov, ...prev];
        saveState('movimientos', arr);
        return arr;
      });
    }
  };

  const editarProducto = (id: string, prod: Partial<Producto>) => {
    setProductos(prev => {
      const arr = prev.map(p => p.id === id ? { ...p, ...prod, actualizado_en: new Date().toISOString() } : p);
      saveState('productos', arr);
      return arr;
    });
  };

  const eliminarProducto = (id: string) => {
    setProductos(prev => {
      const arr = prev.map(p => p.id === id ? { ...p, activo: false, actualizado_en: new Date().toISOString() } : p);
      saveState('productos', arr);
      return arr;
    });
  };

  const registrarEntradaInventario = (producto_id: string, cantidad: number, costo_unitario: number, motivo: string) => {
    const prod = productos.find(p => p.id === producto_id);
    if (!prod) return;

    const stockAnt = prod.stock_actual;
    const stockRes = stockAnt + cantidad;

    setProductos(prev => {
      const arr = prev.map(p => p.id === producto_id ? { ...p, stock_actual: stockRes, precio_costo: costo_unitario, actualizado_en: new Date().toISOString() } : p);
      saveState('productos', arr);
      return arr;
    });

    const mov: MovimientoInventario = {
      id: `mov-${Date.now()}`,
      producto_id,
      usuario_id: usuarioActual.id,
      tipo_movimiento: 'ENTRADA_COMPRA',
      cantidad,
      costo_unitario,
      precio_venta_snapshot: prod.precio_venta,
      referencia_tipo: 'COMPRA_PROVEEDOR',
      motivo,
      stock_anterior: stockAnt,
      stock_resultante: stockRes,
      fecha_movimiento: new Date().toISOString()
    };

    setMovimientos(prev => {
      const arr = [mov, ...prev];
      saveState('movimientos', arr);
      return arr;
    });
  };

  const agregarCliente = (cliInput: Partial<Cliente> & { numero_documento?: string; nombre_completo_o_razon?: string }): Cliente => {
    const doc = cliInput.documento || cliInput.numero_documento || `DOC-${Date.now()}`;
    const nom = cliInput.nombre_completo || cliInput.nombre_completo_o_razon || 'Cliente Nuevo';
    const email = cliInput.email || cliInput.correo_electronico || '';

    const nuevo: Cliente = normalizarCliente({
      id: `cli-${Date.now()}`,
      documento: doc,
      numero_documento: doc,
      tipo_documento: cliInput.tipo_documento || 'NIT_CEDULA',
      nombre_completo: nom,
      nombre_completo_o_razon: nom,
      email: email,
      correo_electronico: email,
      telefono: cliInput.telefono || '',
      direccion: cliInput.direccion || '',
      es_consumidor_final: cliInput.es_consumidor_final || false,
      activo: true,
      creado_en: new Date().toISOString()
    });
    setClientes(prev => {
      const arr = [...prev, nuevo];
      saveState('clientes', arr);
      return arr;
    });
    return nuevo;
  };

  const editarCliente = (id: string, cliInput: Partial<Cliente> & { numero_documento?: string; nombre_completo_o_razon?: string }) => {
    setClientes(prev => {
      const arr = prev.map(c => {
        if (c.id !== id) return c;
        const doc = cliInput.documento || cliInput.numero_documento || c.documento;
        const nom = cliInput.nombre_completo || cliInput.nombre_completo_o_razon || c.nombre_completo;
        const email = cliInput.email || cliInput.correo_electronico || c.email;
        return normalizarCliente({
          ...c,
          ...cliInput,
          documento: doc,
          numero_documento: doc,
          nombre_completo: nom,
          nombre_completo_o_razon: nom,
          email,
          correo_electronico: email
        });
      });
      saveState('clientes', arr);
      return arr;
    });
  };

  const eliminarCliente = (id: string) => {
    setClientes(prev => {
      const arr = prev.map(c => c.id === id ? normalizarCliente({ ...c, activo: false }) : c);
      saveState('clientes', arr);
      return arr;
    });
  };

  // SUBMÓDULO DE CHEQUEOS Y MERMAS
  const crearChequeo = (tipo: TipoChequeo, observaciones: string): ChequeoInventario => {
    const num = chequeos.length + 1;
    const chq: ChequeoInventario = {
      id: `chq-${Date.now()}`,
      codigo_chequeo: `CHQ-2026-${num.toString().padStart(4, '0')}`,
      tipo,
      usuario_id: usuarioActual.id,
      fecha_inicio: new Date().toISOString(),
      estado: 'BORRADOR_EN_PROCESO',
      observaciones,
      creado_en: new Date().toISOString()
    };
    setChequeos(prev => {
      const arr = [chq, ...prev];
      saveState('chequeos', arr);
      return arr;
    });
    return chq;
  };

  const guardarLineasChequeo = (chequeo_id: string, lineas: any[]) => {
    const prodsMap = new Map(productos.map(p => [p.id, p]));
    
    const nuevasLineas: DetalleChequeoInventario[] = lineas.map((lin, idx) => {
      const prod = prodsMap.get(lin.producto_id);
      const teorico = lin.stock_teorico ?? prod?.stock_actual ?? 0;
      const fisico = lin.stock_fisico_encontrado ?? lin.stock_fisico ?? teorico;
      const danada = lin.cantidad_danada_vencida ?? lin.cantidad_danada ?? 0;
      const dif = (fisico - danada) - teorico;

      return {
        id: `detchq-${Date.now()}-${idx}`,
        chequeo_id,
        producto_id: lin.producto_id,
        stock_teorico: teorico,
        stock_fisico_encontrado: fisico,
        stock_fisico: fisico,
        cantidad_danada_vencida: danada,
        cantidad_danada: danada,
        diferencia_neta: dif,
        motivo_detalle: lin.motivo_detalle ?? lin.motivo ?? '',
        motivo: lin.motivo_detalle ?? lin.motivo ?? '',
        costo_unitario_snapshot: prod?.precio_costo ?? 0
      };
    });

    setDetallesChequeo(prev => {
      const filtrados = prev.filter(d => d.chequeo_id !== chequeo_id);
      const arr = [...nuevasLineas, ...filtrados];
      saveState('detallesChequeo', arr);
      return arr;
    });
  };

  const aprobarYAplicarChequeo = (chequeo_id: string): boolean => {
    const chq = chequeos.find(c => c.id === chequeo_id);
    if (!chq || chq.estado !== 'BORRADOR_EN_PROCESO') return false;

    const lineas = detallesChequeo.filter(d => d.chequeo_id === chequeo_id);
    const prodsMap = new Map(productos.map(p => [p.id, p]));
    const nuevosMovs: MovimientoInventario[] = [];

    lineas.forEach(lin => {
      const prod = prodsMap.get(lin.producto_id);
      if (!prod) return;

      let stockActualTrabajo = prod.stock_actual;

      // 1. Merma
      if (lin.cantidad_danada_vencida > 0) {
        const cantMerma = lin.cantidad_danada_vencida;
        const stockResMerma = stockActualTrabajo - cantMerma;
        
        nuevosMovs.push({
          id: `mov-merma-${Date.now()}-${prod.id}`,
          producto_id: prod.id,
          usuario_id: usuarioActual.id,
          tipo_movimiento: 'MERMA_DANO_VENCIMIENTO',
          cantidad: cantMerma,
          costo_unitario: lin.costo_unitario_snapshot,
          precio_venta_snapshot: prod.precio_venta,
          referencia_tipo: 'CHEQUEO_BODEGA',
          referencia_id: chq.id,
          motivo: `Merma/Daño [${chq.codigo_chequeo}]: ${lin.motivo_detalle || 'Mercadería dañada en bodega'}`,
          stock_anterior: stockActualTrabajo,
          stock_resultante: stockResMerma,
          fecha_movimiento: new Date().toISOString()
        });
        stockActualTrabajo = stockResMerma;
      }

      // 2. Diferencia de Conteo
      const dif = lin.diferencia_neta;
      if (dif !== 0) {
        const cantAjuste = Math.abs(dif);
        const tipoMov: TipoMovimiento = dif > 0 ? 'AJUSTE_POSITIVO_CONTEO' : 'AJUSTE_NEGATIVO_CONTEO';
        const stockResAjuste = stockActualTrabajo + dif;

        nuevosMovs.push({
          id: `mov-ajuste-${Date.now()}-${prod.id}`,
          producto_id: prod.id,
          usuario_id: usuarioActual.id,
          tipo_movimiento: tipoMov,
          cantidad: cantAjuste,
          costo_unitario: lin.costo_unitario_snapshot,
          precio_venta_snapshot: prod.precio_venta,
          referencia_tipo: 'CHEQUEO_BODEGA',
          referencia_id: chq.id,
          motivo: `Ajuste Conteo [${chq.codigo_chequeo}]: ${lin.motivo_detalle || (dif > 0 ? 'Sobrante en conteo' : 'Faltante en conteo')}`,
          stock_anterior: stockActualTrabajo,
          stock_resultante: stockResAjuste,
          fecha_movimiento: new Date().toISOString()
        });
        stockActualTrabajo = stockResAjuste;
      }

      prodsMap.set(prod.id, { ...prod, stock_actual: stockActualTrabajo, actualizado_en: new Date().toISOString() });
    });

    setProductos(() => {
      const arr = Array.from(prodsMap.values());
      saveState('productos', arr);
      return arr;
    });

    if (nuevosMovs.length > 0) {
      setMovimientos(prev => {
        const arr = [...nuevosMovs, ...prev];
        saveState('movimientos', arr);
        return arr;
      });
    }

    setChequeos(prev => {
      const arr = prev.map(c => c.id === chequeo_id ? { ...c, estado: 'APROBADO_APLICADO' as const, fecha_cierre: new Date().toISOString() } : c);
      saveState('chequeos', arr);
      return arr;
    });

    return true;
  };

  const seleccionarClientePOS = (cli: Cliente) => {
    setClientePOS(cli);
    saveState('clientePOS', cli);
  };

  const agregarAlCarrito = (prod: Producto, cantidad: number = 1) => {
    setCarrito(prev => {
      const existente = prev.find(i => i.producto_id === prod.id);
      let arr: ItemCarritoPOS[];
      if (existente) {
        const nuevaCant = Math.min(prod.stock_actual, existente.cantidad + cantidad);
        arr = prev.map(i => i.producto_id === prod.id ? {
          ...i,
          cantidad: nuevaCant,
          subtotal: i.precio_unitario * nuevaCant
        } : i);
      } else {
        const item: ItemCarritoPOS = {
          producto_id: prod.id,
          sku: prod.sku,
          nombre: prod.nombre,
          nombre_producto: prod.nombre,
          precio_unitario: prod.precio_venta,
          costo_unitario: prod.precio_costo,
          porcentaje_impuesto: prod.porcentaje_impuesto,
          cantidad: Math.min(prod.stock_actual, cantidad),
          descuento_linea: 0,
          subtotal: prod.precio_venta * Math.min(prod.stock_actual, cantidad),
          stock_disponible: prod.stock_actual
        };
        arr = [...prev, item];
      }
      saveState('carrito', arr);
      return arr;
    });
  };

  const actualizarCantidadCarrito = (producto_id: string, cantidad: number) => {
    if (cantidad <= 0) {
      eliminarDelCarrito(producto_id);
      return;
    }
    setCarrito(prev => {
      const arr = prev.map(i => {
        if (i.producto_id !== producto_id) return i;
        const cantFinal = Math.min(i.stock_disponible, cantidad);
        return {
          ...i,
          cantidad: cantFinal,
          subtotal: i.precio_unitario * cantFinal
        };
      });
      saveState('carrito', arr);
      return arr;
    });
  };

  const removerDelCarrito = (producto_id: string) => {
    setCarrito(prev => {
      const arr = prev.filter(i => i.producto_id !== producto_id);
      saveState('carrito', arr);
      return arr;
    });
  };

  const eliminarDelCarrito = removerDelCarrito;

  const limpiarCarrito = () => {
    setCarrito([]);
    saveState('carrito', []);
  };

  const vaciarCarrito = limpiarCarrito;

  const procesarVentaPOS = (
    cliente_id?: string,
    metodo_pago: MetodoPago = 'EFECTIVO',
    descuento_pct: number = 0,
    notas?: string,
    pago_efectivo?: number
  ) => {
    if (carrito.length === 0) return null;

    const cliObj = clientes.find(c => c.id === cliente_id) || clientePOS || clientes[0];
    const subtotalBruto = carrito.reduce((acc, item) => acc + item.subtotal, 0);
    const montoDesc = subtotalBruto * (descuento_pct / 100);
    const baseImp = Math.max(0, subtotalBruto - montoDesc);
    const impTotal = baseImp * (configuracion.porcentaje_impuesto_defecto / 100);
    const totalFinal = baseImp + impTotal;

    const num = facturas.length + 104;
    const codigo_factura = `#FAC-${num.toString().padStart(6, '0')}`;
    const efec = pago_efectivo ?? totalFinal;
    const cambio = Math.max(0, efec - totalFinal);

    const nuevaFactura: Factura = {
      id: `fac-${Date.now()}`,
      numero_factura: codigo_factura,
      codigo_factura,
      cliente_id: cliObj.id,
      cajero_id: usuarioActual.id,
      usuario_id: usuarioActual.id,
      fecha_venta: new Date().toISOString(),
      fecha_emision: new Date().toISOString(),
      subtotal: subtotalBruto,
      impuesto_total: impTotal,
      impuestos: impTotal,
      descuento_total: montoDesc,
      descuento: montoDesc,
      total_final: totalFinal,
      total: totalFinal,
      metodo_pago,
      pago_efectivo_recibido: efec,
      cambio_devuelto: cambio,
      estado: 'PAGADA',
      notas,
      creado_en: new Date().toISOString()
    };

    const lineasDetalle: DetalleFactura[] = carrito.map((item, idx) => {
      const impLinea = (item.subtotal * (item.porcentaje_impuesto / 100));
      return {
        id: `detfac-${Date.now()}-${idx}`,
        factura_id: nuevaFactura.id,
        producto_id: item.producto_id,
        nombre_producto_snapshot: item.nombre,
        sku_snapshot: item.sku,
        cantidad: item.cantidad,
        costo_unitario: item.costo_unitario,
        precio_unitario: item.precio_unitario,
        porcentaje_impuesto: item.porcentaje_impuesto,
        monto_impuesto: impLinea,
        descuento_linea: item.descuento_linea,
        subtotal_linea: item.subtotal,
        subtotal: item.subtotal
      };
    });

    const prodsMap = new Map(productos.map(p => [p.id, p]));
    const nuevosMovs: MovimientoInventario[] = [];

    carrito.forEach(item => {
      const prod = prodsMap.get(item.producto_id);
      if (prod) {
        const stockAnt = prod.stock_actual;
        const stockRes = Math.max(0, stockAnt - item.cantidad);
        prodsMap.set(prod.id, { ...prod, stock_actual: stockRes, actualizado_en: new Date().toISOString() });

        nuevosMovs.push({
          id: `mov-venta-${Date.now()}-${prod.id}`,
          producto_id: prod.id,
          usuario_id: usuarioActual.id,
          tipo_movimiento: 'SALIDA_VENTA',
          cantidad: item.cantidad,
          costo_unitario: item.costo_unitario,
          precio_venta_snapshot: item.precio_unitario,
          referencia_tipo: 'FACTURA',
          referencia_id: nuevaFactura.id,
          motivo: `Venta POS ${codigo_factura}`,
          stock_anterior: stockAnt,
          stock_resultante: stockRes,
          fecha_movimiento: new Date().toISOString()
        });
      }
    });

    setFacturas(prev => {
      const arr = [nuevaFactura, ...prev];
      saveState('facturas', arr);
      return arr;
    });

    setDetallesFactura(prev => {
      const arr = [...lineasDetalle, ...prev];
      saveState('detallesFactura', arr);
      return arr;
    });

    setProductos(() => {
      const arr = Array.from(prodsMap.values());
      saveState('productos', arr);
      return arr;
    });

    if (nuevosMovs.length > 0) {
      setMovimientos(prev => {
        const arr = [...nuevosMovs, ...prev];
        saveState('movimientos', arr);
        return arr;
      });
    }

    limpiarCarrito();

    return {
      factura: nuevaFactura,
      detalles: lineasDetalle
    };
  };

  const anularFactura = (factura_id: string, motivo: string) => {
    anularFacturaYDevolverStock(factura_id, motivo);
  };

  const anularFacturaYDevolverStock = (factura_id: string, motivo: string): boolean => {
    const fac = facturas.find(f => f.id === factura_id);
    if (!fac || fac.estado !== 'PAGADA') return false;

    const lineas = detallesFactura.filter(l => l.factura_id === factura_id);
    const prodsMap = new Map(productos.map(p => [p.id, p]));
    const nuevosMovs: MovimientoInventario[] = [];

    lineas.forEach(lin => {
      const prod = prodsMap.get(lin.producto_id);
      if (prod) {
        const stockAnt = prod.stock_actual;
        const stockRes = stockAnt + lin.cantidad;
        prodsMap.set(prod.id, { ...prod, stock_actual: stockRes, actualizado_en: new Date().toISOString() });

        nuevosMovs.push({
          id: `mov-anul-${Date.now()}-${prod.id}`,
          producto_id: lin.producto_id,
          usuario_id: usuarioActual.id,
          tipo_movimiento: 'ANULACION_VENTA_DEVOLUCION',
          cantidad: lin.cantidad,
          costo_unitario: lin.costo_unitario,
          precio_venta_snapshot: lin.precio_unitario,
          referencia_tipo: 'FACTURA',
          referencia_id: fac.id,
          motivo: `Anulación/Devolución ${fac.codigo_factura}: ${motivo}`,
          stock_anterior: stockAnt,
          stock_resultante: stockRes,
          fecha_movimiento: new Date().toISOString()
        });
      }
    });

    setFacturas(prev => {
      const arr = prev.map(f => f.id === factura_id ? { ...f, estado: 'ANULADA_DEVOLUCION' as const, notas: `${f.notas || ''} [ANULADA: ${motivo}]` } : f);
      saveState('facturas', arr);
      return arr;
    });

    setProductos(() => {
      const arr = Array.from(prodsMap.values());
      saveState('productos', arr);
      return arr;
    });

    if (nuevosMovs.length > 0) {
      setMovimientos(prev => {
        const arr = [...nuevosMovs, ...prev];
        saveState('movimientos', arr);
        return arr;
      });
    }

    return true;
  };

  return (
    <StoreContext.Provider value={{
      configuracion,
      actualizarConfiguracion,
      usuarios,
      usuarioActual,
      cambiarUsuarioActual,
      isAuthenticated,
      login,
      logout,
      sincronizarConBackend,
      crearUsuario,
      actualizarUsuario,
      suspenderUsuario,
      categorias,
      agregarCategoria,
      editarCategoria,
      eliminarCategoria,
      productos,
      agregarProducto,
      editarProducto,
      eliminarProducto,
      registrarEntradaInventario,
      clientes,
      agregarCliente,
      editarCliente,
      eliminarCliente,
      movimientos,
      chequeos,
      detallesChequeo,
      crearChequeo,
      guardarLineasChequeo,
      aprobarYAplicarChequeo,
      carrito,
      clientePOS,
      seleccionarClientePOS,
      agregarAlCarrito,
      actualizarCantidadCarrito,
      removerDelCarrito,
      eliminarDelCarrito,
      limpiarCarrito,
      vaciarCarrito,
      procesarVentaPOS,
      facturas,
      detallesFactura,
      anularFactura,
      anularFacturaYDevolverStock
    }}>
      {children}
    </StoreContext.Provider>
  );
};

export const useStore = (): StoreContextType => {
  const context = useContext(StoreContext);
  if (!context) {
    throw new Error('useStore debe ser usado dentro de un StoreProvider');
  }
  return context;
};
