-- =====================================================
-- DATOS DE EJEMPLO PARA JFK AULA DIGITAL
-- Ejecutar DESPUÉS del esquema principal
-- =====================================================

-- =====================================================
-- 1. USUARIOS DE EJEMPLO
-- =====================================================

-- ⚠️ IMPORTANTE: ANTES DE EJECUTAR ESTE SCRIPT:
-- 1. Crear usuarios en Supabase Authentication con estos emails
-- 2. Esperar a que se activen las cuentas
-- 3. Luego ejecutar este script

-- Insertar perfiles de usuario (los IDs deben existir en auth.users)
-- Reemplaza estos UUIDs con los reales de tu instancia:

-- Usuario docente: juan@jfk.pe
INSERT INTO usuarios (id, rol, nombres, apellidos, correo_institucional, telefono) VALUES
((SELECT id FROM auth.users WHERE email = 'juan@jfk.pe'), 'docente', 'Juan', 'Pérez', 'juan@jfk.pe', '+51 999 888 777');

-- Usuario docente: maria@jfk.pe
INSERT INTO usuarios (id, rol, nombres, apellidos, correo_institucional) VALUES
((SELECT id FROM auth.users WHERE email = 'maria@jfk.pe'), 'docente', 'María', 'Rodríguez', 'maria@jfk.pe');

-- Usuario alumno: maria@jfk.edu.pe
INSERT INTO usuarios (id, rol, nombres, apellidos, correo_institucional) VALUES
((SELECT id FROM auth.users WHERE email = 'maria@jfk.edu.pe'), 'alumno', 'María', 'García', 'maria@jfk.edu.pe');

-- Usuario alumno: carlos@jfk.edu.pe
INSERT INTO usuarios (id, rol, nombres, apellidos, correo_institucional) VALUES
((SELECT id FROM auth.users WHERE email = 'carlos@jfk.edu.pe'), 'alumno', 'Carlos', 'López', 'carlos@jfk.edu.pe');

-- Usuario admin: admin@admin.jfk.pe
INSERT INTO usuarios (id, rol, nombres, apellidos, correo_institucional) VALUES
((SELECT id FROM auth.users WHERE email = 'admin@admin.jfk.pe'), 'admin', 'Admin', 'Sistema', 'admin@admin.jfk.pe');

-- =====================================================
-- 2. CURSOS DE EJEMPLO
-- =====================================================

-- Obtener IDs necesarios
-- Periodo activo
-- Sección 4to A
-- Materias

INSERT INTO cursos (periodo_id, seccion_id, materia_id, docente_id, titulo_visible) VALUES
((SELECT id FROM periodos WHERE activo = true LIMIT 1),
 (SELECT s.id FROM secciones s JOIN grados g ON s.grado_id = g.id WHERE g.grado = 4 AND s.nombre = 'A' LIMIT 1),
 (SELECT id FROM materias WHERE nombre = 'Matemáticas' LIMIT 1),
 (SELECT id FROM usuarios WHERE correo_institucional = 'juan@jfk.pe'),
 'Matemáticas Básicas');

INSERT INTO cursos (periodo_id, seccion_id, materia_id, docente_id, titulo_visible) VALUES
((SELECT id FROM periodos WHERE activo = true LIMIT 1),
 (SELECT s.id FROM secciones s JOIN grados g ON s.grado_id = g.id WHERE g.grado = 4 AND s.nombre = 'A' LIMIT 1),
 (SELECT id FROM materias WHERE nombre = 'Historia del Perú' LIMIT 1),
 (SELECT id FROM usuarios WHERE correo_institucional = 'maria@jfk.pe'),
 'Historia Nacional');

INSERT INTO cursos (periodo_id, seccion_id, materia_id, docente_id, titulo_visible) VALUES
((SELECT id FROM periodos WHERE activo = true LIMIT 1),
 (SELECT s.id FROM secciones s JOIN grados g ON s.grado_id = g.id WHERE g.grado = 4 AND s.nombre = 'A' LIMIT 1),
 (SELECT id FROM materias WHERE nombre = 'Química' LIMIT 1),
 (SELECT id FROM usuarios WHERE correo_institucional = 'juan@jfk.pe'),
 'Química General');

