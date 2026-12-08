-- ============================================================================
-- SAĞLIK KURUMLARI İÇ DENETİM VE ZİYARET YÖNETİM SİSTEMİ
-- SKS v6, TUSKA, ISO 9001/27001 VE KVKK UYUMLU VERİ TABANI ŞEMASI (PostgreSQL)
-- ============================================================================

-- 1. ENUM TİPLERİ (Veri Bütünlüğü ve Tip Güvenliği)
CREATE TYPE user_role_enum AS ENUM ('ADMIN', 'AUDITOR', 'DEPARTMENT_HEAD');
CREATE TYPE standard_type_enum AS ENUM ('SKS', 'TUSKA', 'ISO_9001', 'ISO_27001');
CREATE TYPE answer_choice_enum AS ENUM ('KARSI_LIYOR', 'KISMEN', 'KARSILAMIYOR');
CREATE TYPE audit_status_enum AS ENUM ('PLANLANDI', 'DEVAM_EDIYOR', 'TAMAMLANDI', 'RAPORLANDI');
CREATE TYPE dif_priority_enum AS ENUM ('KRITIK', 'YUKSEK', 'ORTA', 'DUSUK');
CREATE TYPE dif_status_enum AS ENUM ('ACIK', 'INCELEMEDE', 'AKSIYON_ALINDI', 'DOGRULANDI_KAPATILDI');
CREATE TYPE commission_role_enum AS ENUM ('KOMISYON_BASKANI', 'BAS_DENETCI', 'DENETCI_UYE', 'GOZLEMCI');
CREATE TYPE notification_channel_enum AS ENUM ('SMS', 'EMAIL');
CREATE TYPE notification_status_enum AS ENUM ('ILETILDI', 'KUYRUKTA', 'BASARISIZ');

