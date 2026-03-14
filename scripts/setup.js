#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

console.log('🚀 Configurando proyecto CRM Henmir...\n');

// Crear archivo .env si no existe
const envPath = path.join(__dirname, '..', '.env');
const envContent = `# Configuración para desarrollo local
VITE_API_BASE_URL=http://localhost:5000
VITE_APP_NAME=CRM Henmir
VITE_APP_VERSION=1.0.0
`;

if (!fs.existsSync(envPath)) {
  fs.writeFileSync(envPath, envContent);
  console.log('✅ Archivo .env creado');
} else {
  console.log('⚠️  Archivo .env ya existe, saltando...');
}

// Verificar estructura de directorios
const requiredDirs = [
  'src/config',
  'src/contexts',
  'src/hooks',
  'src/lib',
  'src/components/auth'
];

requiredDirs.forEach(dir => {
  const fullPath = path.join(__dirname, '..', dir);
  if (!fs.existsSync(fullPath)) {
    fs.mkdirSync(fullPath, { recursive: true });
    console.log(`✅ Directorio ${dir} creado`);
  }
});

// Verificar archivos de configuración
const configFiles = [
  'src/config/api.ts',
  'src/config/environment.ts',
  'src/contexts/AuthContext.tsx',
  'src/hooks/useApiQueries.ts',
  'src/lib/api-client.ts'
];

configFiles.forEach(file => {
  const fullPath = path.join(__dirname, '..', file);
  if (fs.existsSync(fullPath)) {
    console.log(`✅ ${file} existe`);
  } else {
    console.log(`❌ ${file} no encontrado`);
  }
});

console.log('\n🎉 Configuración completada!');
console.log('\n📋 Próximos pasos:');
console.log('1. Asegúrate de que el backend esté corriendo en http://localhost:5000');
console.log('2. Ejecuta "npm install" si no lo has hecho');
console.log('3. Ejecuta "npm run dev" para iniciar el frontend');
console.log('4. Ve a http://localhost:5173 para ver la aplicación');
console.log('\n📖 Lee INTEGRATION_README.md para más detalles');
