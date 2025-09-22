-- =====================================================
-- JFK AULA DIGITAL - ESQUEMA COMPLETO DE SUPABASE
-- Colegio JFK, Chinchalda
-- =====================================================

-- =====================================================
-- LIMPIEZA PREVIA (opcional - ejecutar solo si necesitas recrear todo)
-- =====================================================

-- Descomenta las siguientes líneas si necesitas eliminar todas las tablas y recrear desde cero:
-- DROP TABLE IF EXISTS notas CASCADE;
-- DROP TABLE IF EXISTS evaluaciones CASCADE;
-- DROP TABLE IF EXISTS tablon_mensajes CASCADE;
-- DROP TABLE IF EXISTS comunicados CASCADE;
-- DROP TABLE IF EXISTS materiales CASCADE;
-- DROP TABLE IF EXISTS semanas CASCADE;
-- DROP TABLE IF EXISTS matriculas CASCADE;
-- DROP TABLE IF EXISTS parentescos CASCADE;
-- DROP TABLE IF EXISTS cursos CASCADE;
-- DROP TABLE IF EXISTS usuarios CASCADE;
-- DROP TABLE IF EXISTS materias CASCADE;
-- DROP TABLE IF EXISTS secciones CASCADE;
-- DROP TABLE IF EXISTS grados CASCADE;
-- DROP TABLE IF EXISTS periodos CASCADE;

-- =====================================================
-- 1. TABLAS BASE (sin FK primero)
-- =====================================================

-- Tabla de periodos
CREATE TABLE periodos (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    nombre TEXT NOT NULL,
    fecha_inicio DATE NOT NULL,
    fecha_fin DATE NOT NULL,
    activo BOOLEAN DEFAULT true,
    org_id UUID, -- Para multi-tenant futuro
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);

-- Tabla de grados
CREATE TABLE grados (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    nivel TEXT NOT NULL, -- "Secundaria", "Primaria", etc.
    grado INTEGER NOT NULL, -- 1-5 para secundaria
    org_id UUID,
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);

-- Tabla de secciones
CREATE TABLE secciones (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    grado_id UUID NOT NULL REFERENCES grados(id) ON DELETE CASCADE,
    nombre TEXT NOT NULL, -- "A", "B", "C"
    org_id UUID,
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now(),
    UNIQUE(grado_id, nombre, org_id)
);

-- Tabla de materias
CREATE TABLE materias (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    nombre TEXT NOT NULL,
    descripcion TEXT,
    org_id UUID,
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);

-- =====================================================
-- 2. TABLA DE USUARIOS (perfil público)
-- =====================================================

CREATE TABLE usuarios (
    id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
    rol TEXT NOT NULL CHECK (rol IN ('alumno', 'docente', 'padre', 'admin')),
    nombres TEXT NOT NULL,
    apellidos TEXT NOT NULL,
    correo_institucional TEXT NOT NULL UNIQUE,
    telefono TEXT,
    foto_url TEXT,
    org_id UUID,
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);

-- =====================================================
-- 3. TABLAS PRINCIPALES
-- =====================================================

-- Tabla de cursos
CREATE TABLE cursos (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    periodo_id UUID NOT NULL REFERENCES periodos(id),
    seccion_id UUID NOT NULL REFERENCES secciones(id),
    materia_id UUID NOT NULL REFERENCES materias(id),
    docente_id UUID NOT NULL REFERENCES usuarios(id),
    titulo_visible TEXT,
    cover_url TEXT,
    org_id UUID,
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);

-- Tabla de matrículas
CREATE TABLE matriculas (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    curso_id UUID NOT NULL REFERENCES cursos(id) ON DELETE CASCADE,
    alumno_id UUID NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
    estado TEXT NOT NULL DEFAULT 'activo' CHECK (estado IN ('activo', 'retirado')),
    org_id UUID,
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now(),
    UNIQUE(curso_id, alumno_id)
);

-- Tabla de parentescos
CREATE TABLE parentescos (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    padre_id UUID NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
    hijo_id UUID NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
    relacion TEXT NOT NULL DEFAULT 'padre' CHECK (relacion IN ('padre', 'madre', 'apoderado')),
    org_id UUID,
    created_at TIMESTAMPTZ DEFAULT now(),
    UNIQUE(padre_id, hijo_id)
);

