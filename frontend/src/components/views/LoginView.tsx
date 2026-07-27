import React, { useState } from 'react';
import { Store, ShieldCheck, Lock, Mail, KeyRound, AlertCircle, ArrowRight } from 'lucide-react';
import { useStore } from '@/context/StoreContext';
import { toast } from 'sonner';

export const LoginView: React.FC = () => {
  const { configuracion, login, usuarios } = useStore();
  const [modoAuth, setModoAuth] = useState<'PIN' | 'CREDENTIALS'>('PIN');
  
  // Estado Modo PIN
  const [pinInput, setPinInput] = useState('');
  
  // Estado Modo Credenciales
  const [emailInput, setEmailInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');

  const [errorMsg, setErrorMsg] = useState('');

  // Ingreso mediante Teclado PIN en Terminal POS Touch
  const handlePinDigit = (digit: string) => {
    if (pinInput.length < 6) {
      const nuevoPin = pinInput + digit;
      setPinInput(nuevoPin);
      setErrorMsg('');
      
      // Auto-enviar si alcanza 4 dígitos (estándar PIN en POS)
      if (nuevoPin.length === 4) {
        ejecutarLogin('', nuevoPin);
      }
    }
  };

  const handleClearPin = () => {
    setPinInput('');
    setErrorMsg('');
  };

  const handleBackspacePin = () => {
    setPinInput(prev => prev.slice(0, -1));
    setErrorMsg('');
  };

  const ejecutarLogin = (email: string, claveOpin: string) => {
    setErrorMsg('');
    // Verificar si el usuario existe pero está suspendido
    const usuarioSuspendido = usuarios.find(u => {
      if (email.trim() !== '') {
        return u.email.toLowerCase() === email.toLowerCase() && u.password_hash === claveOpin;
      } else {
        return u.pin_acceso === claveOpin;
      }
    });

    if (usuarioSuspendido && !usuarioSuspendido.activo) {
      setErrorMsg('Tu usuario está temporalmente suspendido. Consulta con el Administrador.');
      toast.error('Acceso bloqueado: usuario inactivo o suspendido.');
      setPinInput('');
      return;
    }

    const exito = login(email, claveOpin);
    if (!exito) {
      setErrorMsg('Credenciales o PIN incorrectos. Verifique e intente nuevamente.');
      toast.error('PIN o contraseña inválidos.');
      setPinInput('');
    } else {
      toast.success('¡Bienvenido al sistema!');
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (modoAuth === 'PIN') {
      if (!pinInput.trim()) {
        setErrorMsg('Por favor ingrese su PIN de acceso.');
        return;
      }
      ejecutarLogin('', pinInput);
    } else {
      if (!emailInput.trim() || !passwordInput.trim()) {
        setErrorMsg('Por favor ingrese correo electrónico y contraseña.');
        return;
      }
      ejecutarLogin(emailInput, passwordInput);
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4 selection:bg-primary/20 selection:text-primary relative overflow-hidden">
      {/* Fondo decorativo Fintech */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/10 rounded-full blur-3xl pointer-events-none -z-10 animate-pulse" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-primary/10 rounded-full blur-3xl pointer-events-none -z-10 animate-pulse" style={{ animationDelay: '2s' }} />

      <div className="w-full max-w-md animate-in fade-in zoom-in duration-300">
        {/* Cabecera / Identidad Comercial del Negocio */}
        <div className="text-center mb-8">
          {configuracion.logo_url ? (
            <div className="h-24 max-w-[260px] flex items-center justify-center mx-auto mb-5 overflow-hidden">
              <img src={configuracion.logo_url} alt="Logo de la Empresa" className="max-h-24 w-auto object-contain drop-shadow-lg transition-transform hover:scale-105 duration-300" />
            </div>
          ) : (
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-primary via-primary/80 to-primary/60 flex items-center justify-center text-primary-foreground shadow-2xl shadow-primary/30 font-bold text-2xl mx-auto mb-4 border border-white/10">
              <Store className="w-9 h-9" />
            </div>
          )}
          <h1 className="text-2xl font-black tracking-tight text-foreground">
            {configuracion.nombre_empresa}
          </h1>
          <p className="text-xs text-muted-foreground mt-1 font-semibold flex items-center justify-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-emerald-500" />
            <span>Terminal POS Seguro • Trazabilidad & RBAC 360°</span>
          </p>
        </div>

        {/* Tarjeta de Autenticación Principal */}
        <div className="bg-card/90 backdrop-blur-xl border border-border rounded-3xl p-6 sm:p-8 shadow-2xl relative">
          {/* Selector de Modo de Autenticación (PIN vs Credenciales) */}
          <div className="flex bg-secondary/80 p-1 rounded-2xl border border-border mb-6">
            <button
              type="button"
              onClick={() => { setModoAuth('PIN'); setErrorMsg(''); }}
              className={`flex-1 py-2.5 rounded-xl text-xs font-extrabold flex items-center justify-center gap-2 transition-all ${
                modoAuth === 'PIN'
                  ? 'bg-primary text-primary-foreground shadow-md shadow-primary/25'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <KeyRound className="w-4 h-4" />
              <span>PIN Rápido (Caja Touch)</span>
            </button>

            <button
              type="button"
              onClick={() => { setModoAuth('CREDENTIALS'); setErrorMsg(''); }}
              className={`flex-1 py-2.5 rounded-xl text-xs font-extrabold flex items-center justify-center gap-2 transition-all ${
                modoAuth === 'CREDENTIALS'
                  ? 'bg-primary text-primary-foreground shadow-md shadow-primary/25'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <Lock className="w-4 h-4" />
              <span>Login Gerencia (Email)</span>
            </button>
          </div>

          {errorMsg && (
            <div className="mb-6 p-3 rounded-2xl bg-red-500/10 border border-red-500/30 text-red-600 dark:text-red-400 text-xs font-bold flex items-center gap-2 animate-bounce">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <form onSubmit={handleFormSubmit}>
            {modoAuth === 'PIN' ? (
              /* =========================================================
                 MODO 1: TECLADO PIN PARA CAJEROS Y BODEGUEROS (TOUCH)
                 ========================================================= */
              <div className="space-y-6">
                {/* Visualizador numérico enmascarado */}
                <div className="bg-secondary/60 border-2 border-primary/40 rounded-2xl p-4 text-center">
                  <p className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider mb-2">
                    Ingrese PIN de Seguridad (4 dígitos)
                  </p>
                  <div className="flex justify-center gap-3">
                    {[0, 1, 2, 3].map(index => {
                      const filled = pinInput.length > index;
                      return (
                        <div
                          key={index}
                          className={`w-10 h-12 rounded-xl border flex items-center justify-center text-xl font-mono font-black transition-all ${
                            filled
                              ? 'bg-primary text-primary-foreground border-primary scale-105 shadow-md'
                              : 'bg-background border-border text-muted-foreground/30'
                          }`}
                        >
                          {filled ? '•' : '○'}
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Teclado Numérico Táctil */}
                <div className="grid grid-cols-3 gap-3">
                  {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map(num => (
                    <button
                      key={num}
                      type="button"
                      onClick={() => handlePinDigit(num)}
                      className="py-3.5 bg-secondary hover:bg-accent text-foreground font-mono font-extrabold text-lg rounded-2xl border border-border shadow-sm active:scale-95 transition-all"
                    >
                      {num}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={handleClearPin}
                    className="py-3.5 bg-red-500/10 hover:bg-red-500/20 text-red-600 font-bold text-xs uppercase rounded-2xl border border-red-500/20 active:scale-95 transition-all"
                  >
                    Limpiar
                  </button>
                  <button
                    type="button"
                    onClick={() => handlePinDigit('0')}
                    className="py-3.5 bg-secondary hover:bg-accent text-foreground font-mono font-extrabold text-lg rounded-2xl border border-border shadow-sm active:scale-95 transition-all"
                  >
                    0
                  </button>
                  <button
                    type="button"
                    onClick={handleBackspacePin}
                    className="py-3.5 bg-secondary hover:bg-accent text-foreground font-bold text-xs uppercase rounded-2xl border border-border shadow-sm active:scale-95 transition-all"
                  >
                    ⌫ Borrar
                  </button>
                </div>

                <button
                  type="submit"
                  className="w-full py-3.5 bg-primary hover:bg-primary/90 text-primary-foreground font-black text-sm rounded-2xl shadow-lg shadow-primary/30 flex items-center justify-center gap-2 transition-all active:scale-98"
                >
                  <span>Entrar al Sistema</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            ) : (
              /* =========================================================
                 MODO 2: FORMULARIO CORREO Y CONTRASEÑA PARA GERENCIA
                 ========================================================= */
              <div className="space-y-4">
                <div>
                  <label className="text-xs font-bold text-muted-foreground block mb-1.5 uppercase tracking-wider">
                    Correo Electrónico Corporativo
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 absolute left-3.5 top-3.5 text-muted-foreground" />
                    <input
                      type="email"
                      value={emailInput}
                      onChange={(e) => setEmailInput(e.target.value)}
                      placeholder="admin@tiendapos.com"
                      className="w-full pl-10 pr-4 py-3 rounded-2xl border border-border bg-background text-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary/60"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-bold text-muted-foreground block mb-1.5 uppercase tracking-wider">
                    Contraseña o PIN Master
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 absolute left-3.5 top-3.5 text-muted-foreground" />
                    <input
                      type="password"
                      value={passwordInput}
                      onChange={(e) => setPasswordInput(e.target.value)}
                      placeholder="••••••••"
                      className="w-full pl-10 pr-4 py-3 rounded-2xl border border-border bg-background text-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary/60"
                      required
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full py-3.5 bg-primary hover:bg-primary/90 text-primary-foreground font-black text-sm rounded-2xl shadow-lg shadow-primary/30 flex items-center justify-center gap-2 transition-all active:scale-98 mt-6"
                >
                  <span>Autenticar y Acceder</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </form>

        </div>

        {/* Pie de Trazabilidad */}
        <p className="text-center text-[11px] text-muted-foreground/80 mt-6 font-medium">
          Sistema POS Local-First • Cifrado en memoria y control de acceso transaccional
        </p>
      </div>
    </div>
  );
};
