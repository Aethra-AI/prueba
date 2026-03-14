# Componentes de Modal Responsivos

Este documento explica cómo usar los nuevos componentes de modal responsivos que se han implementado para mejorar la experiencia de usuario en dispositivos móviles y de escritorio.

## Componentes Disponibles

### 1. Dialog Base Mejorado (`dialog.tsx`)

El componente `DialogContent` base ahora incluye soporte para diferentes tamaños y modos fullscreen:

```tsx
import { Dialog, DialogContent } from '@/components/ui/dialog';

<Dialog open={isOpen} onOpenChange={onClose}>
  <DialogContent 
    size="xl"           // sm, md, lg, xl, 2xl, full
    fullscreen={false}  // true para modo pantalla completa
  >
    {/* Contenido del modal */}
  </DialogContent>
</Dialog>
```

**Tamaños disponibles:**
- `sm`: Modal pequeño (max-w-sm)
- `md`: Modal mediano (max-w-md)
- `lg`: Modal grande (max-w-4xl) - **Por defecto**
- `xl`: Modal extra grande (max-w-6xl)
- `2xl`: Modal muy grande (max-w-7xl)
- `full`: Modal de pantalla completa (95vw x 90vh)

### 2. ResponsiveDialog (`responsive-dialog.tsx`)

Componente wrapper que maneja automáticamente la responsividad:

```tsx
import { ResponsiveDialog } from '@/components/ui/responsive-dialog';

<ResponsiveDialog
  open={isOpen}
  onOpenChange={onClose}
  title="Título del Modal"
  description="Descripción opcional"
  size="xl"
  fullscreen={false}
>
  {/* Contenido */}
</ResponsiveDialog>
```

### 3. ProfileModal

Especializado para modales de perfiles con avatar y estado:

```tsx
import { ProfileModal } from '@/components/ui/responsive-dialog';

<ProfileModal
  open={isOpen}
  onOpenChange={onClose}
  title="Perfil del Candidato"
  avatar={<Avatar>...</Avatar>}
  status={<Badge>Activo</Badge>}
>
  {/* Contenido del perfil */}
</ProfileModal>
```

### 4. DataModal

Especializado para modales con datos y tablas:

```tsx
import { DataModal } from '@/components/ui/responsive-dialog';

<DataModal
  open={isOpen}
  onOpenChange={onClose}
  title="Datos del Cliente"
>
  {/* Tablas, gráficos, etc. */}
</DataModal>
```

## Comportamiento Responsivo

### Móvil (< 768px)
- **Tamaño**: Siempre fullscreen
- **Padding**: Reducido (p-4)
- **Tabs**: Texto abreviado y menos columnas
- **Grid**: Una columna
- **Header**: Stack vertical

### Tablet (768px - 1024px)
- **Tamaño**: 95vw x 90vh
- **Padding**: Medio (p-4)
- **Tabs**: Texto completo, menos columnas
- **Grid**: Responsive (1-2 columnas)

### Desktop (> 1024px)
- **Tamaño**: Según el prop `size`
- **Padding**: Normal (p-6)
- **Tabs**: Texto completo, todas las columnas
- **Grid**: Máximo de columnas

## Mejores Prácticas

### 1. Usar el Hook useResponsive

```tsx
import { useResponsive } from '@/hooks/useResponsive';

function MyModal() {
  const { isMobile, isTablet } = useResponsive();
  
  return (
    <DialogContent 
      size={isMobile ? "full" : isTablet ? "xl" : "lg"}
      fullscreen={isMobile}
    >
      {/* Contenido adaptativo */}
    </DialogContent>
  );
}
```

### 2. Adaptar Contenido

```tsx
// Grid responsivo
<div className={`grid gap-6 ${
  isMobile ? 'grid-cols-1' : 
  isTablet ? 'grid-cols-1 lg:grid-cols-2' : 
  'md:grid-cols-2'
}`}>
  {/* Cards */}
</div>

// Tabs responsivos
<TabsList className={`w-full ${
  isMobile ? 'grid-cols-3 h-auto' : 
  isTablet ? 'grid-cols-4' : 
  'grid-cols-5'
}`}>
  <TabsTrigger className={isMobile ? 'text-xs px-2 py-2' : ''}>
    {isMobile ? 'Resumen' : 'Resumen'}
  </TabsTrigger>
</TabsList>
```

### 3. Texto Adaptativo

```tsx
<DialogTitle className={`${
  isMobile ? 'text-xl' : 'text-2xl'
} font-bold`}>
  {title}
</DialogTitle>

<p className={`${
  isMobile ? 'text-base' : 'text-lg'
} text-muted-foreground`}>
  {description}
</p>
```

## Modales Actualizados

Los siguientes modales ya han sido actualizados con las mejoras responsivas:

- ✅ `CandidateProfileModal`
- ✅ `ClientDetailModal`
- ✅ `VacancyDetailsModal`
- ✅ `CVUploadModal`
- ✅ `ApplicationModal`
- ✅ `ClientDashboardModal`

## Migración de Modales Existentes

Para migrar un modal existente:

1. **Importar el hook**:
   ```tsx
   import { useResponsive } from '@/hooks/useResponsive';
   ```

2. **Agregar el hook**:
   ```tsx
   const { isMobile, isTablet } = useResponsive();
   ```

3. **Actualizar DialogContent**:
   ```tsx
   <DialogContent 
     size={isMobile ? "full" : isTablet ? "xl" : "lg"}
     fullscreen={isMobile}
   >
   ```

4. **Adaptar contenido interno**:
   - Grids responsivos
   - Texto adaptativo
   - Tabs responsivos
   - Padding condicional

## Ejemplo Completo

```tsx
import { useState } from 'react';
import { useResponsive } from '@/hooks/useResponsive';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';

export function MyResponsiveModal({ isOpen, onClose }) {
  const { isMobile, isTablet } = useResponsive();
  
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent 
        size={isMobile ? "full" : isTablet ? "xl" : "lg"}
        fullscreen={isMobile}
      >
        <DialogHeader className={isMobile ? 'p-4 pb-2' : 'p-6 pb-0'}>
          <DialogTitle className={isMobile ? 'text-xl' : 'text-2xl'}>
            Título del Modal
          </DialogTitle>
        </DialogHeader>
        
        <div className={`${isMobile ? 'p-4' : 'p-6'}`}>
          <div className={`grid gap-6 ${
            isMobile ? 'grid-cols-1' : 'md:grid-cols-2'
          }`}>
            {/* Contenido responsivo */}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
```

## Stack de Modales (Futuro)

Para modales que necesiten apilarse en móvil, usar:

```tsx
import { useModalStack } from '@/components/ui/modal-stack';

const { pushModal, popModal } = useModalStack();
```

Esto permitirá que los modales se apilen verticalmente en dispositivos móviles, mejorando la experiencia de navegación.
