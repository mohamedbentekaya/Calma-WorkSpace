
-- CALMA WORKSPACE DATABASE VERIFICATION

-- 1. Tables
SELECT
    'TABLE' AS object_type,
    tablename AS object_name
FROM pg_tables
WHERE schemaname = 'public'

UNION ALL

-- 2. Views
SELECT
    'VIEW',
    viewname
FROM pg_views
WHERE schemaname = 'public'

UNION ALL

-- 3. Functions
SELECT
    'FUNCTION',
    routine_name
FROM information_schema.routines
WHERE routine_schema = 'public'
  AND routine_type = 'FUNCTION'

UNION ALL

-- 4. Triggers
SELECT
    'TRIGGER',
    trigger_name
FROM information_schema.triggers
WHERE trigger_schema = 'public'

UNION ALL

-- 5. Extensions
SELECT
    'EXTENSION',
    extname
FROM pg_extension

ORDER BY object_type, object_name;