-- =====================================================
-- 4. CONTENIDO DEL CURSO
-- =====================================================

-- Tabla de semanas/unidades
CREATE TABLE semanas (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    curso_id UUID NOT NULL REFERENCES cursos(id) ON DELETE CASCADE,
    indice INTEGER NOT NULL,
    titulo TEXT NOT NULL,
    descripcion TEXT,
    publicado BOOLEAN DEFAULT false,
    org_id UUID,
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now(),
    UNIQUE(curso_id, indice)
);

-- Tabla de materiales
CREATE TABLE materiales (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    curso_id UUID NOT NULL REFERENCES cursos(id) ON DELETE CASCADE,
    semana_id UUID REFERENCES semanas(id) ON DELETE SET NULL,
    tipo TEXT NOT NULL CHECK (tipo IN ('pdf', 'imagen', 'enlace')),
    titulo TEXT NOT NULL,
    descripcion TEXT,
    url TEXT NOT NULL, -- URL del archivo en Storage o enlace externo
    reciente BOOLEAN DEFAULT false,
    creado_por UUID NOT NULL REFERENCES usuarios(id),
    org_id UUID,
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);

-- Tabla de comunicados
CREATE TABLE comunicados (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    titulo TEXT NOT NULL,
    cuerpo TEXT NOT NULL,
    adjunto_url TEXT, -- URL del PDF adjunto en Storage
    audiencia TEXT NOT NULL DEFAULT 'curso' CHECK (audiencia IN ('curso', 'general')),
    curso_id UUID REFERENCES cursos(id) ON DELETE CASCADE, -- NULL si audiencia=general
    fijado BOOLEAN DEFAULT false,
    creado_por UUID NOT NULL REFERENCES usuarios(id),
    org_id UUID,
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);

