/**
 * Utilidades para formateo de moneda
 * Previene errores cuando los valores son null o undefined
 */

/**
 * Formatea un número como moneda en lempiras hondureñas
 * @param amount - El monto a formatear
 * @param options - Opciones adicionales para el formateo
 * @returns String formateado con el símbolo L.
 */
export const formatCurrency = (
  amount: number | null | undefined,
  options?: {
    minimumFractionDigits?: number;
    maximumFractionDigits?: number;
    locale?: string;
  }
): string => {
  // Si el valor es null, undefined o no es un número válido, retornar 0.00
  if (amount === null || amount === undefined || isNaN(amount)) {
    const defaultAmount = 0;
    const { minimumFractionDigits = 2, maximumFractionDigits = 2, locale = 'es-HN' } = options || {};
    return `L. ${defaultAmount.toLocaleString(locale, { 
      minimumFractionDigits, 
      maximumFractionDigits 
    })}`;
  }

  const { minimumFractionDigits = 2, maximumFractionDigits = 2, locale = 'es-HN' } = options || {};
  return `L. ${amount.toLocaleString(locale, { 
    minimumFractionDigits, 
    maximumFractionDigits 
  })}`;
};

/**
 * Formatea un número como moneda en dólares
 * @param amount - El monto a formatear
 * @param options - Opciones adicionales para el formateo
 * @returns String formateado con el símbolo $
 */
export const formatDollarCurrency = (
  amount: number | null | undefined,
  options?: {
    minimumFractionDigits?: number;
    maximumFractionDigits?: number;
    locale?: string;
  }
): string => {
  // Si el valor es null, undefined o no es un número válido, retornar 0.00
  if (amount === null || amount === undefined || isNaN(amount)) {
    const defaultAmount = 0;
    const { minimumFractionDigits = 2, maximumFractionDigits = 2, locale = 'en-US' } = options || {};
    return `$${defaultAmount.toLocaleString(locale, { 
      minimumFractionDigits, 
      maximumFractionDigits 
    })}`;
  }

  const { minimumFractionDigits = 2, maximumFractionDigits = 2, locale = 'en-US' } = options || {};
  return `$${amount.toLocaleString(locale, { 
    minimumFractionDigits, 
    maximumFractionDigits 
  })}`;
};

/**
 * Formatea un número como número con separadores de miles
 * @param value - El valor a formatear
 * @param locale - Locale para el formateo (por defecto 'es-HN')
 * @returns String formateado
 */
export const formatNumber = (
  value: number | null | undefined,
  locale: string = 'es-HN'
): string => {
  if (value === null || value === undefined || isNaN(value)) {
    return '0';
  }
  return value.toLocaleString(locale);
};
