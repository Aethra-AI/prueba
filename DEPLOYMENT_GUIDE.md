# 🚀 Guía de Despliegue a GitHub Pages

## ✅ Configuración Completada

Este proyecto ha sido configurado para funcionar correctamente en GitHub Pages con las siguientes modificaciones:

### 🔧 Cambios Realizados:

1. **Router**: Cambiado de `BrowserRouter` a `HashRouter` para compatibilidad con GitHub Pages
2. **Base URL**: Configurada en `vite.config.ts` para usar `/Recruit-CRM-ATS/`
3. **Scripts**: Agregados scripts específicos para GitHub Pages en `package.json`
4. **API**: Configurada para usar la IP de tu VM: `http://149.130.160.182:5000`
5. **GitHub Actions**: Configurado deploy automático

## 📋 Pasos para Desplegar:

### 1. Instalar dependencias:
```bash
npm install
```

### 2. Probar localmente (opcional):
```bash
npm run preview:gh-pages
```

### 3. Build para GitHub Pages:
```bash
npm run build:gh-pages
```

### 4. Deploy manual (alternativo):
```bash
npm run deploy:gh-pages
```

## 🌐 URLs del Proyecto:

- **GitHub Pages**: `https://aethra-ai.github.io/Recruit-CRM-ATS/`
- **Backend API**: `http://149.130.160.182:5000`
- **Repositorio**: `https://github.com/Aethra-AI/Recruit-CRM-ATS.git`

## ⚙️ Configuración de GitHub Pages:

1. Ve a **Settings** del repositorio
2. Scroll hasta **Pages** en el sidebar
3. En **Source**, selecciona **GitHub Actions**
4. El deploy se ejecutará automáticamente en cada push a `main`

## 🔧 Variables de Entorno:

Para desarrollo local, crea un archivo `.env.local`:
```env
VITE_API_BASE_URL=http://localhost:5000
```

Para producción, el sistema usará automáticamente:
```env
VITE_API_BASE_URL=http://149.130.160.182:5000
```

## 🚨 Notas Importantes:

- ✅ **HashRouter**: Las rutas funcionarán como `/#/candidates` en lugar de `/candidates`
- ✅ **Base URL**: Configurada para `/Recruit-CRM-ATS/`
- ✅ **API**: Apunta a tu VM en Oracle Cloud
- ✅ **Build**: Optimizado para producción con chunks separados

## 🔍 Troubleshooting:

### Si las rutas no funcionan:
- Verifica que estás usando `HashRouter` (ya configurado)
- Asegúrate de que la base URL está correcta

### Si la API no conecta:
- Verifica que tu VM está ejecutándose
- Confirma que el puerto 5000 está abierto
- Revisa la IP en `environment.ts`

### Si el deploy falla:
- Verifica que tienes permisos de escritura en el repositorio
- Revisa los logs de GitHub Actions
- Asegúrate de que la rama `main` existe

## 📞 Soporte:

Si tienes problemas:
1. Revisa los logs de GitHub Actions
2. Verifica la configuración de la VM
3. Confirma que todas las dependencias están instaladas

---

*Configuración completada el 29 de septiembre de 2025*