-- Tabla del tablón de mensajes
CREATE TABLE tablon_mensajes (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    curso_id UUID NOT NULL REFERENCES cursos(id) ON DELETE CASCADE,
    autor_id UUID NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
    mensaje TEXT NOT NULL CHECK (length(mensaje) <= 500),
    eliminado BOOLEAN DEFAULT false,
    eliminado_por UUID REFERENCES usuarios(id),
    eliminado_at TIMESTAMPTZ,
    org_id UUID,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- =====================================================
-- 5. NOTAS Y EVALUACIONES
-- =====================================================

-- Tabla de evaluaciones
CREATE TABLE evaluaciones (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    curso_id UUID NOT NULL REFERENCES cursos(id) ON DELETE CASCADE,
    titulo TEXT NOT NULL,
    fecha DATE NOT NULL,
    puntaje_maximo DECIMAL(5,2) NOT NULL,
    comentario TEXT,
    publicada BOOLEAN DEFAULT false,
    publicada_at TIMESTAMPTZ,
    publicada_por UUID REFERENCES usuarios(id),
    org_id UUID,
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);

-- Tabla de notas
CREATE TABLE notas (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    evaluacion_id UUID NOT NULL REFERENCES evaluaciones(id) ON DELETE CASCADE,
    curso_id UUID NOT NULL REFERENCES cursos(id) ON DELETE CASCADE,
    alumno_id UUID NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
    puntaje_obtenido DECIMAL(5,2) NOT NULL,
    comentario TEXT,
    version INTEGER NOT NULL DEFAULT 1,
    creado_por UUID NOT NULL REFERENCES usuarios(id),
    org_id UUID,
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now(),
    UNIQUE(evaluacion_id, alumno_id, version)
);

-- =====================================================
-- 6. ÍNDICES CRÍTICOS
-- =====================================================

-- Índices para usuarios
CREATE INDEX idx_usuarios_rol ON usuarios(rol);
CREATE INDEX idx_usuarios_correo ON usuarios(correo_institucional);
CREATE INDEX idx_usuarios_org ON usuarios(org_id);

-- Índices para cursos
CREATE INDEX idx_cursos_docente ON cursos(docente_id);
CREATE INDEX idx_cursos_seccion ON cursos(seccion_id);
CREATE INDEX idx_cursos_periodo ON cursos(periodo_id);
CREATE INDEX idx_cursos_org ON cursos(org_id);

-- Índices para matrículas
CREATE INDEX idx_matriculas_curso ON matriculas(curso_id);
CREATE INDEX idx_matriculas_alumno ON matriculas(alumno_id);
CREATE INDEX idx_matriculas_org ON matriculas(org_id);

-- Índices para materiales
CREATE INDEX idx_materiales_curso ON materiales(curso_id);
CREATE INDEX idx_materiales_semana ON materiales(semana_id);
CREATE INDEX idx_materiales_tipo ON materiales(tipo);
CREATE INDEX idx_materiales_created ON materiales(created_at DESC);

-- Índices para comunicados
CREATE INDEX idx_comunicados_curso ON comunicados(curso_id);
CREATE INDEX idx_comunicados_audiencia ON comunicados(audiencia);
CREATE INDEX idx_comunicados_created ON comunicados(created_at DESC);
CREATE INDEX idx_comunicados_fijado ON comunicados(fijado);

-- Índices para evaluaciones
CREATE INDEX idx_evaluaciones_curso ON evaluaciones(curso_id);
CREATE INDEX idx_evaluaciones_publicada ON evaluaciones(publicada);
CREATE INDEX idx_evaluaciones_fecha ON evaluaciones(fecha DESC);

-- Índices para notas
CREATE INDEX idx_notas_evaluacion ON notas(evaluacion_id);
CREATE INDEX idx_notas_curso_alumno ON notas(curso_id, alumno_id);
CREATE INDEX idx_notas_alumno ON notas(alumno_id);

-- Índices para búsquedas de texto (si se necesitan)
-- CREATE INDEX idx_materiales_titulo ON materiales USING gin(to_tsvector('spanish', titulo));
-- CREATE INDEX idx_comunicados_titulo ON comunicados USING gin(to_tsvector('spanish', titulo));

-- =====================================================
-- 7. POLÍTICAS RLS (ROW LEVEL SECURITY)
-- =====================================================

-- Habilitar RLS en todas las tablas
ALTER TABLE usuarios ENABLE ROW LEVEL SECURITY;
ALTER TABLE periodos ENABLE ROW LEVEL SECURITY;
ALTER TABLE grados ENABLE ROW LEVEL SECURITY;
ALTER TABLE secciones ENABLE ROW LEVEL SECURITY;
ALTER TABLE materias ENABLE ROW LEVEL SECURITY;
ALTER TABLE cursos ENABLE ROW LEVEL SECURITY;
ALTER TABLE matriculas ENABLE ROW LEVEL SECURITY;
ALTER TABLE parentescos ENABLE ROW LEVEL SECURITY;
ALTER TABLE semanas ENABLE ROW LEVEL SECURITY;
ALTER TABLE materiales ENABLE ROW LEVEL SECURITY;
ALTER TABLE comunicados ENABLE ROW LEVEL SECURITY;
ALTER TABLE tablon_mensajes ENABLE ROW LEVEL SECURITY;
ALTER TABLE evaluaciones ENABLE ROW LEVEL SECURITY;
ALTER TABLE notas ENABLE ROW LEVEL SECURITY;

-- =====================================================
-- 7.1 POLÍTICAS PARA USUARIOS
-- =====================================================

-- Los usuarios pueden ver su propio perfil
CREATE POLICY "Users can view own profile" ON usuarios
    FOR SELECT USING (auth.uid() = id);

-- Los usuarios pueden actualizar su propio perfil
CREATE POLICY "Users can update own profile" ON usuarios
    FOR UPDATE USING (auth.uid() = id);

-- Política temporal para evitar recursión - permitir todas las operaciones durante configuración
-- Después de crear usuarios admin, puedes cambiar esto
CREATE POLICY "Allow all operations during setup" ON usuarios
    FOR ALL USING (true);

-- =====================================================
-- 7.2 POLÍTICAS PARA CURSOS
-- =====================================================

-- Docentes pueden ver sus cursos
CREATE POLICY "Teachers can view own courses" ON cursos
    FOR SELECT USING (
        docente_id = auth.uid() OR
        EXISTS (SELECT 1 FROM usuarios WHERE id = auth.uid() AND rol = 'admin')
    );

-- Docentes pueden crear cursos (si son docentes)
CREATE POLICY "Teachers can create courses" ON cursos
    FOR INSERT WITH CHECK (
        docente_id = auth.uid() AND
        EXISTS (SELECT 1 FROM usuarios WHERE id = auth.uid() AND rol = 'docente')
    );

-- Docentes pueden actualizar sus cursos
CREATE POLICY "Teachers can update own courses" ON cursos
    FOR UPDATE USING (
        docente_id = auth.uid() OR
        EXISTS (SELECT 1 FROM usuarios WHERE id = auth.uid() AND rol = 'admin')
    );

-- Alumnos pueden ver cursos donde están matriculados
CREATE POLICY "Students can view enrolled courses" ON cursos
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM matriculas m
            WHERE m.curso_id = cursos.id
            AND m.alumno_id = auth.uid()
            AND m.estado = 'activo'
        ) OR
        EXISTS (SELECT 1 FROM usuarios WHERE id = auth.uid() AND rol IN ('docente', 'admin'))
    );

