# 🔐 GUÍA DE IMPLEMENTACIÓN DE PERMISOS EN FRONTEND

**Fecha:** Octubre 9, 2025  
**Estado:** Guía completa para implementar permisos en todas las vistas

---

## 📋 RESUMEN

Esta guía proporciona los **patrones estándar** para integrar el sistema de permisos en todas las vistas del CRM.

**Archivos ya implementados:**
- ✅ `AuthContext.tsx` - Ampliado con permisos
- ✅ `usePermissions.ts` - Hook de permisos
- ✅ `useTeam.ts` - Hook de equipos
- ✅ `PermissionGate.tsx` - Componentes de control
- ✅ `RoleGuard.tsx` - Guardias por rol
- ✅ `TeamManagement.tsx` - Página de equipos
- ✅ `Sidebar.tsx` - Filtrado por rol

**Archivos parcialmente actualizados:**
- ⚠️ `CandidatesResponsive.tsx` - Ejemplo implementado
- ⚠️ `VacanciesResponsive.tsx` - Ejemplo parcial

---

## 🎯 PATRÓN ESTÁNDAR DE IMPLEMENTACIÓN

### **Paso 1: Imports necesarios**

Agregar al inicio de cada vista:

```typescript
// 🔐 MÓDULO F6: Imports de permisos
import { usePermissions } from "@/hooks/usePermissions";
import { CanCreate, CanEdit, CanDelete } from "@/components/shared/PermissionGate";
```

---

### **Paso 2: Hook de permisos en el componente**

Agregar dentro del componente:

```typescript
export default function MiVista() {
  const { isMobile } = useResponsive();
  const { canCreate, canEdit, canDelete } = usePermissions(); // 🔐 MÓDULO F6
  // ... resto del código
}
```

---

### **Paso 3: Envolver botones de creación**

**Antes:**
```typescript
<Button onClick={() => setIsCreateModalOpen(true)}>
  <Plus className="w-4 h-4 mr-2" />
  Nuevo Recurso
</Button>
```

**Después:**
```typescript
<CanCreate resource="vacancy">
  <Button onClick={() => setIsCreateModalOpen(true)}>
    <Plus className="w-4 h-4 mr-2" />
    Nuevo Recurso
  </Button>
</CanCreate>
```

---

### **Paso 4: Filtrar Floating Actions**

**Antes:**
```typescript
const floatingActions = [
  {
    icon: <Plus className="w-4 h-4" />,
    label: "Crear",
    onClick: () => setIsCreateModalOpen(true),
  },
  // ... más acciones
];
```

**Después:**
```typescript
// 🔐 MÓDULO F6: Filtrar según permisos
const floatingActions = canCreate('vacancy') ? [
  {
    icon: <Plus className="w-4 h-4" />,
    label: "Crear",
    onClick: () => setIsCreateModalOpen(true),
  },
  // ... más acciones
] : [];
```

---

### **Paso 5: Condicionar DropdownMenuItems**

**Antes:**
```typescript
<DropdownMenuContent>
  <DropdownMenuItem>
    <Eye className="w-4 h-4 mr-2" />
    Ver
  </DropdownMenuItem>
  <DropdownMenuItem>
    <Edit className="w-4 h-4 mr-2" />
    Editar
  </DropdownMenuItem>
  <DropdownMenuItem>
    <Trash2 className="w-4 h-4 mr-2" />
    Eliminar
  </DropdownMenuItem>
</DropdownMenuContent>
```

**Después:**
```typescript
<DropdownMenuContent>
  {/* Ver siempre visible */}
  <DropdownMenuItem>
    <Eye className="w-4 h-4 mr-2" />
    Ver
  </DropdownMenuItem>
  
  {/* 🔐 MÓDULO F6: Condicionar edición */}
  {canEdit('vacancy') && (
    <DropdownMenuItem>
      <Edit className="w-4 h-4 mr-2" />
      Editar
    </DropdownMenuItem>
  )}
  
  {/* 🔐 MÓDULO F6: Condicionar eliminación */}
  {canDelete('vacancy') && (
    <DropdownMenuItem className="text-destructive">
      <Trash2 className="w-4 h-4 mr-2" />
      Eliminar
    </DropdownMenuItem>
  )}
</DropdownMenuContent>
```

---

## 📁 VISTAS A ACTUALIZAR

### **1. CandidatesResponsive.tsx** ✅ (YA ACTUALIZADO)
**Resource type:** `'candidate'`

