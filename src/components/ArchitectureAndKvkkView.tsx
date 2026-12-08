import React, { useState } from 'react';
import {
  ShieldCheck,
  Database,
  Server,
  Layers,
  Lock,
  Copy,
  Check,
  FileCode,
  Key
} from 'lucide-react';

export const ArchitectureAndKvkkView: React.FC = () => {
  const [copiedSection, setCopiedSection] = useState<string | null>(null);

  const handleCopy = (key: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedSection(key);
    setTimeout(() => setCopiedSection(null), 2000);
  };

  const sqlSchemaSnippet = `-- PostgreSQL SKS & KVKK Uyumlu Veri Tabanı Şeması
CREATE TABLE departments (
    id VARCHAR(64) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    code VARCHAR(32) NOT NULL UNIQUE,
    head_user_id VARCHAR(64),
    risk_category VARCHAR(32) DEFAULT 'ORTA'
);

CREATE TABLE users (
    id VARCHAR(64) PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    title VARCHAR(150) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    phone VARCHAR(32) NOT NULL,
    tc_kimlik_encrypted BYTEA, -- AES-256 Şifreli
    tc_kimlik_masked VARCHAR(11) NOT NULL, -- 241******80
    role VARCHAR(32) NOT NULL DEFAULT 'DEPARTMENT_HEAD'
);

CREATE TABLE audit_questions (
    id VARCHAR(64) PRIMARY KEY,
    department_id VARCHAR(64) REFERENCES departments(id),
    standard_type VARCHAR(32) NOT NULL, -- SKS, TUSKA, ISO_9001
    standard_code VARCHAR(64) NOT NULL, -- SKS.ACIL.01.01
    question_text TEXT NOT NULL,
    weight NUMERIC(3,1) DEFAULT 1.0
);

CREATE TABLE audits (
    id VARCHAR(64) PRIMARY KEY,
    period VARCHAR(64) NOT NULL,
    department_id VARCHAR(64) REFERENCES departments(id),
    total_score NUMERIC(7,2) NOT NULL,
    max_possible_score NUMERIC(7,2) NOT NULL,
    success_rate NUMERIC(5,2) NOT NULL, -- (total / max) * 100
    status VARCHAR(32) DEFAULT 'TAMAMLANDI'
);

CREATE TABLE corrective_actions_dif (
    id VARCHAR(64) PRIMARY KEY,
    dif_number VARCHAR(64) NOT NULL UNIQUE,
    audit_id VARCHAR(64) REFERENCES audits(id),
    question_id VARCHAR(64) REFERENCES audit_questions(id),
    non_conformity_description TEXT NOT NULL,
    action_plan TEXT NOT NULL,
    assigned_user_id VARCHAR(64) REFERENCES users(id),
    target_date DATE NOT NULL,
    status VARCHAR(32) DEFAULT 'ACIK'
);`;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="pb-2 border-b border-slate-200">
        <h1 className="text-xl font-bold tracking-tight text-slate-900">
          Sistem Mimarisi, KVKK Güvenlik Modülü ve Veri Tabanı
        </h1>
        <p className="text-xs text-slate-500 mt-1">
          Sağlıkta Kalite Standartları (SKS v6) gereksinimlerine göre tasarlanan Full-Stack mimari ve KVKK uyumluluk prensipleri
        </p>
      </div>

      {/* 3 Pillars Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Pillar 1: KVKK & Role Matrix */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs space-y-3">
          <div className="flex items-center gap-2 text-sky-700">
            <Lock className="w-5 h-5" />
            <h2 className="text-sm font-bold text-slate-900">1. KVKK ve Veri Gizliliği</h2>
          </div>
          <p className="text-xs text-slate-600 leading-relaxed">
            6698 sayılı KVKK Madde 12 uyarınca, denetimlerdeki personel T.C. Kimlik Numaraları ve cep telefonları arayüzlerde otomatik maskelenir (<span className="font-mono">241******80</span>). Veri tabanında hassas kimlik bilgileri AES-256 ile şifreli (<span className="font-mono">BYTEA</span>) tutulur.
          </p>
          <div className="text-[11px] bg-slate-50 p-2.5 rounded-lg border border-slate-100 text-slate-700 space-y-1">
            <div><strong>Admin (Kalite):</strong> Soru Bankası CRUD, Komisyon ve Raporlama</div>
            <div><strong>Denetçi:</strong> Denetim Puanlama, Bulgular ve DİF Başlatma</div>
            <div><strong>Bölüm Sorumlusu:</strong> Aksiyon Planı Girişi, Takip ve İtiraz</div>
          </div>
        </div>

        {/* Pillar 2: Database Schema */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs space-y-3">
          <div className="flex items-center gap-2 text-indigo-700">
            <Database className="w-5 h-5" />
            <h2 className="text-sm font-bold text-slate-900">2. İlişkisel Veri Modeli</h2>
          </div>
          <p className="text-xs text-slate-600 leading-relaxed">
            PostgreSQL / MySQL mimarisinde 10 ilişkisel tablo kurgulanmıştır. Standart kodları indekslenmiş, soru puanları ve cevaplar Foreign Key bütünlüğü ile DİF ve denetim kayıtlarına bağlanmıştır.
          </p>
          <div className="text-[11px] bg-slate-50 p-2.5 rounded-lg border border-slate-100 text-slate-700 space-y-1">
            <div><strong>departments 1—N audits</strong> (Dönemsel Ziyaretler)</div>
            <div><strong>audits 1—N audit_answers</strong> (Puanlar)</div>
            <div><strong>questions 1—N dif_records</strong> (Otomatik DİF)</div>
          </div>
        </div>

        {/* Pillar 3: Integration & Notifications */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs space-y-3">
          <div className="flex items-center gap-2 text-emerald-700">
            <Server className="w-5 h-5" />
            <h2 className="text-sm font-bold text-slate-900">3. SMS & SMTP Entegrasyonu</h2>
          </div>
          <p className="text-xs text-slate-600 leading-relaxed">
            Komisyon onaylandığında Netgsm / GSM Gateway üzerinden REST API ile SMS, kurumsal SMTP (STARTTLS) sunucusu üzerinden ise zengin HTML bildirim mektubu asenkron fırlatılır. Tüm iletimler <span className="font-mono">notification_logs</span> tablosunda arşivlenir.
          </p>
          <div className="text-[11px] bg-slate-50 p-2.5 rounded-lg border border-slate-100 text-slate-700 space-y-1">
            <div><strong>SMS Gateway:</strong> HTTP POST json / XML Rest</div>
            <div><strong>E-Posta:</strong> Node.js Nodemailer / SMTP Exchange</div>
            <div><strong>Raporlar:</strong> UTF-8 BOM Excel & Native Print PDF</div>
          </div>
        </div>
      </div>

      {/* SQL Schema Code Viewer */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FileCode className="w-4 h-4 text-slate-700" />
            <h3 className="text-sm font-bold text-slate-900">
              PostgreSQL DDL Veri Tabanı Şeması (Örnek Kod)
            </h3>
          </div>
          <button
            onClick={() => handleCopy('sql', sqlSchemaSnippet)}
            className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors cursor-pointer"
          >
            {copiedSection === 'sql' ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-600" />
                <span>Kopyalandı</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Şemayı Kopyala</span>
              </>
            )}
          </button>
        </div>

        <pre className="p-4 bg-slate-900 text-slate-100 rounded-lg text-xs font-mono overflow-x-auto leading-relaxed max-h-72">
          {sqlSchemaSnippet}
        </pre>
      </div>

      {/* RESTful API Endpoints Specification */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs space-y-4">
        <h3 className="text-sm font-bold text-slate-900">
          Backend RESTful API Uç Noktaları ve Fonksiyon Haritası
        </h3>

        <div className="divide-y divide-slate-100 text-xs">
          {/* API 1 */}
          <div className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 font-mono">
              <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-sky-100 text-sky-800">
                GET
              </span>
              <span className="font-semibold text-slate-900">/api/dashboard/stats?period=2026/Q3</span>
            </div>
            <div className="text-slate-600 sm:text-right">
              Seçilen döneme ait denetim sayısı, başarı skoru ve en kusurlu bölümleri hesaplar.
            </div>
          </div>

          {/* API 2 */}
          <div className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 font-mono">
              <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-sky-100 text-sky-800">
                GET
              </span>
              <span className="font-semibold text-slate-900">/api/questions?departmentId=dept-acil</span>
            </div>
            <div className="text-slate-600 sm:text-right">
              Seçilen bölüme ait SKS v6, TUSKA ve ISO iç denetim sorularını dinamik getirir.
            </div>
          </div>

          {/* API 3 */}
          <div className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 font-mono">
              <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-emerald-100 text-emerald-800">
                POST
              </span>
              <span className="font-semibold text-slate-900">/api/audits</span>
            </div>
            <div className="text-slate-600 sm:text-right">
              3 şıklı cevapları alır, dinamik başarı yüzdesini hesaplar ve denetimi kaydeder.
            </div>
          </div>

          {/* API 4 */}
          <div className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 font-mono">
              <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-rose-100 text-rose-800">
                POST
              </span>
              <span className="font-semibold text-slate-900">/api/difs</span>
            </div>
            <div className="text-slate-600 sm:text-right">
              "Karşılamıyor" seçildiğinde soru ve bölümle ilişkili otomatik DİF kaydı oluşturur.
            </div>
          </div>

          {/* API 5 */}
          <div className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 font-mono">
              <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-emerald-100 text-emerald-800">
                POST
              </span>
              <span className="font-semibold text-slate-900">/api/commissions</span>
            </div>
            <div className="text-slate-600 sm:text-right">
              Komisyonu onaylar, seçilen üyelere anında SMS Gateway ve SMTP Mail gönderir.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