-- Padres pueden ver cursos de sus hijos
CREATE POLICY "Parents can view children's courses" ON cursos
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM parentescos p
            JOIN matriculas m ON p.hijo_id = m.alumno_id
            WHERE p.padre_id = auth.uid()
            AND m.curso_id = cursos.id
            AND m.estado = 'activo'
        ) OR
        EXISTS (SELECT 1 FROM usuarios WHERE id = auth.uid() AND rol IN ('docente', 'admin'))
    );

-- =====================================================
-- 7.3 POLÍTICAS PARA MATRÍCULAS
-- =====================================================

-- Admins pueden gestionar todas las matrículas
CREATE POLICY "Admins can manage all enrollments" ON matriculas
    FOR ALL USING (
        EXISTS (SELECT 1 FROM usuarios WHERE id = auth.uid() AND rol = 'admin')
    );

-- =====================================================
-- 7.4 POLÍTICAS PARA MATERIALES
-- =====================================================

-- Miembros del curso pueden ver materiales
CREATE POLICY "Course members can view materials" ON materiales
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM matriculas m
            WHERE m.curso_id = materiales.curso_id
            AND m.alumno_id = auth.uid()
            AND m.estado = 'activo'
        ) OR
        EXISTS (
            SELECT 1 FROM cursos c
            WHERE c.id = materiales.curso_id AND c.docente_id = auth.uid()
        ) OR
        EXISTS (SELECT 1 FROM usuarios WHERE id = auth.uid() AND rol = 'admin')
    );

-- Docentes pueden crear materiales en sus cursos
CREATE POLICY "Teachers can create materials in own courses" ON materiales
    FOR INSERT WITH CHECK (
        EXISTS (
            SELECT 1 FROM cursos c
            WHERE c.id = curso_id AND c.docente_id = auth.uid()
        ) AND creado_por = auth.uid()
    );

-- Docentes pueden actualizar materiales de sus cursos
CREATE POLICY "Teachers can update materials in own courses" ON materiales
    FOR UPDATE USING (
        EXISTS (
            SELECT 1 FROM cursos c
            WHERE c.id = curso_id AND c.docente_id = auth.uid()
        ) OR
        EXISTS (SELECT 1 FROM usuarios WHERE id = auth.uid() AND rol = 'admin')
    );

-- =====================================================
-- 7.5 POLÍTICAS PARA COMUNICADOS
-- =====================================================

-- Miembros del curso pueden ver comunicados del curso
CREATE POLICY "Course members can view course communications" ON comunicados
    FOR SELECT USING (
        curso_id IS NULL OR
        EXISTS (
            SELECT 1 FROM matriculas m
            WHERE m.curso_id = comunicados.curso_id
            AND m.alumno_id = auth.uid()
            AND m.estado = 'activo'
        ) OR
        EXISTS (
            SELECT 1 FROM cursos c
            WHERE c.id = comunicados.curso_id AND c.docente_id = auth.uid()
        ) OR
        EXISTS (SELECT 1 FROM usuarios WHERE id = auth.uid() AND rol = 'admin')
    );