**Cambios aplicados:**
- ✅ Imports de permisos
- ✅ Hook `usePermissions`
- ✅ Botones "Cargar CVs" y "Nuevo Candidato" envueltos en `<CanCreate>`
- ✅ Floating actions filtrados por `canCreate`
- ✅ Dropdown menu items condicionados (`canEdit`, `canDelete`)

---

### **2. VacanciesResponsive.tsx** ⚠️ (PARCIALMENTE ACTUALIZADO)
**Resource type:** `'vacancy'`

**Cambios aplicados:**
- ✅ Imports de permisos
- ✅ Hook `usePermissions`
- ✅ Botón "Nueva Vacante" envuelto en `<CanCreate>`
- ⏳ Pendiente: Dropdown menu items

**Cambios necesarios:**
```typescript
// Buscar el DropdownMenu en las tarjetas de vacantes y agregar:
{canEdit('vacancy') && (
  <DropdownMenuItem onClick={() => handleEdit(vacancy)}>
    <Edit className="w-4 h-4 mr-2" />
    Editar
  </DropdownMenuItem>
)}
{canDelete('vacancy') && (
  <DropdownMenuItem onClick={() => handleDeleteVacancy(vacancy.id_vacante)}>
    <Trash2 className="w-4 h-4 mr-2" />
    Eliminar
  </DropdownMenuItem>
)}
```

---

### **3. ApplicationsAndInterviews.tsx**
**Resource types:** `'application'` y `'interview'`

**Cambios necesarios:**

```typescript
// 1. Imports
import { usePermissions } from "@/hooks/usePermissions";
import { CanCreate, CanEdit, CanDelete } from "@/components/shared/PermissionGate";

// 2. Hook
const { canCreate, canEdit, canDelete } = usePermissions();

// 3. Botones de creación
<CanCreate resource="application">
  <Button>Nueva Postulación</Button>
</CanCreate>

<CanCreate resource="interview">
  <Button>Agendar Entrevista</Button>
</CanCreate>

// 4. Dropdown menus
{canEdit('application') && <DropdownMenuItem>Editar</DropdownMenuItem>}
{canDelete('application') && <DropdownMenuItem>Eliminar</DropdownMenuItem>}
```

---

### **4. Clients.tsx**
**Resource type:** `'client'`

**Cambios necesarios:**

```typescript
// 1. Imports
import { usePermissions } from "@/hooks/usePermissions";
import { CanCreate, CanEdit, CanDelete } from "@/components/shared/PermissionGate";

// 2. Hook
const { canCreate, canEdit, canDelete } = usePermissions();

// 3. Botón crear cliente
<CanCreate resource="client">
  <Button onClick={() => setIsCreateModalOpen(true)}>
    <Plus className="w-4 h-4 mr-2" />
    Nuevo Cliente
  </Button>
</CanCreate>

// 4. Acciones en tarjetas
{canEdit('client') && <Button>Editar</Button>}
{canDelete('client') && <Button>Eliminar</Button>}
```

---

### **5. Hired.tsx**
**Resource type:** `'hired'`

**Cambios necesarios:**

```typescript
// 1. Imports
import { usePermissions } from "@/hooks/usePermissions";
import { CanCreate, CanEdit, CanDelete } from "@/components/shared/PermissionGate";

// 2. Hook
const { canCreate, canEdit, canDelete } = usePermissions();

// 3. Botón registrar contratación
<CanCreate resource="hired">
  <Button onClick={() => setIsCreateModalOpen(true)}>
    <Plus className="w-4 h-4 mr-2" />
    Registrar Contratación
  </Button>
</CanCreate>

// 4. Botón registrar pago
{canEdit('hired') && (
  <Button onClick={() => handlePayment(hired.id)}>
    Registrar Pago
  </Button>
)}

// 5. Botón anular contratación
{canDelete('hired') && (
  <Button variant="destructive" onClick={() => handleAnnul(hired.id)}>
    Anular Contratación
  </Button>
)}
```

---

### **6. Dashboard.tsx**
**Resource type:** Ninguno (solo visualización)

**Cambios necesarios:**

```typescript
// 1. Import
import { useAuth } from "@/contexts/AuthContext";

// 2. Mostrar información de rol
const { user, isAdmin, isSupervisor } = useAuth();

// 3. Agregar badge de rol
<Badge variant={isAdmin() ? "default" : isSupervisor() ? "secondary" : "outline"}>
  {user?.role || 'Usuario'}
</Badge>

// 4. Mostrar información contextual
{isSupervisor() && (
  <Alert>
    <AlertDescription>
      Estás viendo métricas de tu equipo + recursos propios
    </AlertDescription>
  </Alert>
)}
```

