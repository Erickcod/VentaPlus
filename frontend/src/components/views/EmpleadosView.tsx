import React, { useState } from 'react';
import { Users, UserPlus, Shield, Key, Phone, Mail, CheckCircle2, XCircle, AlertCircle } from 'lucide-react';
import { useStore } from '@/context/StoreContext';
import { toast } from 'sonner';
import type { RolUsuario, PerfilUsuario } from '@/types';

export const EmpleadosView: React.FC = () => {
  const { usuarios, crearUsuario, actualizarUsuario, suspenderUsuario, usuarioActual } = useStore();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  // Campos del formulario
  const [nombre, setNombre] = useState('');
  const [email, setEmail] = useState('');
  const [telefono, setTelefono] = useState('');
  const [rol, setRol] = useState<RolUsuario>('cajero');
  const [pinAcceso, setPinAcceso] = useState('');
  const [passwordHash, setPasswordHash] = useState('');

  const handleOpenCreate = () => {
    setEditingId(null);
    setNombre('');
    setEmail('');
    setTelefono('');
    setRol('cajero');
    setPinAcceso('');
    setPasswordHash('');
    setIsModalOpen(true);
  };

  const handleOpenEdit = (u: PerfilUsuario) => {
    setEditingId(u.id);
    setNombre(u.nombre_completo);
    setEmail(u.email);
    setTelefono(u.telefono || '');
    setRol(u.rol);
    setPinAcceso(u.pin_acceso || '');
    setPasswordHash(u.password_hash || '');
    setIsModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nombre.trim()) {
      toast.error('Por favor ingresa el nombre del empleado');
      return;
    }
    if (!pinAcceso.trim() || pinAcceso.length < 4) {
      toast.error('El PIN de acceso rápido debe tener al menos 4 dígitos');
      return;
    }

    if (editingId) {
      actualizarUsuario(editingId, {
        nombre_completo: nombre,
        email,
        telefono,
        rol,
        pin_acceso: pinAcceso,
        password_hash: passwordHash || pinAcceso
      });
      toast.success('Datos del empleado actualizados correctamente');
    } else {
      crearUsuario({
        nombre_completo: nombre,
        email: email || `${pinAcceso}@tiendapos.com`,
        telefono: telefono || 'Sin teléfono',
        rol,
        pin_acceso: pinAcceso,
        password_hash: passwordHash || pinAcceso,
        activo: true
      });
      toast.success('¡Nuevo empleado registrado y listo para entrar!');
    }
    setIsModalOpen(false);
  };

  const handleToggleEstado = (u: PerfilUsuario) => {
    if (u.id === usuarioActual.id) {
      toast.error('No puedes suspender tu propio usuario administrador en sesión activa.');
      return;
    }
    const nuevoEstado = !u.activo;
    suspenderUsuario(u.id, nuevoEstado);
    if (nuevoEstado) {
      toast.success(`Acceso reactivado para ${u.nombre_completo}`);
    } else {
      toast.info(`Acceso suspendido temporalmente para ${u.nombre_completo}`);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Cabecera del Módulo en Lenguaje Natural */}
      <div className="bg-card border border-border rounded-2xl p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold tracking-tight flex items-center gap-2.5 text-foreground">
            <Users className="w-6 h-6 text-indigo-500" />
            <span>Gestión de Equipo y Personal</span>
          </h2>
          <p className="text-sm text-muted-foreground mt-1">
            Aquí puedes registrar a tus cajeros o encargados de bodega, asignarles sus roles y administrar sus claves de acceso al sistema.
          </p>
        </div>

        <button
          onClick={handleOpenCreate}
          className="bg-primary hover:bg-primary/90 text-primary-foreground font-bold px-4 py-2.5 rounded-xl shadow-md flex items-center gap-2 transition-all shrink-0"
        >
          <UserPlus className="w-5 h-5" />
          <span>+ Nuevo Empleado</span>
        </button>
      </div>

      {/* Lista de Empleados en Tarjetas/Tabla visual */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {usuarios.map((u) => {
          const esElMismo = u.id === usuarioActual.id;
          return (
            <div
              key={u.id}
              className={`
                bg-card border rounded-2xl p-5 shadow-sm space-y-4 transition-all relative overflow-hidden
                ${u.activo ? 'border-border hover:border-primary/50' : 'border-red-500/30 bg-red-500/5 opacity-80'}
              `}
            >
              {/* Etiqueta de Rol y Estado */}
              <div className="flex items-center justify-between gap-2">
                <span className={`
                  px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider
                  ${u.rol === 'admin' ? 'bg-purple-500/10 text-purple-600 border border-purple-500/30' :
                    u.rol === 'cajero' ? 'bg-emerald-500/10 text-emerald-600 border border-emerald-500/30' :
                    'bg-blue-500/10 text-blue-600 border border-blue-500/30'}
                `}>
                  {u.rol === 'admin' ? '👑 Administrador' : u.rol === 'cajero' ? '🛒 Cajero (Ventas)' : '📦 Bodeguero (Inventario)'}
                </span>

                <div className="flex items-center gap-1.5">
                  {u.activo ? (
                    <span className="flex items-center gap-1 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Activo
                    </span>
                  ) : (
                    <span className="flex items-center gap-1 text-xs font-bold text-red-600 dark:text-red-400">
                      <XCircle className="w-3.5 h-3.5" />
                      Suspendido
                    </span>
                  )}
                </div>
              </div>

              {/* Información General */}
              <div className="space-y-1">
                <h3 className="font-extrabold text-base text-foreground leading-tight flex items-center gap-2">
                  {u.nombre_completo}
                  {esElMismo && <span className="text-[10px] bg-secondary px-2 py-0.5 rounded text-primary font-bold">(Tú en sesión)</span>}
                </h3>
                <p className="text-xs text-muted-foreground flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5 text-muted-foreground/70" />
                  {u.email}
                </p>
                <p className="text-xs text-muted-foreground flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 text-muted-foreground/70" />
                  {u.telefono}
                </p>
              </div>

              {/* Clave rápida de entrada */}
              <div className="bg-secondary/70 p-3 rounded-xl border border-border/80 flex items-center justify-between text-xs">
                <div className="flex items-center gap-2 text-foreground font-medium">
                  <Key className="w-4 h-4 text-primary" />
                  <span>PIN rápido de caja:</span>
                </div>
                <span className="font-mono font-extrabold text-primary bg-background px-2 py-0.5 rounded border">
                  {u.pin_acceso || 'Sin PIN'}
                </span>
              </div>

              {/* Botones de Acción */}
              <div className="pt-2 flex items-center justify-end gap-2 border-t border-border/60">
                <button
                  onClick={() => handleOpenEdit(u)}
                  className="px-3 py-1.5 rounded-lg bg-secondary hover:bg-secondary/80 text-foreground text-xs font-bold transition-all border border-border"
                >
                  Editar Datos
                </button>

                {!esElMismo && (
                  <button
                    onClick={() => handleToggleEstado(u)}
                    className={`
                      px-3 py-1.5 rounded-lg text-xs font-bold transition-all border
                      ${u.activo 
                        ? 'bg-red-500/10 hover:bg-red-500 text-red-600 hover:text-white border-red-500/20' 
                        : 'bg-emerald-500/10 hover:bg-emerald-500 text-emerald-600 hover:text-white border-emerald-500/20'}
                    `}
                  >
                    {u.activo ? 'Suspender Acceso' : 'Reactivar'}
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Modal Crear / Editar Empleado */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-card border border-border rounded-2xl p-6 max-w-md w-full shadow-2xl space-y-5 animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between border-b border-border pb-4">
              <h3 className="text-lg font-extrabold text-foreground flex items-center gap-2">
                <Shield className="w-5 h-5 text-primary" />
                <span>{editingId ? 'Editar Datos del Empleado' : 'Registrar Nuevo Empleado'}</span>
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-muted-foreground hover:text-foreground p-1 rounded-lg"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4 text-sm">
              <div>
                <label className="block text-xs font-bold text-foreground mb-1">Nombre Completo del Empleado *</label>
                <input
                  type="text"
                  value={nombre}
                  onChange={(e) => setNombre(e.target.value)}
                  placeholder="Ej. Laura López"
                  required
                  className="w-full px-3 py-2 rounded-xl bg-background border border-border focus:ring-2 focus:ring-primary focus:outline-none text-foreground font-medium"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-foreground mb-1">Rol / Puesto *</label>
                  <select
                    value={rol}
                    onChange={(e) => setRol(e.target.value as RolUsuario)}
                    className="w-full px-3 py-2 rounded-xl bg-background border border-border focus:ring-2 focus:ring-primary focus:outline-none font-bold text-foreground"
                  >
                    <option value="cajero">🛒 Cajero (Ventas)</option>
                    <option value="bodeguero">📦 Bodeguero (Inventario)</option>
                    <option value="admin">👑 Administrador</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-foreground mb-1">PIN Rápido (Caja) *</label>
                  <input
                    type="text"
                    value={pinAcceso}
                    onChange={(e) => setPinAcceso(e.target.value)}
                    placeholder="Ej. 8888"
                    required
                    maxLength={6}
                    className="w-full px-3 py-2 rounded-xl bg-background border border-border focus:ring-2 focus:ring-primary focus:outline-none font-mono font-bold text-foreground"
                  />
                  <span className="text-[10px] text-muted-foreground">4 a 6 dígitos para entrar rápido al POS.</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-foreground mb-1">Teléfono o Celular</label>
                  <input
                    type="text"
                    value={telefono}
                    onChange={(e) => setTelefono(e.target.value)}
                    placeholder="+57 300 123 4567"
                    className="w-full px-3 py-2 rounded-xl bg-background border border-border focus:ring-2 focus:ring-primary focus:outline-none text-foreground"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-foreground mb-1">Correo (Opcional)</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="empleado@tienda.com"
                    className="w-full px-3 py-2 rounded-xl bg-background border border-border focus:ring-2 focus:ring-primary focus:outline-none text-foreground"
                  />
                </div>
              </div>

              <div className="bg-secondary/60 p-3 rounded-xl border border-border text-xs text-muted-foreground flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                <span>Al guardar, el empleado podrá entrar a la terminal digitando su PIN o usando su correo.</span>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-border">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-border text-foreground font-bold hover:bg-secondary transition-all"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-primary text-primary-foreground font-bold hover:bg-primary/90 shadow-md transition-all"
                >
                  Guardar Empleado
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
