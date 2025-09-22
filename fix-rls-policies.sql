-- =====================================================
-- FIX PARA POLÍTICAS RLS - JFK AULA DIGITAL
-- Este script agrega las políticas RLS necesarias para que los alumnos puedan ver los grados, secciones, materias y periodos
-- =====================================================

-- =====================================================
-- 1. POLÍTICAS PARA GRADOS
-- =====================================================

-- Política para permitir a todos los usuarios autenticados ver los grados
CREATE POLICY "Authenticated users can view grados" ON grados
    FOR SELECT USING (auth.role() = 'authenticated');

-- =====================================================
-- 2. POLÍTICAS PARA SECCIONES
-- =====================================================

-- Política para permitir a todos los usuarios autenticados ver las secciones
CREATE POLICY "Authenticated users can view secciones" ON secciones
    FOR SELECT USING (auth.role() = 'authenticated');

-- =====================================================
-- 3. POLÍTICAS PARA MATERIAS
-- =====================================================

-- Política para permitir a todos los usuarios autenticados ver las materias
CREATE POLICY "Authenticated users can view materias" ON materias
    FOR SELECT USING (auth.role() = 'authenticated');

-- =====================================================
-- 4. POLÍTICAS PARA PERIODOS
-- =====================================================

-- Política para permitir a todos los usuarios autenticados ver los periodos
CREATE POLICY "Authenticated users can view periodos" ON periodos
    FOR SELECT USING (auth.role() = 'authenticated');

-- =====================================================
-- 5. POLÍTICAS ESPECÍFICAS PARA DOCENTES
-- =====================================================

-- ⚠️ IMPORTANTE: Las políticas para usuarios están temporalmente deshabilitadas
-- porque interfieren con la política "Allow all operations during setup"
-- Una vez completada la configuración inicial, se pueden agregar políticas específicas

-- Política adicional para docentes ver secciones con grados (para JOINs complejos)
CREATE POLICY "Teachers can view secciones with grados" ON secciones
    FOR SELECT USING (
        EXISTS (SELECT 1 FROM usuarios WHERE id = auth.uid() AND rol IN ('docente', 'admin'))
    );

-- Política adicional para docentes ver grados (para JOINs complejos)
CREATE POLICY "Teachers can view grados for joins" ON grados
    FOR SELECT USING (
        EXISTS (SELECT 1 FROM usuarios WHERE id = auth.uid() AND rol IN ('docente', 'admin'))
    );

-- =====================================================
-- 6. POLÍTICAS PARA ONBOARDING DE ALUMNOS
-- =====================================================

-- Política temporal para permitir a alumnos ver cursos durante onboarding
-- (necesario para que puedan seleccionar cursos para matricularse)
CREATE POLICY "Students can view courses during onboarding" ON cursos
    FOR SELECT USING (
        EXISTS (SELECT 1 FROM usuarios WHERE id = auth.uid() AND rol = 'alumno')
    );

-- Política para permitir a alumnos matricularse en cursos
CREATE POLICY "Students can enroll in courses" ON matriculas
    FOR INSERT WITH CHECK (
        alumno_id = auth.uid() AND
        EXISTS (SELECT 1 FROM usuarios WHERE id = auth.uid() AND rol = 'alumno')
    );

-- ⚠️ REMOVIDO: Política que causaba problemas de autenticación
-- Durante configuración inicial usar solo "Allow all operations during setup"

-- =====================================================
-- INSTRUCCIONES DE USO
-- =====================================================

/*
INSTRUCCIONES PARA APLICAR EL FIX:

1. ✅ Ejecuta este script en el SQL Editor de Supabase DESPUÉS de haber ejecutado supabase-schema.sql
2. ✅ Si ya tienes datos en la base de datos, no necesitas recrear todo
3. ✅ Solo ejecuta estas políticas RLS adicionales

4. ✅ Verifica que ahora los alumnos puedan ver los grados en el panel de selección
5. ✅ Verifica que los docentes puedan ver las secciones y alumnos disponibles para crear cursos

¿QUÉ HACEN ESTAS POLÍTICAS?

PARA ALUMNOS:
- Permiten que los alumnos puedan ver:
  - Los grados disponibles (Secundaria 1°, 2°, 3°, 4°, 5°)
  - Las secciones disponibles (A, B, C, etc.)
  - Las materias disponibles (Matemáticas, Historia, etc.)
  - Los periodos disponibles (2025 — Semestre 1, etc.)
  - Los cursos disponibles en su sección
- Permiten que los alumnos se matriculen en cursos seleccionados

PARA DOCENTES:
- Permiten que los docentes puedan ver:
  - Secciones con grados relacionados (para crear cursos)
  - Cursos existentes con todas sus relaciones (para elegir cursos)
  - ⚠️ Los perfiles de alumnos están permitidos por la política temporal "Allow all operations during setup"

POLÍTICAS TEMPORALES DURANTE ONBOARDING:
- Los alumnos pueden ver cursos durante el proceso de selección (necesario para matricularse)
- Los alumnos pueden ver información de docentes en los cursos
- La política específica para docentes ver alumnos fue removida porque interfería con la configuración
- Durante la configuración inicial, todos los usuarios pueden ver todos los perfiles

Esto es necesario porque durante el proceso de onboarding, tanto alumnos como docentes necesitan acceder a información relacionada.

SIN ESTAS POLÍTICAS:
- Los alumnos no pueden ver ningún grado en el dropdown
- Los alumnos no ven el nombre del docente en los cursos disponibles
- Los docentes no pueden ver secciones con grados en JOINs complejos
- El panel de selección aparece vacío para ambos roles
- No pueden completar el proceso de onboarding

CON ESTAS POLÍTICAS:
- Los alumnos ven grados, secciones y cursos disponibles
- Los docentes ven secciones y grados para crear cursos
- Ambos roles pueden completar el proceso de onboarding correctamente
- Los perfiles de usuario están disponibles para todos durante la configuración
- Los nombres de docentes se pueden agregar después de completar la configuración inicial
*/