---

### **7. Analytics.tsx**
**Resource type:** Ninguno (solo visualización)

**Cambios necesarios:**

```typescript
// Similar a Dashboard
import { useAuth } from "@/contexts/AuthContext";

const { user } = useAuth();

// Agregar mensaje contextual
{user?.role === 'Reclutador' && (
  <Alert>
    <AlertDescription>
      Estos reportes muestran solo tus recursos
    </AlertDescription>
  </Alert>
)}
```

---

### **8. Calendar.tsx**
**Resource type:** `'interview'` (parcial)

**Cambios necesarios:**

```typescript
// 1. Imports
import { usePermissions } from "@/hooks/usePermissions";
import { CanCreate } from "@/components/shared/PermissionGate";

// 2. Hook
const { canCreate } = usePermissions();

// 3. Botón crear recordatorio
<CanCreate resource="interview">
  <Button onClick={() => setIsCreateReminderOpen(true)}>
    Nuevo Recordatorio
  </Button>
</CanCreate>
```

---

### **9. UsersManagement.tsx**
**Resource type:** Ninguno (gestión de usuarios)

**Cambios necesarios:**

```typescript
// 1. Import
import { AdminOnly } from "@/components/shared/RoleGuard";

// 2. Envolver toda la vista
export default function UsersManagement() {
  return (
    <AdminOnly fallback={<NoAccessAlert />}>
      {/* Contenido actual */}
    </AdminOnly>
  );
}
```

---

### **10. Settings.tsx**
**Resource type:** Ninguno

**Cambios necesarios:**

```typescript
// Mostrar opciones según rol
import { useAuth } from "@/contexts/AuthContext";

const { isAdmin, isSupervisor } = useAuth();

// Opciones solo para admins
{isAdmin() && (
  <Card>
    <CardHeader>
      <CardTitle>Configuración del Tenant</CardTitle>
    </CardHeader>
    <CardContent>
      {/* Opciones de configuración */}
    </CardContent>
  </Card>
)}
```

---

## 🎨 COMPONENTES HELPER YA CREADOS

### **1. PermissionGate**

```typescript
import { PermissionGate } from "@/components/shared/PermissionGate";

<PermissionGate resource="vacancy" action="create">
  <Button>Crear Vacante</Button>
</PermissionGate>

<PermissionGate 
  resource="vacancy" 
  action="write" 
  fallback={<p>Sin acceso</p>}
  showMessage={true}
>
  <EditForm />
</PermissionGate>
```

---

### **2. Componentes simplificados**

```typescript
import { CanCreate, CanEdit, CanDelete } from "@/components/shared/PermissionGate";

<CanCreate resource="client">
  <Button>Nuevo Cliente</Button>
</CanCreate>

<CanEdit resource="vacancy">
  <Button>Editar Vacante</Button>
</CanEdit>

<CanDelete resource="hired">
  <Button variant="destructive">Eliminar</Button>
</CanDelete>
```

---

### **3. RoleGuard**

```typescript
import { RoleGuard, AdminOnly, ManagersOnly } from "@/components/shared/RoleGuard";

// Solo para Admins
<AdminOnly>
  <ConfigurationPanel />
</AdminOnly>

// Para Admins y Supervisores
<ManagersOnly>
  <TeamManagementLink />
</ManagersOnly>

// Roles personalizados
<RoleGuard allowedRoles={['Administrador', 'Supervisor']}>
  <AdvancedFeatures />
</RoleGuard>
```

---

## 📊 MAPEO DE RECURSOS

| Vista | Resource Type | Acciones |
|-------|---------------|----------|
| **Candidatos** | `'candidate'` | create, read, write, full |
| **Vacantes** | `'vacancy'` | create, read, write, full |
| **Postulaciones** | `'application'` | create, read, write, full |
| **Entrevistas** | `'interview'` | create, read, write, full |
| **Clientes** | `'client'` | create, read, write, full |
| **Contratados** | `'hired'` | create, read, write, full |
| **Equipos** | `'team'` | Solo Admin/Supervisor |

---

## 🔄 CHECKLIST POR VISTA

### **✅ CandidatesResponsive.tsx**
- [x] Imports agregados
- [x] Hook usePermissions
- [x] Botón "Nuevo Candidato" con `<CanCreate>`
- [x] Botón "Cargar CVs" con `<CanCreate>`
- [x] Floating actions filtrados
- [x] Dropdown menu items condicionados