-- Cursos para 4to B
INSERT INTO cursos (periodo_id, seccion_id, materia_id, docente_id, titulo_visible) VALUES
((SELECT id FROM periodos WHERE activo = true LIMIT 1),
 (SELECT s.id FROM secciones s JOIN grados g ON s.grado_id = g.id WHERE g.grado = 4 AND s.nombre = 'B' LIMIT 1),
 (SELECT id FROM materias WHERE nombre = 'Matemáticas' LIMIT 1),
 (SELECT id FROM usuarios WHERE correo_institucional = 'maria@jfk.pe'),
 'Matemáticas Avanzadas');

INSERT INTO cursos (periodo_id, seccion_id, materia_id, docente_id, titulo_visible) VALUES
((SELECT id FROM periodos WHERE activo = true LIMIT 1),
 (SELECT s.id FROM secciones s JOIN grados g ON s.grado_id = g.id WHERE g.grado = 4 AND s.nombre = 'B' LIMIT 1),
 (SELECT id FROM materias WHERE nombre = 'Literatura' LIMIT 1),
 (SELECT id FROM usuarios WHERE correo_institucional = 'juan@jfk.pe'),
 'Literatura Universal');

-- Cursos para 5to A
INSERT INTO cursos (periodo_id, seccion_id, materia_id, docente_id, titulo_visible) VALUES
((SELECT id FROM periodos WHERE activo = true LIMIT 1),
 (SELECT s.id FROM secciones s JOIN grados g ON s.grado_id = g.id WHERE g.grado = 5 AND s.nombre = 'A' LIMIT 1),
 (SELECT id FROM materias WHERE nombre = 'Historia del Perú' LIMIT 1),
 (SELECT id FROM usuarios WHERE correo_institucional = 'maria@jfk.pe'),
 'Historia Contemporánea');

INSERT INTO cursos (periodo_id, seccion_id, materia_id, docente_id, titulo_visible) VALUES
((SELECT id FROM periodos WHERE activo = true LIMIT 1),
 (SELECT s.id FROM secciones s JOIN grados g ON s.grado_id = g.id WHERE g.grado = 5 AND s.nombre = 'A' LIMIT 1),
 (SELECT id FROM materias WHERE nombre = 'Química' LIMIT 1),
 (SELECT id FROM usuarios WHERE correo_institucional = 'juan@jfk.pe'),
 'Química Orgánica');

-- Cursos adicionales para María (Arte en diferentes grados)
INSERT INTO cursos (periodo_id, seccion_id, materia_id, docente_id, titulo_visible) VALUES
((SELECT id FROM periodos WHERE activo = true LIMIT 1),
 (SELECT s.id FROM secciones s JOIN grados g ON s.grado_id = g.id WHERE g.grado = 4 AND s.nombre = 'A' LIMIT 1),
 (SELECT id FROM materias WHERE nombre = 'Arte' LIMIT 1),
 (SELECT id FROM usuarios WHERE correo_institucional = 'maria@jfk.pe'),
 'Arte y Creatividad');

INSERT INTO cursos (periodo_id, seccion_id, materia_id, docente_id, titulo_visible) VALUES
((SELECT id FROM periodos WHERE activo = true LIMIT 1),
 (SELECT s.id FROM secciones s JOIN grados g ON s.grado_id = g.id WHERE g.grado = 5 AND s.nombre = 'A' LIMIT 1),
 (SELECT id FROM materias WHERE nombre = 'Arte' LIMIT 1),
 (SELECT id FROM usuarios WHERE correo_institucional = 'maria@jfk.pe'),
 'Arte Avanzado');

-- =====================================================
-- 3. MATRÍCULAS DE EJEMPLO
-- =====================================================

