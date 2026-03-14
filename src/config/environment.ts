// Configuración de entorno
export const ENV = {
  APP_NAME: import.meta.env.VITE_APP_NAME || 'CRM Henmir',
  APP_VERSION: import.meta.env.VITE_APP_VERSION || '1.0.0',
  NODE_ENV: import.meta.env.MODE || 'development',
};

export const isDevelopment = () => ENV.NODE_ENV === 'development';
export const isProduction = () => ENV.NODE_ENV === 'production';

// URLs de configuración para diferentes entornos
export const API_URLS = {
  production: 'https://149.130.160.182.sslip.io', // URL con SSL de tu VM
};

export const getApiUrl = () => {
  return API_URLS.production;
};
