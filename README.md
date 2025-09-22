# Portal Escolar John F. Kennedy

Sistema de gestión educativa digital para el colegio John F. Kennedy (Chinchalda - Perú), desarrollado con tecnologías modernas y un enfoque centrado en la experiencia del usuario docente y estudiantil.

## 🎯 Estado del Proyecto

### ✅ Iteración A - Experiencia de Usuario Mejorada (COMPLETADA)
- **Barra superior completa** con buscador global, notificaciones y menú de usuario
- **Perfil de usuario** con edición, cambio de contraseña y preferencias
- **Soporte técnico** con formulario de contacto y FAQ

### ✅ Iteración B - Gestión Docente Ampliada (COMPLETADA)
- **Gestión de cursos** con semanas ordenables por drag-and-drop
- **Materiales educativos** con subida de archivos y enlaces externos
- **Sistema de comunicados** con fijado y adjuntos
- **Gestión completa de notas** con evaluaciones, carga y publicación
- **Bandeja de notas avanzada** con edición inline y filtros
- **Detección automática de roles** por dominio de email

### ✅ Iteración C - Notas y Reportes (COMPLETADA)
- **Vista de evaluaciones publicadas** para alumnos/padres con puntajes obtenidos y máximos
- **Boleta simple descargable en PDF** por curso con membrete institucional
- **Historial de publicación** con fecha/hora y autor de última publicación
- **Indicadores de actualización** ("Actualizado el ... por ...")
- **Sistema de promedios** simples o ponderados según institución
- **Comentarios del docente** por evaluación

### ✅ Iteración D - Recuperación y Tablón (COMPLETADA)
- **Recuperación de contraseña** con validación de correos institucionales
- **Flujo completo de recuperación** con confirmación de envío y pantalla de éxito
- **Mensajería clara** para contacto de soporte si no llega el correo
- **Tablón del curso** con lista cronológica de mensajes cortos
- **Campo de escritura** con límite de 500 caracteres y contador
- **Sin respuestas anidadas** - solo mensajes lineales
- **Eliminación de mensajes** por docentes para contenido inapropiado
- **Marcado como eliminado** en lugar de borrado permanente

### ✅ Iteración E - Apariencia y Temas (COMPLETADA)
- **Tema oscuro opcional** con inversión segura de colores (contraste AA mantenido)
- **Colores institucionales preservados** en modo oscuro (azul y rojo JFK)
- **Ajustes de apariencia** en perfil de usuario con 4 opciones
- **Tamaño de fuente** normal/grande con clases CSS dinámicas
- **Densidad cómoda/compacta** afectando alturas de filas en tablas/listas
- **Botón de alternancia** de tema en barra superior
- **Persistencia de configuración** en localStorage
- **Vista previa en tiempo real** de cambios de apariencia

### ✅ Iteración F - Administración Institucional (COMPLETADA)
- **Panel de administración** `/admin/usuarios` - listar/buscar, activar/desactivar, asignar roles
- **Gestión de cursos** `/admin/cursos` - crear/editar/eliminar, asignar docente, definir periodo/grado/sección
- **Matrículas** `/admin/matriculas` - inscribir alumnos, vincular Padre ↔ Hijo
- **Reportes** `/admin/reportes` - exportar Notas por curso y Boleta por alumno en CSV/PDF
- **Base de datos Supabase** completamente integrada
- **Sistema de onboarding** para primera configuración de usuarios
- **Autenticación real** con Supabase Auth
- **Row Level Security** implementado en todas las tablas
- **API REST completa** para todas las operaciones CRUD
- **Creación de usuarios** integrada con Supabase Auth (Dashboard → App)

## 🚀 Tecnologías Utilizadas

- **Frontend**: React 18 + TypeScript
- **Backend**: Supabase (PostgreSQL + Auth + Storage)
- **Build Tool**: Vite
- **UI Framework**: shadcn/ui + Tailwind CSS
- **Estado**: React Context API + React Query
- **Drag & Drop**: @dnd-kit
- **Routing**: React Router DOM
- **Icons**: Lucide React
- **Database**: PostgreSQL con Row Level Security

## 🎨 Diseño Institucional