---

### **⚠️ VacanciesResponsive.tsx**
- [x] Imports agregados
- [x] Hook usePermissions
- [x] Botón "Nueva Vacante" con `<CanCreate>`
- [ ] Dropdown menu items condicionados

**Código pendiente (línea ~300-350):**
```typescript
// Buscar DropdownMenuContent y agregar:
{canEdit('vacancy') && (
  <DropdownMenuItem onClick={() => handleEdit(vacancy)}>
    <Edit className="w-4 h-4 mr-2" />
    Editar
  </DropdownMenuItem>
)}
{canDelete('vacancy') && (
  <DropdownMenuItem onClick={() => handleDeleteVacancy(vacancy.id_vacante)}>
    <Trash2 className="w-4 h-4 mr-2" />
    Eliminar
  </DropdownMenuItem>
)}
```

---

### **⏳ ApplicationsAndInterviews.tsx**
- [ ] Imports agregados
- [ ] Hook usePermissions
- [ ] Botones de creación envueltos
- [ ] Dropdown menus condicionados

**Código a agregar:**
```typescript
// Imports
import { usePermissions } from "@/hooks/usePermissions";
import { CanCreate, CanEdit, CanDelete } from "@/components/shared/PermissionGate";

// Hook
const { canCreate, canEdit, canDelete } = usePermissions();

// Botones
<CanCreate resource="application">
  <Button>Nueva Postulación</Button>
</CanCreate>

<CanCreate resource="interview">
  <Button>Agendar Entrevista</Button>
</CanCreate>

// Dropdowns
{canEdit('application') && <DropdownMenuItem>Editar</DropdownMenuItem>}
{canDelete('application') && <DropdownMenuItem>Eliminar</DropdownMenuItem>}
```

---

### **⏳ Clients.tsx**
- [ ] Imports agregados
- [ ] Hook usePermissions
- [ ] Botón "Nuevo Cliente" envuelto
- [ ] Dropdown menus condicionados

**Código a agregar:**
```typescript
// Imports
import { usePermissions } from "@/hooks/usePermissions";
import { CanCreate, CanEdit, CanDelete } from "@/components/shared/PermissionGate";

// Hook
const { canCreate, canEdit, canDelete } = usePermissions();

// Botón crear
<CanCreate resource="client">
  <Button onClick={() => setIsCreateModalOpen(true)}>
    <Plus className="w-4 h-4 mr-2" />
    Nuevo Cliente
  </Button>
</CanCreate>

// Dropdowns
{canEdit('client') && <DropdownMenuItem>Editar</DropdownMenuItem>}
{canDelete('client') && <DropdownMenuItem>Eliminar</DropdownMenuItem>}
```

---

### **⏳ Hired.tsx**
- [ ] Imports agregados
- [ ] Hook usePermissions
- [ ] Botón "Registrar Contratación" envuelto
- [ ] Botones de "Registrar Pago" condicionados
- [ ] Botón "Anular" condicionado

**Código a agregar:**
```typescript
// Imports
import { usePermissions } from "@/hooks/usePermissions";
import { CanCreate, CanEdit, CanDelete } from "@/components/shared/PermissionGate";

// Hook
const { canCreate, canEdit, canDelete } = usePermissions();

// Botón registrar contratación
<CanCreate resource="hired">
  <Button onClick={() => setIsCreateModalOpen(true)}>
    <Plus className="w-4 h-4 mr-2" />
    Registrar Contratación
  </Button>
</CanCreate>

// Botón registrar pago
{canEdit('hired') && (
  <Button onClick={() => setShowPaymentModal(true)}>
    Registrar Pago
  </Button>
)}

// Botón anular
{canDelete('hired') && (
  <Button variant="destructive" onClick={() => handleAnnul(hired.id)}>
    Anular Contratación
  </Button>
)}
```

---

### **⏳ Dashboard.tsx**
- [ ] Mostrar rol del usuario
- [ ] Mensaje contextual según rol

**Código a agregar:**
```typescript
// Import
import { useAuth } from "@/contexts/AuthContext";

// Hook
const { user, isAdmin, isSupervisor } = useAuth();

// Badge de rol (agregar en header)
<div className="flex items-center gap-2">
  <h1>Dashboard</h1>
  <Badge variant={isAdmin() ? "default" : isSupervisor() ? "secondary" : "outline"}>
    {user?.role || 'Usuario'}
  </Badge>
</div>

// Mensaje contextual
{!isAdmin() && (
  <Alert className="mb-4">
    <AlertDescription>
      {isSupervisor() 
        ? "Estás viendo métricas de tu equipo + recursos propios" 
        : "Estás viendo solo tus métricas y recursos"}
    </AlertDescription>
  </Alert>
)}
```

