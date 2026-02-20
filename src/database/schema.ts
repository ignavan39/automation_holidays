
export const SCHEMA = `
-- ============================================
-- Таблица: Общие праздники
-- (международные, профессиональные, неофициальные)
-- ============================================
CREATE TABLE IF NOT EXISTS general_holidays (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    date TEXT NOT NULL,                    -- Дата в формате YYYY-MM-DD
    name TEXT NOT NULL,                    -- Название праздника
    description TEXT,                      -- Описание (опционально)
    years_count INTEGER,                   -- Количество лет (если указано)
    reference_year INTEGER,                -- Год отсчёта
    source_url TEXT,                       -- URL страницы-источника
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(date, name)
);

CREATE INDEX IF NOT EXISTS idx_general_holidays_date ON general_holidays(date);

-- ============================================
-- Таблица: Православные праздники
-- (церковные, религиозные)
-- ============================================
CREATE TABLE IF NOT EXISTS orthodox_holidays (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    date TEXT NOT NULL,
    name TEXT NOT NULL,
    description TEXT,
    years_count INTEGER,
    reference_year INTEGER,
    source_url TEXT,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(date, name)
);

CREATE INDEX IF NOT EXISTS idx_orthodox_holidays_date ON orthodox_holidays(date);

-- ============================================
-- Таблица: Национальные праздники
-- (с обязательным указанием страны)
-- ============================================
CREATE TABLE IF NOT EXISTS national_holidays (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    date TEXT NOT NULL,
    name TEXT NOT NULL,
    country TEXT NOT NULL,                 -- Страна (обязательное поле)
    description TEXT,
    years_count INTEGER,
    reference_year INTEGER,
    source_url TEXT,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(date, name, country)
);

CREATE INDEX IF NOT EXISTS idx_national_holidays_date ON national_holidays(date);
CREATE INDEX IF NOT EXISTS idx_national_holidays_country ON national_holidays(country);

-- ============================================
-- Таблица: Именины
-- (без народных праздников)
-- ============================================
CREATE TABLE IF NOT EXISTS name_days (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    date TEXT NOT NULL,
    name TEXT NOT NULL,                    -- Имя (Агафьи, Антона и т.д.)
    description TEXT,
    source_url TEXT,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(date, name)
);

CREATE INDEX IF NOT EXISTS idx_name_days_date ON name_days(date);
CREATE INDEX IF NOT EXISTS idx_name_days_name ON name_days(name);

-- ============================================
-- Таблица: Исторические события
-- ============================================
CREATE TABLE IF NOT EXISTS events (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    date TEXT NOT NULL,
    name TEXT NOT NULL,                    -- Название/описание события
    description TEXT,
    event_year INTEGER,                    -- Год события
    years_ago INTEGER,                     -- Сколько лет назад
    source_url TEXT,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(date, name)
);

CREATE INDEX IF NOT EXISTS idx_events_date ON events(date);
`;