-- Docentes pueden crear comunicados en sus cursos
CREATE POLICY "Teachers can create communications in own courses" ON comunicados
    FOR INSERT WITH CHECK (
        curso_id IS NULL OR
        EXISTS (
            SELECT 1 FROM cursos c
            WHERE c.id = curso_id AND c.docente_id = auth.uid()
        )
    );

-- =====================================================
-- 7.6 POLÍTICAS PARA NOTAS
-- =====================================================

-- Alumnos pueden ver sus notas publicadas
CREATE POLICY "Students can view own published grades" ON notas
    FOR SELECT USING (
        alumno_id = auth.uid() AND
        EXISTS (
            SELECT 1 FROM evaluaciones e
            WHERE e.id = evaluacion_id AND e.publicada = true
        )
    );

-- Padres pueden ver notas publicadas de sus hijos
CREATE POLICY "Parents can view children's published grades" ON notas
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM parentescos p
            WHERE p.padre_id = auth.uid() AND p.hijo_id = notas.alumno_id
        ) AND
        EXISTS (
            SELECT 1 FROM evaluaciones e
            WHERE e.id = evaluacion_id AND e.publicada = true
        )
    );

-- Docentes pueden gestionar notas de sus cursos
CREATE POLICY "Teachers can manage grades in own courses" ON notas
    FOR ALL USING (
        EXISTS (
            SELECT 1 FROM evaluaciones e
            JOIN cursos c ON e.curso_id = c.id
            WHERE e.id = evaluacion_id AND c.docente_id = auth.uid()
        ) OR
        EXISTS (SELECT 1 FROM usuarios WHERE id = auth.uid() AND rol = 'admin')
    );

-- =====================================================
-- 8. DATOS DE EJEMPLO
-- =====================================================

-- Insertar datos base
INSERT INTO grados (nivel, grado) VALUES
('Secundaria', 1),
('Secundaria', 2),
('Secundaria', 3),
('Secundaria', 4),
('Secundaria', 5);

INSERT INTO secciones (grado_id, nombre) VALUES
((SELECT id FROM grados WHERE nivel = 'Secundaria' AND grado = 4), 'A'),
((SELECT id FROM grados WHERE nivel = 'Secundaria' AND grado = 4), 'B'),
((SELECT id FROM grados WHERE nivel = 'Secundaria' AND grado = 5), 'A');

INSERT INTO periodos (nombre, fecha_inicio, fecha_fin, activo) VALUES
('2025 — Semestre 1', '2025-01-01', '2025-06-30', true);

INSERT INTO materias (nombre, descripcion) VALUES
('Matemáticas', 'Matemáticas básicas y avanzadas'),
('Historia del Perú', 'Historia nacional'),
('Química', 'Ciencias químicas'),
('Literatura', 'Análisis literario'),
('Comunicación', 'Lenguaje y comunicación'),
('CTA', 'Ciencias y Tecnología Aplicada'),
('Cívica', 'Educación cívica y ciudadana'),
('Educación Religiosa', 'Formación religiosa'),
('Taller', 'Actividades prácticas y talleres'),
('Arte', 'Educación artística'),
('Educación Física', 'Actividades físicas y deportivas');

-- =====================================================
-- 9. DATOS DE EJEMPLO PARA TESTING
-- =====================================================

-- Crear usuario docente de ejemplo (después de crear en auth.users)
-- INSERT INTO usuarios (id, rol, nombres, apellidos, correo_institucional) VALUES
-- ('uuid-del-docente', 'docente', 'Juan', 'Pérez', 'juan@jfk.pe');

-- Crear usuario alumno de ejemplo
-- INSERT INTO usuarios (id, rol, nombres, apellidos, correo_institucional) VALUES
-- ('uuid-del-alumno', 'alumno', 'María', 'García', 'maria@jfk.edu.pe');

-- Crear usuario admin de ejemplo
-- INSERT INTO usuarios (id, rol, nombres, apellidos, correo_institucional) VALUES
-- ('uuid-del-admin', 'admin', 'Admin', 'Sistema', 'admin@admin.jfk.pe');

