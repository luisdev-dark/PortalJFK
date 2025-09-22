-- =====================================================
-- LIMPIEZA DE BASE DE DATOS - JFK AULA DIGITAL
-- Ejecutar ANTES de recrear el esquema si hay tablas existentes
-- =====================================================

-- Eliminar tablas en orden inverso de dependencias
DROP TABLE IF EXISTS notas CASCADE;
DROP TABLE IF EXISTS evaluaciones CASCADE;
DROP TABLE IF EXISTS tablon_mensajes CASCADE;
DROP TABLE IF EXISTS comunicados CASCADE;
DROP TABLE IF EXISTS materiales CASCADE;
DROP TABLE IF EXISTS semanas CASCADE;
DROP TABLE IF EXISTS matriculas CASCADE;
DROP TABLE IF EXISTS parentescos CASCADE;
DROP TABLE IF EXISTS cursos CASCADE;
DROP TABLE IF EXISTS usuarios CASCADE;
DROP TABLE IF EXISTS materias CASCADE;
DROP TABLE IF EXISTS secciones CASCADE;
DROP TABLE IF EXISTS grados CASCADE;
DROP TABLE IF EXISTS periodos CASCADE;

-- Eliminar vistas si existen
DROP VIEW IF EXISTS vista_notas_publicadas_por_alumno_curso CASCADE;
DROP VIEW IF EXISTS vista_comunicados_recientes_por_curso CASCADE;
DROP VIEW IF EXISTS vista_materiales_recientes_por_curso CASCADE;

-- =====================================================
-- INSTRUCCIONES
-- =====================================================

-- 1. Copia y pega este script en el SQL Editor de Supabase
-- 2. Ejecuta todo
-- 3. Luego ejecuta supabase-schema.sql
-- 4. Finalmente ejecuta sample-data.sql