-- Matricular alumnos en cursos
INSERT INTO matriculas (curso_id, alumno_id, estado) VALUES
((SELECT id FROM cursos WHERE titulo_visible = 'Matemáticas Básicas' LIMIT 1), (SELECT id FROM usuarios WHERE correo_institucional = 'maria@jfk.edu.pe'), 'activo'),
((SELECT id FROM cursos WHERE titulo_visible = 'Historia Nacional' LIMIT 1), (SELECT id FROM usuarios WHERE correo_institucional = 'maria@jfk.edu.pe'), 'activo'),
((SELECT id FROM cursos WHERE titulo_visible = 'Química General' LIMIT 1), (SELECT id FROM usuarios WHERE correo_institucional = 'carlos@jfk.edu.pe'), 'activo'),
((SELECT id FROM cursos WHERE titulo_visible = 'Arte y Creatividad' LIMIT 1), (SELECT id FROM usuarios WHERE correo_institucional = 'maria@jfk.edu.pe'), 'activo'),
((SELECT id FROM cursos WHERE titulo_visible = 'Arte Avanzado' LIMIT 1), (SELECT id FROM usuarios WHERE correo_institucional = 'carlos@jfk.edu.pe'), 'activo');

-- =====================================================
-- 4. CONTENIDO DE EJEMPLO
-- =====================================================

-- Semanas para Matemáticas
INSERT INTO semanas (curso_id, indice, titulo, descripcion, publicado) VALUES
((SELECT id FROM cursos WHERE titulo_visible = 'Matemáticas Básicas' LIMIT 1), 1, 'Números y Operaciones', 'Introducción a los números naturales', true),
((SELECT id FROM cursos WHERE titulo_visible = 'Matemáticas Básicas' LIMIT 1), 2, 'Álgebra Básica', 'Ecuaciones lineales', false);

-- Materiales de ejemplo
INSERT INTO materiales (curso_id, semana_id, tipo, titulo, descripcion, url, reciente, creado_por) VALUES
((SELECT id FROM cursos WHERE titulo_visible = 'Matemáticas Básicas' LIMIT 1),
 (SELECT id FROM semanas WHERE titulo = 'Números y Operaciones' LIMIT 1),
 'pdf', 'Guía de Números', 'Material de apoyo para números', 'https://ejemplo.com/guia.pdf', true,
 (SELECT id FROM usuarios WHERE correo_institucional = 'juan@jfk.pe'));

-- Comunicados de ejemplo
INSERT INTO comunicados (titulo, cuerpo, audiencia, curso_id, fijado, creado_por) VALUES
('Bienvenidos al curso', 'Les damos la bienvenida a este nuevo periodo académico. ¡Éxito!', 'curso',
 (SELECT id FROM cursos WHERE titulo_visible = 'Matemáticas Básicas' LIMIT 1), true, (SELECT id FROM usuarios WHERE correo_institucional = 'juan@jfk.pe'));

-- =====================================================
-- 5. EVALUACIONES Y NOTAS DE EJEMPLO
-- =====================================================

-- Evaluaciones
INSERT INTO evaluaciones (curso_id, titulo, fecha, puntaje_maximo, comentario, publicada, publicada_por) VALUES
((SELECT id FROM cursos WHERE titulo_visible = 'Matemáticas Básicas' LIMIT 1),
 'Prueba Unidad 1', '2025-02-15', 20.00, 'Evaluación de números y operaciones', true, (SELECT id FROM usuarios WHERE correo_institucional = 'juan@jfk.pe'));

-- Notas
INSERT INTO notas (evaluacion_id, curso_id, alumno_id, puntaje_obtenido, comentario, version, creado_por) VALUES
((SELECT id FROM evaluaciones WHERE titulo = 'Prueba Unidad 1' LIMIT 1),
 (SELECT id FROM cursos WHERE titulo_visible = 'Matemáticas Básicas' LIMIT 1),
 (SELECT id FROM usuarios WHERE correo_institucional = 'maria@jfk.edu.pe'), 18.50, 'Excelente trabajo', 1, (SELECT id FROM usuarios WHERE correo_institucional = 'juan@jfk.pe'));

-- =====================================================
-- INSTRUCCIONES PARA USAR
-- =====================================================