- **Colores**: Azul institucional (#1F4AA8) y Rojo (#B91C1C)
- **Tipografías**: Poppins (titulares) + Inter (interfaz)
- **Accesibilidad**: Cumple estándares AA WCAG
- **Estilo**: Diseño escolar simple y claro

## 📁 Estructura del Proyecto

```
src/
├── components/
│   ├── layout/           # Componentes de layout
│   │   ├── AppLayout.tsx
│   │   ├── AppSidebar.tsx
│   │   ├── SearchBar.tsx
│   │   ├── NotificationDropdown.tsx
│   │   └── UserMenu.tsx
│   └── ui/              # Componentes base shadcn/ui
├── contexts/
│   └── AuthContext.tsx  # Gestión de autenticación y roles
├── pages/
│   ├── app/             # Páginas principales
│   │   ├── Inicio.tsx
│   │   ├── Cursos.tsx
│   │   ├── CursoDetalle.tsx
│   │   ├── CursoGestion.tsx
│   │   └── Perfil.tsx
│   ├── Ingresar.tsx     # Login con detección automática
│   ├── Soporte.tsx      # Centro de soporte
│   └── NotFound.tsx
└── hooks/               # Custom hooks
```

## 🔐 Sistema de Autenticación

### Detección Automática de Roles
- **Estudiantes**: `@jfk.edu.pe` → Panel de estudiante
- **Docentes**: `@jfk.pe` → Panel docente
- **Redirección automática** según rol después del login

### Funcionalidades por Rol

#### 👨‍🎓 Estudiantes
- Acceso a cursos matriculados
- Visualización de calificaciones publicadas
- Acceso a materiales y comunicados
- Perfil personal editable

#### 👨‍🏫 Docentes
- Gestión completa de cursos asignados
- Creación y gestión de materiales
- Sistema de evaluaciones y calificaciones
- Comunicación con estudiantes
- Panel administrativo de cursos

## 📚 Funcionalidades Implementadas

### Gestión de Cursos
- **Semanas ordenables** por drag-and-drop
- **Materiales múltiples**: PDF, imágenes, videos, enlaces
- **Marcado "reciente"** para materiales nuevos
- **Comunicados fijados** en el resumen del curso

### Sistema de Notas
- **Evaluaciones estructuradas** con fechas y criterios
- **Carga masiva** de notas por CSV
- **Edición inline** en tabla avanzada
- **Estados controlados**: borrador/publicado
- **Confirmación de publicación** con modal

### Sistema de Reportes Académicos
- **Vista de evaluaciones publicadas** con puntajes obtenidos/máximos
- **Boleta de calificaciones PDF** con membrete institucional
- **Historial de publicación** con fecha/hora y autor
- **Indicadores de actualización** automáticos
- **Sistema de promedios** configurables (simple/ponderado)
- **Comentarios del docente** por evaluación
- **Resumen académico** con estadísticas del estudiante

### Sistema de Comunicación y Recuperación
- **Recuperación de contraseña** con validación institucional
- **Flujo completo** de recuperación con confirmación visual
- **Mensajes informativos** para contacto de soporte
- **Tablón del curso** con mensajes cronológicos
- **Campo de escritura** limitado a 500 caracteres
- **Sin hilos de conversación** - solo mensajes lineales
- **Moderación docente** con eliminación de mensajes inapropiados
- **Marcado como eliminado** para trazabilidad

### Sistema de Apariencia y Accesibilidad
- **Tema oscuro/claro** con alternancia rápida en barra superior
- **Colores institucionales** preservados en ambos temas
- **Contraste AA mantenido** en modo oscuro
- **Tamaño de fuente** normal (14px) / grande (16px)
- **Densidad de interfaz** cómoda (más espacio) / compacta (menos espacio)
- **Configuración persistente** guardada en localStorage
- **Vista previa en tiempo real** de cambios
- **Context API** para gestión global de apariencia

### Sistema de Administración Institucional
- **Panel de usuarios** con gestión de roles y estados
- **Gestión de cursos** con asignación docente y configuración académica
- **Sistema de matrículas** con vinculación familiar Padre-Hijo
- **Reportes exportables** en CSV y PDF
- **Onboarding inteligente** para configuración inicial de usuarios
- **Autenticación segura** con validación de dominios institucionales
- **Base de datos relacional** con PostgreSQL y Row Level Security
- **API REST completa** para todas las operaciones administrativas

### Interfaz de Usuario
- **Barra de búsqueda global** con filtros
- **Sistema de notificaciones** con categorías
- **Menú de usuario** con avatar personalizado
- **Sidebar adaptativo** según rol

## 🛠️ Instalación y Desarrollo

### Prerrequisitos
- Node.js 18+
- npm o bun
- Cuenta en [Supabase](https://supabase.com)

### 1. Configuración de Supabase

#### Crear Proyecto
1. Ve a [supabase.com](https://supabase.com) y crea una cuenta
2. Crea un nuevo proyecto
3. Anota la **URL del proyecto** y la **API Key (anon key)**

#### Configurar Base de Datos
1. Ve al **SQL Editor** en tu proyecto Supabase
2. **Si es la primera vez**: Copia y pega todo el contenido de `supabase-schema.sql`
3. **Si ya ejecutaste antes** (error "relation already exists"):
   - Primero ejecuta `cleanup.sql` para eliminar tablas existentes
   - Luego ejecuta `supabase-schema.sql`
4. Ejecuta el script completo
5. Verifica que se crearon todas las tablas e índices

#### Crear Usuarios de Prueba
1. Ve a **Authentication > Users** en Supabase
2. Crea usuarios con estos emails:
   - `juan@jfk.pe` (docente)
   - `maria@jfk.edu.pe` (alumna)
   - `admin@admin.jfk.pe` (admin)
3. Anota los **UUIDs** de cada usuario
4. Ve al panel de administración `/admin/usuarios` en la app
5. Para cada usuario, pega el UUID en "ID de usuario (de Supabase Auth)" y completa los demás datos
6. Crea el perfil de usuario en la aplicación

#### Datos de Ejemplo
1. Ejecuta el contenido de `sample-data.sql` en el SQL Editor
2. **IMPORTANTE**: Si los alumnos no pueden ver los grados en el panel de selección, ejecuta `fix-rls-policies.sql` para agregar las políticas RLS necesarias
3. **NUEVO**: Ahora hay cursos en todas las secciones (4A, 4B, 5A) para testing completo
4. Reemplaza los `uuid-del-*` con los UUIDs reales de los usuarios creados

#### Fix para Políticas RLS (SOLUCIÓN SIMPLE)
Si hay errores 403, matriculación duplicada, o no se ven opciones:

**1. SOLUCIÓN RÁPIDA**: Ejecuta `fix-rls-simple.sql` en Supabase SQL Editor
   - Quita todas las políticas problemáticas
   - Permite todas las operaciones (temporal para configuración)
   - **Resultado**: Todo funciona sin errores RLS

**2. Si prefieres control detallado**: Usa `fix-rls-policies.sql`
   - Políticas específicas por rol
   - Más seguro para producción

**Problemas que soluciona:**
- ✅ Errores 403 Forbidden
- ✅ "duplicate key violates unique constraint"
- ✅ Alumnos no ven grados/secciones
- ✅ Docentes no ven secciones/alumnos
- ✅ Modal de onboarding que no se cierra
- ✅ Autenticación bloqueada

### 2. Configuración del Proyecto

#### Variables de Entorno
Crea un archivo `.env` en la raíz del proyecto:
```env
VITE_SUPABASE_URL=https://tu-proyecto.supabase.co
VITE_SUPABASE_ANON_KEY=tu-api-key-publica
```

#### Instalación y Ejecución
```bash
# Clonar repositorio
git clone <repository-url>
cd portal-jfk

# Instalar dependencias
npm install

# Iniciar servidor de desarrollo
npm run dev
```

### 3. Primer Uso

#### Login de Prueba
- **Docente**: `juan@jfk.pe`
- **Alumno**: `maria@jfk.edu.pe`
- **Admin**: `admin@admin.jfk.pe`

#### Onboarding Automático
- Los usuarios nuevos verán un modal de configuración en su primer login
- Los docentes pueden crear cursos o elegir existentes
- Los alumnos seleccionan grado → sección y se matriculan automáticamente en TODOS los cursos de esa sección

### Build de Producción
```bash
npm run build
npm run preview
```

## 🔧 Scripts Disponibles

- `npm run dev` - Servidor de desarrollo
- `npm run build` - Build de producción
- `npm run preview` - Vista previa del build
- `npm run lint` - Linting del código

## 📋 Próximas Iteraciones Planificadas

### Iteración G - Movilidad y Accesibilidad
- [ ] Aplicación móvil React Native
- [ ] Modo offline con sincronización
- [ ] Integración con Google Classroom
- [ ] Accesibilidad completa (WCAG 2.1 AAA)
- [ ] Soporte multiidioma
- [ ] PWA (Progressive Web App)
- [ ] Notificaciones push
- [ ] Videoconferencias integradas
- [ ] Sistema de asistencia y control de presencia
- [ ] Logs de auditoría y trazabilidad

### Iteración G - Movilidad y Accesibilidad
- [ ] Aplicación móvil React Native
- [ ] Modo offline con sincronización
- [ ] Integración con Google Classroom
- [ ] Accesibilidad completa (WCAG 2.1 AAA)
- [ ] Soporte multiidioma
- [ ] PWA (Progressive Web App)
- [ ] Notificaciones push
- [ ] Videoconferencias integradas

## 🔧 Historial de Cambios Recientes

### Fix: Error 400 en Creación de Usuarios (2025-09-22)
- **Problema**: Error 400 al crear usuarios en el panel de administración debido a restricción de clave foránea en `usuarios.id REFERENCES auth.users(id)`
- **Solución implementada**:
  - Restaurada la estructura estándar de Supabase con referencia a `auth.users(id)`
  - Agregado campo "ID de usuario (de Supabase Auth)" al formulario de creación
  - Proceso actualizado: Admin crea usuario en Supabase Dashboard → copia ID → pega en formulario → crea perfil
- **Archivos modificados**:
  - `supabase-schema.sql`: Restaurada referencia foránea
  - `src/contexts/AuthContext.tsx`: Búsqueda por ID en lugar de email
  - `src/pages/admin/AdminUsuarios.tsx`: Agregado campo ID y validación
- **Resultado**: Creación de usuarios funciona correctamente siguiendo documentación oficial de Supabase

## 🤝 Contribución

1. Fork el proyecto
2. Crea una rama para tu feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

## 📄 Licencia

Este proyecto está bajo la Licencia MIT - ver el archivo [LICENSE](LICENSE) para más detalles.

## 📞 Contacto

**Institución**: Colegio John F. Kennedy
**Ubicación**: Chinchalda, Perú
**Correo**: soporte@jfk.edu.pe

---

*Desarrollado con ❤️ para la comunidad educativa del Colegio John F. Kennedy*