---

### **⏳ Analytics.tsx**
- [ ] Mensaje contextual según rol

**Código a agregar:**
```typescript
// Similar a Dashboard
import { useAuth } from "@/contexts/AuthContext";

const { user, isAdmin } = useAuth();

<Alert className="mb-4">
  <AlertDescription>
    {isAdmin() 
      ? "Reportes de todo el tenant" 
      : user?.role === 'Supervisor' 
        ? "Reportes de tu equipo + recursos propios"
        : "Reportes de tus recursos"}
  </AlertDescription>
</Alert>
```

---

### **⏳ Calendar.tsx**
- [ ] Botón crear recordatorio condicionado

**Código a agregar:**
```typescript
import { usePermissions } from "@/hooks/usePermissions";

const { canCreate } = usePermissions();

<CanCreate resource="interview">
  <Button onClick={() => setIsCreateReminderOpen(true)}>
    Nuevo Recordatorio
  </Button>
</CanCreate>
```

---

### **⏳ UsersManagement.tsx**
- [ ] Envolver con AdminOnly

**Código a agregar:**
```typescript
import { AdminOnly } from "@/components/shared/RoleGuard";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Shield } from "lucide-react";

export default function UsersManagement() {
  return (
    <AdminOnly 
      fallback={
        <Alert variant="destructive" className="m-8">
          <Shield className="h-4 w-4" />
          <AlertDescription>
            Solo los administradores pueden gestionar usuarios
          </AlertDescription>
        </Alert>
      }
    >
      {/* Contenido actual de UsersManagement */}
    </AdminOnly>
  );
}
```

---

### **⏳ Settings.tsx**
- [ ] Mostrar opciones según rol

**Código a agregar:**
```typescript
import { useAuth } from "@/contexts/AuthContext";
import { AdminOnly, ManagersOnly } from "@/components/shared/RoleGuard";

const { isAdmin, isSupervisor } = useAuth();

// Opciones avanzadas solo para admins
<AdminOnly>
  <Card>
    <CardHeader>
      <CardTitle>Configuración Avanzada</CardTitle>
    </CardHeader>
    <CardContent>
      {/* Configuración del tenant, WhatsApp, etc */}
    </CardContent>
  </Card>
</AdminOnly>

// Opciones de equipo para supervisores
<ManagersOnly>
  <Card>
    <CardHeader>
      <CardTitle>Gestión de Equipo</CardTitle>
    </CardHeader>
    <CardContent>
      <Button onClick={() => navigate('/teams')}>
        Ir a Gestión de Equipos
      </Button>
    </CardContent>
  </Card>
</ManagersOnly>
```

---

## 🚀 ORDEN DE IMPLEMENTACIÓN RECOMENDADO

### **Prioridad ALTA (críticas para funcionalidad):**
1. ✅ CandidatesResponsive.tsx (COMPLETADO)
2. ⚠️ VacanciesResponsive.tsx (falta dropdown)
3. ⏳ Clients.tsx
4. ⏳ Hired.tsx
5. ⏳ ApplicationsAndInterviews.tsx

### **Prioridad MEDIA (importantes para UX):**
6. ⏳ Dashboard.tsx
7. ⏳ Analytics.tsx
8. ⏳ UsersManagement.tsx

### **Prioridad BAJA (secundarias):**
9. ⏳ Settings.tsx
10. ⏳ Calendar.tsx
11. ⏳ Email.tsx

---

## 🎯 RESUMEN DE ESTADO

```
✅ AuthContext ampliado (F1)
✅ Hooks creados (F2)
✅ Componentes de control (F3)
✅ Página de equipos (F4)
✅ Candidatos (F6)
⚠️ Vacantes (F6) - 80% completado
⏳ Clientes (F6)
⏳ Contratados (F6)
⏳ Postulaciones/Entrevistas (F6)
⏳ Dashboard (F5)
⏳ Analytics (F5)
⏳ Settings (F7)
⏳ Usuarios (F7)
```

---

**Tiempo estimado para completar:** 4-6 horas adicionales

**Siguiente paso:** Aplicar patrones a las vistas restantes 🚀