-- Crear algunos cursos de ejemplo (después de tener usuarios)
-- INSERT INTO cursos (periodo_id, seccion_id, materia_id, docente_id, titulo_visible) VALUES
-- ((SELECT id FROM periodos WHERE activo = true LIMIT 1),
--  (SELECT id FROM secciones WHERE nombre = 'A' LIMIT 1),
--  (SELECT id FROM materias WHERE nombre = 'Matemáticas' LIMIT 1),
--  'uuid-del-docente',
--  'Matemáticas Básicas');

-- Matricular alumno de ejemplo
-- INSERT INTO matriculas (curso_id, alumno_id, estado) VALUES
-- ((SELECT id FROM cursos LIMIT 1), 'uuid-del-alumno', 'activo');

-- =====================================================
-- 9. TRIGGERS PARA UPDATED_AT
-- =====================================================

-- Función para actualizar updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Aplicar triggers a todas las tablas con updated_at
CREATE TRIGGER update_periodos_updated_at BEFORE UPDATE ON periodos FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_grados_updated_at BEFORE UPDATE ON grados FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_secciones_updated_at BEFORE UPDATE ON secciones FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_materias_updated_at BEFORE UPDATE ON materias FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_usuarios_updated_at BEFORE UPDATE ON usuarios FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_cursos_updated_at BEFORE UPDATE ON cursos FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_matriculas_updated_at BEFORE UPDATE ON matriculas FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_parentescos_updated_at BEFORE UPDATE ON parentescos FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_semanas_updated_at BEFORE UPDATE ON semanas FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_materiales_updated_at BEFORE UPDATE ON materiales FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_comunicados_updated_at BEFORE UPDATE ON comunicados FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_evaluaciones_updated_at BEFORE UPDATE ON evaluaciones FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_notas_updated_at BEFORE UPDATE ON notas FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- =====================================================
-- 10. VISTAS PARA REPORTES (opcional pero recomendado)
-- =====================================================

-- Vista de notas publicadas por alumno y curso
CREATE VIEW vista_notas_publicadas_por_alumno_curso AS
SELECT
    n.alumno_id,
    n.curso_id,
    e.titulo as evaluacion_titulo,
    e.fecha as evaluacion_fecha,
    e.puntaje_maximo,
    n.puntaje_obtenido,
    n.comentario,
    n.version,
    n.created_at
FROM notas n
JOIN evaluaciones e ON n.evaluacion_id = e.id
WHERE e.publicada = true
ORDER BY e.fecha DESC, n.created_at DESC;

-- Vista de comunicados recientes por curso
CREATE VIEW vista_comunicados_recientes_por_curso AS
SELECT
    c.*,
    u.nombres || ' ' || u.apellidos as creado_por_nombre
FROM comunicados c
LEFT JOIN usuarios u ON c.creado_por = u.id
WHERE c.created_at >= now() - interval '1 month'
ORDER BY c.fijado DESC, c.created_at DESC;

-- Vista de materiales recientes por curso
CREATE VIEW vista_materiales_recientes_por_curso AS
SELECT
    m.*,
    u.nombres || ' ' || u.apellidos as creado_por_nombre
FROM materiales m
JOIN usuarios u ON m.creado_por = u.id
WHERE m.created_at >= now() - interval '7 days' OR m.reciente = true
ORDER BY m.reciente DESC, m.created_at DESC;

-- =====================================================
-- FIN DEL ESQUEMA
-- =====================================================

-- Instrucciones de uso:
-- 1. Si es la primera vez: Copia y pega todo este SQL en el SQL Editor de Supabase y ejecuta
-- 2. Si ya ejecutaste antes y hay error "relation already exists":
--    a. Descomenta las líneas DROP TABLE al inicio del archivo
--    b. Ejecuta solo la sección de DROP TABLE primero
--    c. Luego ejecuta el resto del archivo
-- 3. Verifica que todas las tablas se crearon correctamente
-- 4. Las políticas RLS están activas y configuradas
-- 5. Los índices están creados para optimización
-- 6. Las vistas están disponibles para consultas complejas