# Integración Frontend-Backend - CRM Henmir

## 🚀 Configuración del Proyecto

Este proyecto ha sido configurado para conectar el frontend React con el backend Flask de manera modular y fácil de configurar para diferentes entornos.

### 📁 Estructura de Archivos Nuevos

```
src/
├── config/
│   ├── api.ts              # Configuración de endpoints de la API
│   └── environment.ts      # Configuración de entornos
├── contexts/
│   └── AuthContext.tsx     # Contexto de autenticación
├── hooks/
│   └── useApiQueries.ts    # Hooks personalizados para queries
├── lib/
│   └── api-client.ts       # Cliente API con autenticación
└── components/
    └── auth/
        ├── LoginForm.tsx   # Formulario de login
        └── ProtectedRoute.tsx # Componente de protección de rutas
```

### 🔧 Configuración de Entornos

#### Desarrollo Local
1. Crea un archivo `.env` en la raíz del proyecto frontend:
```env
VITE_API_BASE_URL=http://localhost:5000
VITE_APP_NAME=CRM Henmir
VITE_APP_VERSION=1.0.0
```

2. Asegúrate de que el backend esté corriendo en `http://localhost:5000`

#### Producción
1. Actualiza el archivo `src/config/environment.ts` con tu dominio de producción:
```typescript
export const API_URLS = {
  development: 'http://localhost:5000',
  production: 'https://tu-dominio-backend.com', // Tu dominio real
};
```

2. El frontend se desplegará en GitHub Pages y se conectará automáticamente al backend en producción.

### 🔐 Sistema de Autenticación

- **Login**: Usa JWT tokens almacenados en localStorage
- **Protección de rutas**: Todas las rutas están protegidas por `ProtectedRoute`
- **Headers automáticos**: El cliente API incluye automáticamente el token en las peticiones
- **Logout**: Limpia el token y redirige al login

### 📊 Páginas Conectadas

#### ✅ Dashboard
- **Datos reales**: Estadísticas de candidatos, entrevistas, etc.
- **Carga**: Estados de loading con skeletons
- **Errores**: Manejo de errores con mensajes informativos

#### ✅ Candidatos
- **Búsqueda**: Integrada con el endpoint `/api/candidates/search`
- **Filtros**: Por estado, puntuación, etc.
- **Paginación**: Implementada con el backend
- **Modal**: Perfil detallado del candidato

#### 🔄 En Progreso
- **Vacantes**: Próxima implementación
- **Aplicaciones**: Próxima implementación
- **Analytics**: Próxima implementación

### 🛠️ Hooks Disponibles

```typescript
// Dashboard
useDashboardData()
useDashboardActivity()

// Candidatos
useCandidates(params)
useCandidateProfile(id)
useUpdateCandidateScore()
useAddCandidateInteraction()

// Vacantes
useVacancies(params)
useActiveVacancies()
useVacancyPipeline(id)

// Aplicaciones
useApplications(params)
useUpdateApplicationStatus()
useDeleteApplication()

// Y muchos más...
```

### 🔄 Mutaciones con Feedback

Todas las mutaciones incluyen:
- **Loading states**: Botones deshabilitados durante la operación
- **Toast notifications**: Mensajes de éxito/error
- **Invalidación de cache**: Actualización automática de datos
- **Manejo de errores**: Captura y muestra errores apropiadamente

### 🎨 UI/UX Mejorado

- **Skeletons**: Loading states elegantes
- **Estados vacíos**: Mensajes informativos cuando no hay datos
- **Errores**: Alertas claras con iconos
- **Responsive**: Funciona en móvil y desktop
- **Animaciones**: Transiciones suaves con Framer Motion

### 🚀 Comandos de Desarrollo

```bash
# Instalar dependencias
npm install

# Desarrollo local (con backend en localhost:5000)
npm run dev

# Build para producción
npm run build

# Preview de producción
npm run preview
```

### 🔧 Configuración del Backend

El backend debe tener:
1. **CORS configurado** para el dominio del frontend
2. **JWT authentication** implementado
3. **Endpoints** documentados en `src/config/api.ts`
4. **Base de datos** con las tablas necesarias

### 📝 Próximos Pasos

1. **Conectar Vacantes**: Implementar gestión completa de vacantes
2. **Conectar Aplicaciones**: Pipeline de aplicaciones con estados
3. **Conectar Analytics**: Reportes y métricas en tiempo real
4. **Optimizaciones**: Cache, lazy loading, etc.
5. **Testing**: Tests unitarios y de integración

### 🐛 Troubleshooting

**Error de CORS**: Verifica que el backend tenga CORS configurado para tu dominio
**Error 401**: Verifica que el token JWT sea válido y no haya expirado
**Error 500**: Revisa los logs del backend para errores de base de datos
**Datos no cargan**: Verifica que los endpoints del backend respondan correctamente

### 📞 Soporte

Para problemas o dudas sobre la integración, revisa:
1. Los logs del navegador (F12 → Console)
2. Los logs del backend
3. La documentación de la API en `src/config/api.ts`
