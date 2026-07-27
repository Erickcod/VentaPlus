import React, { useState } from 'react';
import { 
  Users, 
  Plus, 
  Search, 
  Edit3, 
  Trash2, 
  UserCheck, 
  Phone, 
  Mail, 
  MapPin, 
  CheckCircle, 
  X,
  ShieldCheck
} from 'lucide-react';
import { useStore } from '@/context/StoreContext';
import type { Cliente } from '@/types';
import { toast } from 'sonner';

export const ClientesView: React.FC = () => {
  const { clientes, agregarCliente, editarCliente, eliminarCliente } = useStore();

  const [busqueda, setBusqueda] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [clienteEditando, setClienteEditando] = useState<Cliente | null>(null);

  // Campos formulario
  const [doc, setDoc] = useState('');
  const [nombre, setNombre] = useState('');
  const [telefono, setTelefono] = useState('');
  const [email, setEmail] = useState('');
  const [direccion, setDireccion] = useState('');

  const abrirModalNuevo = () => {
    setClienteEditando(null);
    setDoc('');
    setNombre('');
    setTelefono('');
    setEmail('');
    setDireccion('');
    setModalOpen(true);
  };

  const abrirModalEditar = (c: Cliente) => {
    setClienteEditando(c);
    setDoc(c.numero_documento || c.documento || '');
    setNombre(c.nombre_completo_o_razon || c.nombre_completo || '');
    setTelefono(c.telefono || '');
    setEmail(c.correo_electronico || c.email || '');
    setDireccion(c.direccion || '');
    setModalOpen(true);
  };

  const handleGuardar = (e: React.FormEvent) => {
    e.preventDefault();
    if (!doc.trim() || !nombre.trim()) {
      toast.error('Documento y Nombre son campos obligatorios');
      return;
    }

    if (clienteEditando) {
      editarCliente(clienteEditando.id, {
        numero_documento: doc,
        nombre_completo_o_razon: nombre,
        telefono,
        correo_electronico: email,
        direccion
      });
      toast.success('Cliente actualizado correctamente');
    } else {
      agregarCliente({
        tipo_documento: 'NIT_CEDULA',
        numero_documento: doc,
        nombre_completo_o_razon: nombre,
        telefono,
        correo_electronico: email,
        direccion,
        es_consumidor_final: false,
        activo: true
      });
      toast.success('Nuevo cliente registrado en el directorio');
    }
    setModalOpen(false);
  };

  const handleEliminar = (c: Cliente) => {
    const docCliente = c.numero_documento || c.documento;
    if (c.es_consumidor_final || docCliente === '222222222221' || docCliente === '222222222222') {
      toast.error('El registro "Consumidor Final" es el estándar fiscal del sistema y no puede eliminarse ni desactivarse.');
      return;
    }
    const nomCliente = c.nombre_completo_o_razon || c.nombre_completo || 'Cliente';
    if (confirm(`¿Estás seguro de eliminar el cliente "${nomCliente}"?`)) {
      eliminarCliente(c.id);
      toast.info('Cliente desactivado del directorio');
    }
  };

  const clientesFiltrados = clientes.filter(c => {
    if (!c.activo && !c.es_consumidor_final) return false;
    if (busqueda.trim()) {
      const q = busqueda.toLowerCase();
      const nom = (c.nombre_completo_o_razon || c.nombre_completo || '').toLowerCase();
      const doc = (c.numero_documento || c.documento || '').toLowerCase();
      const em = (c.correo_electronico || c.email || '').toLowerCase();
      return (
        nom.includes(q) ||
        doc.includes(q) ||
        em.includes(q)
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
            <Users className="w-6 h-6 text-primary" />
            <span>Directorio de Clientes & Empresas</span>
          </h2>
          <p className="text-sm text-muted-foreground mt-1">
            Administra facturación personalizada, NITs/RUCs de empresas y ventas genéricas por "Consumidor Final".
          </p>
        </div>

        <button
          onClick={abrirModalNuevo}
          className="px-5 py-2.5 rounded-xl bg-primary text-primary-foreground font-extrabold text-xs hover:opacity-90 shadow-lg shadow-primary/25 transition-all flex items-center gap-2 flex-shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Registrar Nuevo Cliente</span>
        </button>
      </div>

      {/* Buscador y Resumen */}
      <div className="bg-card border border-border rounded-2xl p-5 shadow-sm flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="relative w-full md:w-96">
          <Search className="w-4 h-4 absolute left-3.5 top-3.5 text-muted-foreground" />
          <input
            type="text"
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            placeholder="Buscar por nombre, cédula o NIT..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-border bg-background text-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary/50"
          />
          {busqueda && (
            <button onClick={() => setBusqueda('')} className="absolute right-3 top-3.5 text-muted-foreground hover:text-foreground">
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-3 text-xs font-bold text-muted-foreground">
          <div className="flex items-center gap-1.5 bg-secondary px-3 py-1.5 rounded-xl border border-border">
            <ShieldCheck className="w-4 h-4 text-blue-500" />
            <span>Total Clientes: <span className="text-foreground">{clientes.length}</span></span>
          </div>
        </div>
      </div>

      {/* Grid de Tarjetas de Clientes */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {clientesFiltrados.map((c) => {
          const docCliente = c.numero_documento || c.documento || 'S/N';
          const nomCliente = c.nombre_completo_o_razon || c.nombre_completo || 'Sin nombre';
          const tipoDoc = c.tipo_documento || (c.es_consumidor_final ? 'CONSUMIDOR_FINAL' : 'NIT_CEDULA');
          const esConsumidorFinal = c.es_consumidor_final || docCliente === '222222222221' || docCliente === '222222222222';
          const emailCliente = c.correo_electronico || c.email || '';

          return (
            <div
              key={c.id}
              className={`
                bg-card border rounded-2xl p-5 shadow-sm transition-all hover:shadow-md flex flex-col justify-between
                ${esConsumidorFinal 
                  ? 'border-blue-500/40 bg-blue-500/5 dark:bg-blue-500/10' 
                  : 'border-border'
                }
              `}
            >
              <div className="space-y-3.5">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className={`
                      w-10 h-10 rounded-xl flex items-center justify-center font-extrabold text-sm flex-shrink-0
                      ${esConsumidorFinal 
                        ? 'bg-blue-500 text-white shadow-md shadow-blue-500/30' 
                        : 'bg-secondary text-foreground border border-border'
                      }
                    `}>
                      {esConsumidorFinal ? 'CF' : nomCliente.substring(0, 2).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-extrabold text-base text-foreground tracking-tight truncate">
                        {nomCliente}
                      </h3>
                      <div className="flex items-center gap-1.5 mt-0.5">
                        <span className="text-[11px] font-mono font-bold bg-muted px-2 py-0.5 rounded border border-border/60">
                          {tipoDoc.replace('_', ' ')}: {docCliente}
                        </span>
                        {esConsumidorFinal && (
                          <span className="text-[10px] font-bold text-blue-600 dark:text-blue-400 bg-blue-500/15 px-2 py-0.5 rounded-full border border-blue-500/30">
                            Defecto POS
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Detalles del contacto */}
                <div className="space-y-2 text-xs text-muted-foreground border-t border-border/60 pt-3">
                  {c.telefono ? (
                    <div className="flex items-center gap-2">
                      <Phone className="w-3.5 h-3.5 text-primary flex-shrink-0" />
                      <span className="truncate">{c.telefono}</span>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2 italic opacity-60">
                      <Phone className="w-3.5 h-3.5 flex-shrink-0" />
                      <span>Sin teléfono registrado</span>
                    </div>
                  )}

                  {emailCliente ? (
                    <div className="flex items-center gap-2">
                      <Mail className="w-3.5 h-3.5 text-primary flex-shrink-0" />
                      <span className="truncate">{emailCliente}</span>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2 italic opacity-60">
                      <Mail className="w-3.5 h-3.5 flex-shrink-0" />
                      <span>Sin correo registrado</span>
                    </div>
                  )}

                  {c.direccion ? (
                    <div className="flex items-center gap-2">
                      <MapPin className="w-3.5 h-3.5 text-primary flex-shrink-0" />
                      <span className="truncate">{c.direccion}</span>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2 italic opacity-60">
                      <MapPin className="w-3.5 h-3.5 flex-shrink-0" />
                      <span>Sin dirección registrada</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Acciones */}
              <div className="flex items-center justify-end gap-2 pt-4 border-t border-border/60 mt-4">
                {esConsumidorFinal ? (
                  <span className="text-[11px] font-bold text-muted-foreground flex items-center gap-1 italic">
                    <UserCheck className="w-3.5 h-3.5 text-blue-500" />
                    Registro Protegido por Sistema
                  </span>
                ) : (
                  <>
                    <button
                      onClick={() => abrirModalEditar(c)}
                      className="px-3 py-1.5 rounded-xl bg-secondary hover:bg-primary hover:text-primary-foreground text-xs font-bold transition-all flex items-center gap-1 border border-border"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>Editar</span>
                    </button>
                    <button
                      onClick={() => handleEliminar(c)}
                      className="p-1.5 rounded-xl bg-red-500/10 text-red-600 hover:bg-red-500 hover:text-white transition-all border border-red-500/20"
                      title="Desactivar cliente"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* MODAL CREAR / EDITAR CLIENTE */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-card border border-border rounded-2xl max-w-lg w-full p-6 shadow-2xl animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between border-b border-border/60 pb-3 mb-4">
              <h3 className="font-extrabold text-lg flex items-center gap-2">
                <Users className="w-5 h-5 text-primary" />
                <span>{clienteEditando ? 'Editar Cliente / Empresa' : 'Registrar Nuevo Cliente'}</span>
              </h3>
              <button onClick={() => setModalOpen(false)} className="text-muted-foreground hover:text-foreground">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleGuardar} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1">
                    Número NIT / Cédula / RUC
                  </label>
                  <input
                    type="text"
                    value={doc}
                    onChange={(e) => setDoc(e.target.value)}
                    required
                    placeholder="Ej: 900.123.456-7"
                    disabled={clienteEditando?.es_consumidor_final}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-background text-sm font-bold focus:outline-none focus:ring-2 focus:ring-primary/50 font-mono"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1">
                    Teléfono Celular
                  </label>
                  <input
                    type="text"
                    value={telefono}
                    onChange={(e) => setTelefono(e.target.value)}
                    placeholder="Ej: +57 300 123 4567"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-background text-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary/50"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1">
                    Nombre Completo o Razón Social
                  </label>
                  <input
                    type="text"
                    value={nombre}
                    onChange={(e) => setNombre(e.target.value)}
                    required
                    placeholder="Ej: Constructora ABC S.A.S. / Juan Pérez"
                    disabled={clienteEditando?.es_consumidor_final}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-background text-sm font-bold focus:outline-none focus:ring-2 focus:ring-primary/50"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1">
                    Correo Electrónico (Facturación Electrónica / Comprobantes)
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="facturacion@cliente.com"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-background text-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary/50"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1">
                    Dirección Comercial / Envío
                  </label>
                  <input
                    type="text"
                    value={direccion}
                    onChange={(e) => setDireccion(e.target.value)}
                    placeholder="Ej: Av. Caracas # 45 - 20"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-background text-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary/50"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-border/60">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-border text-xs font-bold hover:bg-accent"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-primary text-primary-foreground text-xs font-extrabold hover:opacity-90 shadow-lg shadow-primary/25 transition-all flex items-center gap-1.5"
                >
                  <CheckCircle className="w-4 h-4" />
                  <span>{clienteEditando ? 'Guardar Cambios' : 'Crear Cliente'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