-- 2. BÖLÜM VE POLİKLİNİK TABLOSU
CREATE TABLE departments (
    id VARCHAR(64) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    code VARCHAR(32) NOT NULL UNIQUE,
    head_user_id VARCHAR(64),
    risk_category VARCHAR(32) DEFAULT 'ORTA' CHECK (risk_category IN ('YÜKSEK', 'ORTA', 'STANDART')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 3. KULLANICILAR VE PERSONEL TABLOSU (KVKK Uyumlu)
CREATE TABLE users (
    id VARCHAR(64) PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    title VARCHAR(150) NOT NULL,
    department_id VARCHAR(64) REFERENCES departments(id) ON DELETE SET NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    phone VARCHAR(32) NOT NULL,
    tc_kimlik_encrypted BYTEA, -- KVKK gereği AES-256 ile şifreli saklanır
    tc_kimlik_masked VARCHAR(11) NOT NULL, -- UI gösterimi için maskelenmiş TCKN (241******80)
    role user_role_enum NOT NULL DEFAULT 'DEPARTMENT_HEAD',
    is_auditor_qualified BOOLEAN DEFAULT FALSE,
    kvkk_consent_accepted BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 4. DENETİM SORU BANKASI (SKS, TUSKA, ISO Standartları)
CREATE TABLE audit_questions (
    id VARCHAR(64) PRIMARY KEY,
    department_id VARCHAR(64) REFERENCES departments(id) ON DELETE CASCADE,
    standard_type standard_type_enum NOT NULL DEFAULT 'SKS',
    standard_code VARCHAR(64) NOT NULL, -- Örn: SKS.ACIL.01.01, TUSKA.IND.04, ISO9001:8.5.1
    dimension VARCHAR(128) NOT NULL, -- Örn: Hasta Güvenliği, Enfeksiyon Kontrolü
    question_text TEXT NOT NULL,
    guidance_text TEXT, -- Denetim rehberi ve kanıt doküman bilgisi
    weight NUMERIC(3, 1) DEFAULT 1.0,
    is_active BOOLEAN DEFAULT TRUE,
    created_by VARCHAR(64) REFERENCES users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_audit_questions_dept_std ON audit_questions(department_id, standard_type);
CREATE INDEX idx_audit_questions_std_code ON audit_questions(standard_code);

-- 5. DENETİM KOMİSYONU VE PLANLAMA TABLOSU
CREATE TABLE audit_commissions (
    id VARCHAR(64) PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    department_id VARCHAR(64) NOT NULL REFERENCES departments(id) ON DELETE CASCADE,
    audit_date DATE NOT NULL,
    audit_time TIME NOT NULL,
    audit_scope TEXT NOT NULL,
    is_dispatched BOOLEAN DEFAULT FALSE,
    dispatched_at TIMESTAMP WITH TIME ZONE,
    created_by VARCHAR(64) REFERENCES users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE commission_members (
    id SERIAL PRIMARY KEY,
    commission_id VARCHAR(64) NOT NULL REFERENCES audit_commissions(id) ON DELETE CASCADE,
    user_id VARCHAR(64) NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    role commission_role_enum NOT NULL DEFAULT 'DENETCI_UYE',
    assigned_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(commission_id, user_id)
);

-- 6. DENETİM KAYITLARI (Audits / Ziyaretler)
CREATE TABLE audits (
    id VARCHAR(64) PRIMARY KEY,
    period VARCHAR(64) NOT NULL, -- Örn: '2026/Yıl Sonu', '2026/Çeyrek 3'
    department_id VARCHAR(64) NOT NULL REFERENCES departments(id) ON DELETE CASCADE,
    commission_id VARCHAR(64) REFERENCES audit_commissions(id) ON DELETE SET NULL,
    audit_type VARCHAR(32) DEFAULT 'RUTIN' CHECK (audit_type IN ('RUTIN', 'ODAKLI', 'HABERSIZ', 'TAKIP')),
    planned_date DATE NOT NULL,
    completed_date DATE,
    status audit_status_enum NOT NULL DEFAULT 'PLANLANDI',
    lead_auditor_id VARCHAR(64) REFERENCES users(id),
    total_questions INT NOT NULL DEFAULT 0,
    answered_questions INT NOT NULL DEFAULT 0,
    total_score NUMERIC(7, 2) NOT NULL DEFAULT 0,
    max_possible_score NUMERIC(7, 2) NOT NULL DEFAULT 0,
    success_rate NUMERIC(5, 2) NOT NULL DEFAULT 0, -- (total_score / max_possible_score) * 100
    total_difs_opened INT NOT NULL DEFAULT 0,
    summary_notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_audits_period_dept ON audits(period, department_id);

-- 7. DENETİM CEVAP VE PUANLAMA DETAYLARI
CREATE TABLE audit_answers (
    id SERIAL PRIMARY KEY,
    audit_id VARCHAR(64) NOT NULL REFERENCES audits(id) ON DELETE CASCADE,
    question_id VARCHAR(64) NOT NULL REFERENCES audit_questions(id) ON DELETE CASCADE,
    choice answer_choice_enum NOT NULL, -- KARSI_LIYOR (100), KISMEN (50), KARSILAMIYOR (0)
    score INT NOT NULL CHECK (score IN (100, 50, 0)),
    auditor_notes TEXT,
    evidence_files JSONB DEFAULT '[]'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(audit_id, question_id)
);

-- 8. DÜZELTİCİ İYİLEŞTİRİCİ FAALİYET (DİF) TABLOSU
CREATE TABLE corrective_actions_dif (
    id VARCHAR(64) PRIMARY KEY,
    dif_number VARCHAR(64) NOT NULL UNIQUE, -- Örn: DIF-2026-081
    audit_id VARCHAR(64) NOT NULL REFERENCES audits(id) ON DELETE CASCADE,
    question_id VARCHAR(64) NOT NULL REFERENCES audit_questions(id) ON DELETE CASCADE,
    department_id VARCHAR(64) NOT NULL REFERENCES departments(id) ON DELETE CASCADE,
    non_conformity_description TEXT NOT NULL,
    root_cause_analysis TEXT,
    action_plan TEXT NOT NULL,
    assigned_user_id VARCHAR(64) NOT NULL REFERENCES users(id),
    target_date DATE NOT NULL,
    closed_date DATE,
    priority dif_priority_enum NOT NULL DEFAULT 'YUKSEK',
    status dif_status_enum NOT NULL DEFAULT 'ACIK',
    resolution_notes TEXT,
    opened_by_user_id VARCHAR(64) NOT NULL REFERENCES users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_dif_dept_status ON corrective_actions_dif(department_id, status);

-- 9. BİLDİRİM VE SMS / E-POSTA LOG TABLOSU
CREATE TABLE notification_logs (
    id VARCHAR(64) PRIMARY KEY,
    channel notification_channel_enum NOT NULL,
    recipient_name VARCHAR(150) NOT NULL,
    recipient_contact VARCHAR(255) NOT NULL, -- Maskelenmiş telefon ya da e-posta
    subject VARCHAR(255) NOT NULL,
    body TEXT NOT NULL,
    commission_id VARCHAR(64) REFERENCES audit_commissions(id) ON DELETE SET NULL,
    status notification_status_enum NOT NULL DEFAULT 'ILETILDI',
    gateway_response_id VARCHAR(128),
    sent_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 10. KVKK DENETİM İZİ TABLOSU (Audit Trail / Kim Ne Zaman Erişti?)
CREATE TABLE kvkk_audit_logs (
    id BIGSERIAL PRIMARY KEY,
    user_id VARCHAR(64) REFERENCES users(id),
    ip_address VARCHAR(45) NOT NULL,
    action_type VARCHAR(64) NOT NULL, -- READ, CREATE, UPDATE, EXPORT
    entity_table VARCHAR(64) NOT NULL,
    record_id VARCHAR(64),
    performed_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
