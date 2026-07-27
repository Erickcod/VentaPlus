import React, { useState } from 'react';
import { Store, Save, DollarSign, Percent, FileText, MapPin, Phone, CheckCircle, RefreshCw, Upload, Image as ImageIcon, Palette, Sparkles } from 'lucide-react';
import { useStore } from '@/context/StoreContext';
import { toast } from 'sonner';

export const StoreConfigView: React.FC = () => {
  const { configuracion, actualizarConfiguracion } = useStore();

  const [nombre, setNombre] = useState(configuracion.nombre_empresa);
  const [nit, setNit] = useState(configuracion.nit_documento);
  const [moneda, setMoneda] = useState(configuracion.simbolo_moneda);
  const [codigoMoneda, setCodigoMoneda] = useState(configuracion.codigo_moneda);
  const [impuesto, setImpuesto] = useState(configuracion.porcentaje_impuesto_defecto);
  const [logoUrl, setLogoUrl] = useState(configuracion.logo_url || '');
  const [colorPrimario, setColorPrimario] = useState(configuracion.color_primario || '160 84% 39%');
  const [direccion, setDireccion] = useState(configuracion.direccion);
  const [telefono, setTelefono] = useState(configuracion.telefono);
  const [pieTicket, setPieTicket] = useState(configuracion.mensaje_ticket_pie);

  const handleGuardar = (e: React.FormEvent) => {
    e.preventDefault();
    actualizarConfiguracion({
      nombre_empresa: nombre,
      nit_documento: nit,
      simbolo_moneda: moneda,
      codigo_moneda: codigoMoneda,
      porcentaje_impuesto_defecto: Number(impuesto),
      logo_url: logoUrl,
      color_primario: colorPrimario,
      direccion,
      telefono,
      mensaje_ticket_pie: pieTicket
    });
    toast.success('¡Ajustes y logo guardados correctamente!', {
      description: `Los tickets y reportes ahora mostrarán el logo de "${nombre}" con la paleta de colores seleccionada.`
    });
  };

  const handleRestaurar = () => {
    setNombre('VentaPlus POS Pro (Marca Blanca)');
    setNit('900.123.456-7');
    setMoneda('$');
    setCodigoMoneda('COP');
    setImpuesto(19.00);
    setLogoUrl('');
    setDireccion('Calle Comercial # 45 - Bogotá');
    setTelefono('+57 322 721 8443');
    setPieTicket('¡Gracias por su compra! Vuelva pronto.');
    toast.info('Valores profesionales restaurados en el formulario');
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        toast.error('Por favor selecciona un archivo de imagen válido (PNG, JPG, etc.)');
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        if (reader.result) {
          const resultStr = reader.result as string;
          setLogoUrl(resultStr);
          toast.success('Imagen cargada con éxito para el logo de tu negocio');

          // Extraer color dominante automáticamente con Canvas
          const img = new Image();
          img.crossOrigin = 'Anonymous';
          img.onload = () => {
            const canvas = document.createElement('canvas');
            const ctx = canvas.getContext('2d');
            canvas.width = img.width;
            canvas.height = img.height;
            if (ctx) {
              ctx.drawImage(img, 0, 0);
              const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
              let r = 0, g = 0, b = 0, count = 0;
              for (let i = 0; i < data.length; i += 16) {
                if (data[i + 3] > 128) {
                  r += data[i];
                  g += data[i + 1];
                  b += data[i + 2];
                  count++;
                }
              }
              if (count > 0) {
                r = Math.round(r / count);
                g = Math.round(g / count);
                b = Math.round(b / count);
                const hex = `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
                setColorPrimario(hex);
                toast.success('¡Color detectado automáticamente desde tu logo!', {
                  description: `Tu paleta ahora está sincronizada con el tono de tu marca.`
                });
              }
            }
          };
          img.src = resultStr;
        }
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Encabezado */}
      <div className="bg-card border border-border rounded-2xl p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold tracking-tight flex items-center gap-2.5">
            <Store className="w-6 h-6 text-primary" />
            <span>Ajustes del Negocio y Logo</span>
          </h2>
          <p className="text-sm text-muted-foreground mt-1">
            Personaliza el nombre, logo, moneda e impuesto de tu negocio. Todos los comprobantes y reportes se adaptarán de inmediato.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={handleRestaurar}
            className="px-4 py-2 rounded-xl border border-border text-xs font-semibold hover:bg-accent transition-colors flex items-center gap-1.5"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Restaurar valores iniciales</span>
          </button>
        </div>
      </div>

      <form onSubmit={handleGuardar} className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Columna 1 & 2: Identidad Comercial */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-card border border-border rounded-2xl p-6 shadow-sm space-y-5">
            <h3 className="font-bold text-base border-b border-border/60 pb-3 flex items-center gap-2">
              <FileText className="w-5 h-5 text-primary" />
              <span>Datos Principales de tu Negocio</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1.5">
                  Nombre de tu Tienda o Negocio
                </label>
                <input
                  type="text"
                  value={nombre}
                  onChange={(e) => setNombre(e.target.value)}
                  required
                  placeholder="Ej: Ferretería El Constructor / Minimarket La 14"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-background text-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary/50"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1.5">
                  Número de Documento (NIT / RUT / Cédula)
                </label>
                <input
                  type="text"
                  value={nit}
                  onChange={(e) => setNit(e.target.value)}
                  placeholder="Ej: 900.123.456-7"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-background text-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary/50"
                />
              </div>

              {/* Sección de Logo: Subir Archivo directo o URL */}
              <div className="sm:col-span-2 bg-muted/30 border border-border/70 rounded-xl p-4 space-y-3">
                <label className="block text-xs font-bold uppercase tracking-wider text-foreground flex items-center gap-2">
                  <ImageIcon className="w-4 h-4 text-primary" />
                  <span>Logo o Imagen de tu Negocio</span>
                </label>
                
                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                  {/* Vista Previa */}
                  <div className="h-16 min-w-[4rem] max-w-[140px] px-2 rounded-xl border border-border/80 bg-card flex items-center justify-center shrink-0 overflow-hidden shadow-sm">
                    {logoUrl ? (
                      <img src={logoUrl} alt="Preview Logo" className="max-h-12 w-auto object-contain" />
                    ) : (
                      <Store className="w-8 h-8 text-muted-foreground" />
                    )}
                  </div>

                  {/* Opciones de carga fácil */}
                  <div className="flex-1 w-full space-y-2">
                    <div className="flex items-center gap-2">
                      <label className="cursor-pointer inline-flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground text-xs font-bold rounded-xl hover:opacity-90 shadow-sm transition-opacity">
                        <Upload className="w-4 h-4" />
                        <span>Subir imagen desde mi equipo o celular</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleFileUpload}
                          className="hidden"
                        />
                      </label>
                      {logoUrl && (
                        <button
                          type="button"
                          onClick={() => setLogoUrl('')}
                          className="text-xs text-red-500 hover:underline px-2 font-medium"
                        >
                          Quitar logo
                        </button>
                      )}
                    </div>

                    <div>
                      <input
                        type="text"
                        value={logoUrl}
                        onChange={(e) => setLogoUrl(e.target.value)}
                        placeholder="O si prefieres, pega el enlace web (https://...) de la imagen aquí"
                        className="w-full px-3 py-1.5 rounded-lg border border-border bg-background text-xs font-medium focus:outline-none focus:ring-1 focus:ring-primary/50 text-muted-foreground"
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1.5">
                  Dirección de tu Local o Negocio
                </label>
                <div className="relative">
                  <MapPin className="w-4 h-4 absolute left-3.5 top-3 text-muted-foreground" />
                  <input
                    type="text"
                    value={direccion}
                    onChange={(e) => setDireccion(e.target.value)}
                    placeholder="Ej: Av. Principal # 45 - 12"
                    className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-border bg-background text-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary/50"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1.5">
                  Teléfono o WhatsApp de Contacto
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 absolute left-3.5 top-3 text-muted-foreground" />
                  <input
                    type="text"
                    value={telefono}
                    onChange={(e) => setTelefono(e.target.value)}
                    placeholder="Ej: +57 300 123 4567"
                    className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-border bg-background text-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary/50"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Tarjeta de Selección de Paleta y Sincronización de Color */}
          <div className="bg-card border border-border rounded-2xl p-6 shadow-sm space-y-5">
            <div className="flex items-center justify-between border-b border-border/60 pb-3">
              <h3 className="font-bold text-base flex items-center gap-2">
                <Palette className="w-5 h-5 text-indigo-500" />
                <span>Paleta de Color de tu Negocio</span>
              </h3>
              <span className="text-[11px] bg-secondary px-2.5 py-1 rounded-full text-foreground font-bold flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                Sincronización Inteligente
              </span>
            </div>

            <p className="text-xs text-muted-foreground leading-relaxed">
              Elige el color principal que identificará a tu negocio en la barra de navegación, botones y reportes. Puedes seleccionar una paleta predefinida o subir tu logo para detectar el color automáticamente.
            </p>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {[
                { label: 'Esmeralda Pro', valor: '160 84% 39%', hex: '#10B981', colorBg: 'bg-emerald-500' },
                { label: 'Rosa Lencería', valor: '#EC4899', hex: '#EC4899', colorBg: 'bg-pink-500' },
                { label: 'Azul Tech', valor: '#3B82F6', hex: '#3B82F6', colorBg: 'bg-blue-500' },
                { label: 'Ámbar Dorado', valor: '#F59E0B', hex: '#F59E0B', colorBg: 'bg-amber-500' },
                { label: 'Violeta Royal', valor: '#8B5CF6', hex: '#8B5CF6', colorBg: 'bg-purple-500' },
                { label: 'Grafito Minimal', valor: '#475569', hex: '#475569', colorBg: 'bg-slate-600' },
              ].map((paleta) => {
                const isSelected = colorPrimario === paleta.valor || colorPrimario === paleta.hex;
                return (
                  <button
                    key={paleta.label}
                    type="button"
                    onClick={() => {
                      setColorPrimario(paleta.valor);
                      toast.info(`Paleta ${paleta.label} seleccionada`);
                    }}
                    className={`
                      p-3 rounded-xl border flex items-center gap-2.5 transition-all text-left
                      ${isSelected ? 'border-primary ring-2 ring-primary/30 bg-secondary/80 shadow-md font-extrabold' : 'border-border hover:bg-accent text-muted-foreground'}
                    `}
                  >
                    <span className={`w-6 h-6 rounded-lg ${paleta.colorBg} shrink-0 shadow-sm`} />
                    <span className="text-xs text-foreground truncate">{paleta.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="pt-2 flex items-center justify-between bg-secondary/40 p-3 rounded-xl border border-border/80 text-xs">
              <div className="flex items-center gap-2">
                <span className="font-bold text-foreground">Color Personalizado:</span>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={colorPrimario.startsWith('#') && colorPrimario.length === 7 ? colorPrimario : '#10B981'}
                  onChange={(e) => setColorPrimario(e.target.value)}
                  className="w-8 h-8 rounded-lg cursor-pointer border border-border p-0 bg-transparent"
                />
                <span className="font-mono font-bold text-muted-foreground text-xs">{colorPrimario}</span>
              </div>
            </div>
          </div>

          <div className="bg-card border border-border rounded-2xl p-6 shadow-sm space-y-5">
            <h3 className="font-bold text-base border-b border-border/60 pb-3 flex items-center gap-2">
              <DollarSign className="w-5 h-5 text-emerald-500" />
              <span>Moneda e Impuestos (IVA)</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1.5">
                  Símbolo de la Moneda
                </label>
                <select
                  value={moneda}
                  onChange={(e) => setMoneda(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-background text-sm font-bold focus:outline-none focus:ring-2 focus:ring-primary/50 cursor-pointer"
                >
                  <option value="$">$ (Pesos / Dólares)</option>
                  <option value="€">€ (Euros)</option>
                  <option value="S/">S/ (Soles Perú)</option>
                  <option value="Q">Q (Quetzales)</option>
                  <option value="Bs">Bs (Bolívares / Bolivianos)</option>
                  <option value="₡">₡ (Colones)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1.5">
                  Código del País o Moneda
                </label>
                <input
                  type="text"
                  value={codigoMoneda}
                  onChange={(e) => setCodigoMoneda(e.target.value.toUpperCase())}
                  placeholder="Ej: COP / USD / EUR"
                  maxLength={5}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-border bg-background text-sm font-bold focus:outline-none focus:ring-2 focus:ring-primary/50"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1.5">
                  Porcentaje de Impuesto (%)
                </label>
                <div className="relative">
                  <Percent className="w-4 h-4 absolute left-3.5 top-3 text-muted-foreground" />
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    max="100"
                    value={impuesto}
                    onChange={(e) => setImpuesto(Number(e.target.value))}
                    className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-border bg-background text-sm font-bold focus:outline-none focus:ring-2 focus:ring-primary/50"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Columna 3: Vista Previa del Ticket y Guardar */}
        <div className="space-y-6">
          <div className="bg-card border border-border rounded-2xl p-6 shadow-sm space-y-4">
            <h3 className="font-bold text-base border-b border-border/60 pb-3 flex items-center gap-2">
              <CheckCircle className="w-5 h-5 text-blue-500" />
              <span>Vista Previa del Ticket de Venta</span>
            </h3>

            {/* Simulación Ticket 80mm */}
            <div className="bg-secondary/40 border border-dashed border-border rounded-xl p-5 font-mono text-xs space-y-3 shadow-inner">
              <div className="text-center border-b border-border/60 pb-3">
                {logoUrl && (
                  <img src={logoUrl} alt="Logo" className="w-12 h-12 object-contain mx-auto mb-2 rounded" />
                )}
                <p className="font-extrabold text-sm uppercase text-foreground tracking-tight">{nombre || 'Nombre de Tienda'}</p>
                <p className="text-[11px] text-muted-foreground">NIT: {nit || 'Sin NIT'}</p>
                <p className="text-[11px] text-muted-foreground">{direccion}</p>
                <p className="text-[11px] text-muted-foreground">Tel: {telefono}</p>
              </div>

              <div className="space-y-1 text-muted-foreground">
                <div className="flex justify-between">
                  <span>FACTURA:</span>
                  <span className="font-bold text-foreground">#FAC-000104</span>
                </div>
                <div className="flex justify-between">
                  <span>FECHA:</span>
                  <span>{new Date().toLocaleDateString()}</span>
                </div>
              </div>

              <div className="border-t border-b border-border/60 py-2 space-y-1">
                <div className="flex justify-between font-semibold text-foreground">
                  <span>1x Audífonos Pro</span>
                  <span>{moneda}89,900.00</span>
                </div>
                <div className="flex justify-between text-[11px]">
                  <span>1x Cable USB-C 2M</span>
                  <span>{moneda}22,000.00</span>
                </div>
              </div>

              <div className="space-y-1">
                <div className="flex justify-between text-muted-foreground">
                  <span>SUBTOTAL:</span>
                  <span>{moneda}111,900.00</span>
                </div>
                <div className="flex justify-between text-muted-foreground">
                  <span>IMPUESTO ({impuesto}%):</span>
                  <span>{moneda}{(111900 * (impuesto / 100)).toLocaleString('es-CO', { minimumFractionDigits: 2 })}</span>
                </div>
                <div className="flex justify-between font-extrabold text-sm text-foreground pt-1 border-t border-border/60">
                  <span>TOTAL A PAGAR:</span>
                  <span className="text-primary">{moneda}{(111900 * (1 + impuesto / 100)).toLocaleString('es-CO', { minimumFractionDigits: 2 })}</span>
                </div>
              </div>

              <div className="text-center pt-3 border-t border-border/60 text-[11px] text-muted-foreground italic">
                <p>{pieTicket || '¡Gracias por su compra!'}</p>
              </div>
            </div>

            <div className="pt-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-muted-foreground mb-1.5">
                Mensaje de Despedida al final del Ticket
              </label>
              <textarea
                rows={2}
                value={pieTicket}
                onChange={(e) => setPieTicket(e.target.value)}
                placeholder="¡Gracias por su compra! Vuelva pronto."
                className="w-full px-3.5 py-2 rounded-xl border border-border bg-background text-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary/50"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3.5 px-6 rounded-xl bg-primary text-primary-foreground font-extrabold text-sm hover:opacity-90 shadow-lg shadow-primary/25 transition-all flex items-center justify-center gap-2"
            >
              <Save className="w-5 h-5" />
              <span>Guardar Cambios y Logo</span>
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};
