/**
 * Parche global para prevenir errores de fechas inválidas
 * Intercepta los métodos de Date que pueden causar RangeError
 * 🛡️ CRÍTICO: Este parche previene que la aplicación crashee por fechas inválidas
 */

// Guardar métodos originales
const originalToLocaleDateString = Date.prototype.toLocaleDateString;
const originalToLocaleTimeString = Date.prototype.toLocaleTimeString;
const originalToLocaleString = Date.prototype.toLocaleString;

// Función helper para validar fecha
function isValidDate(date: Date): boolean {
  if (!(date instanceof Date)) return false;
  const time = date.getTime();
  return !isNaN(time) && isFinite(time);
}

// Parchear toLocaleDateString con logging detallado
Date.prototype.toLocaleDateString = function(...args: any[]) {
  if (!isValidDate(this)) {
    const errorInfo = {
      value: this,
      type: typeof this,
      constructor: this.constructor?.name,
      time: this.getTime(),
      stack: new Error().stack?.split('\n').slice(1, 4).join('\n')
    };
    console.error('❌ CRÍTICO: Intento de formatear fecha inválida con toLocaleDateString:', errorInfo);
    return '—';
  }
  try {
    return originalToLocaleDateString.apply(this, args as any);
  } catch (e: any) {
    const errorInfo = {
      error: e.message,
      date: this,
      args: args,
      stack: e.stack?.split('\n').slice(0, 5).join('\n')
    };
    console.error('❌ CRÍTICO: Error en toLocaleDateString:', errorInfo);
    return '—';
  }
};

// Parchear toLocaleTimeString con logging detallado
Date.prototype.toLocaleTimeString = function(...args: any[]) {
  if (!isValidDate(this)) {
    const errorInfo = {
      value: this,
      type: typeof this,
      constructor: this.constructor?.name,
      time: this.getTime(),
      stack: new Error().stack?.split('\n').slice(1, 4).join('\n')
    };
    console.error('❌ CRÍTICO: Intento de formatear fecha inválida con toLocaleTimeString:', errorInfo);
    return '—';
  }
  try {
    return originalToLocaleTimeString.apply(this, args as any);
  } catch (e: any) {
    const errorInfo = {
      error: e.message,
      date: this,
      args: args,
      stack: e.stack?.split('\n').slice(0, 5).join('\n')
    };
    console.error('❌ CRÍTICO: Error en toLocaleTimeString:', errorInfo);
    return '—';
  }
};

// Parchear toLocaleString con logging detallado
Date.prototype.toLocaleString = function(...args: any[]) {
  if (!isValidDate(this)) {
    const errorInfo = {
      value: this,
      type: typeof this,
      constructor: this.constructor?.name,
      time: this.getTime(),
      stack: new Error().stack?.split('\n').slice(1, 4).join('\n')
    };
    console.error('❌ CRÍTICO: Intento de formatear fecha inválida con toLocaleString:', errorInfo);
    return '—';
  }
  try {
    return originalToLocaleString.apply(this, args as any);
  } catch (e: any) {
    const errorInfo = {
      error: e.message,
      date: this,
      args: args,
      stack: e.stack?.split('\n').slice(0, 5).join('\n')
    };
    console.error('❌ CRÍTICO: Error en toLocaleString:', errorInfo);
    return '—';
  }
};

// NOTA: No parcheamos el constructor Date directamente porque podría romper funcionalidad
// En su lugar, confiamos en que los métodos toLocale* estén protegidos

console.log('🛡️ Parche global de fechas aplicado correctamente');

