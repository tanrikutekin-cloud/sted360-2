import React from 'react';
import { DashboardStats, AuditRecord, DifRecord } from '../types';
import { exportToExcel, printAuditReport } from '../utils/exportUtils';
import {
  FileSpreadsheet,
  Printer,
  ChevronRight,
  ShieldCheck,
  AlertTriangle,
  ClipboardList,
  Target,
  PlusCircle,
  Play
} from 'lucide-react';

interface DashboardViewProps {
  stats: DashboardStats;
  selectedPeriod: string;
  periods: string[];
  onChangePeriod: (period: string) => void;
  audits: AuditRecord[];
  difs: DifRecord[];
  onNavigateToAudit: (deptId?: string) => void;
  onNavigateToDif: () => void;
  onOpenNewAuditModal: () => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  stats,
  selectedPeriod,
  periods,
  onChangePeriod,
  audits,
  difs,
  onNavigateToAudit,
  onNavigateToDif,
  onOpenNewAuditModal
}) => {
  return (
    <div className="space-y-6">
      {/* Top Header: Period Selector, Quick CTA, Export Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-slate-900">
            Kalite Denetim Gösterge Paneli
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            SKS v6 Hastane Seti · TUSKA Akreditasyon · Dönem: <strong className="text-slate-700">{selectedPeriod}</strong>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Period Dropdown */}
          <select
            value={selectedPeriod}
            onChange={(e) => onChangePeriod(e.target.value)}
            className="text-xs font-semibold bg-white border border-slate-300 rounded-lg px-3 py-2 text-slate-800 shadow-2xs focus:outline-none focus:ring-2 focus:ring-sky-600"
          >
            {periods.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>

          {/* Primary Action Button: YENİ DENETİM BAŞLAT */}
          <button
            onClick={onOpenNewAuditModal}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-white bg-sky-600 hover:bg-sky-500 rounded-lg shadow-sm transition-colors cursor-pointer"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Yeni Denetim Başlat</span>
          </button>

          {/* Export Actions */}
          <button
            onClick={() => exportToExcel(stats, audits, difs)}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 shadow-2xs transition-colors cursor-pointer"
            title="Excel (.csv) indir"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600" />
            <span className="hidden sm:inline">Excel</span>
          </button>

          <button
            onClick={() => printAuditReport(stats, audits, difs)}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 shadow-2xs transition-colors cursor-pointer"
            title="PDF Yazdır"
          >
            <Printer className="w-3.5 h-3.5 text-slate-600" />
            <span className="hidden sm:inline">PDF</span>
          </button>
        </div>
      </div>

      {/* KPI Cards Grid - Simple & Clear */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        {/* Total Audits */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs">
          <div className="text-[11px] font-medium text-slate-500 uppercase tracking-wider flex items-center justify-between">
            <span>Toplam Denetim</span>
            <ClipboardList className="w-4 h-4 text-slate-400" />
          </div>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="text-2xl sm:text-3xl font-bold font-mono tabular-nums text-slate-900">
              {stats.totalAudits}
            </span>
            <span className="text-xs text-slate-400">ziyaret</span>
          </div>
          <div className="mt-1 text-[11px] text-slate-500">
            {stats.completedAudits} tamamlandı
          </div>
        </div>

        {/* Average Success Score */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs">
          <div className="text-[11px] font-medium text-slate-500 uppercase tracking-wider flex items-center justify-between">
            <span>Başarı Skoru</span>
            <Target className="w-4 h-4 text-slate-400" />
          </div>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span
              className={`text-2xl sm:text-3xl font-bold font-mono tabular-nums ${
                stats.averageScore >= 85
                  ? 'text-emerald-700'
                  : stats.averageScore >= 70
                  ? 'text-amber-700'
                  : 'text-rose-700'
              }`}
            >
              %{stats.averageScore}
            </span>
            <span className="text-xs text-slate-400">/ 100</span>
          </div>
          <div className="mt-1 text-[11px] text-slate-500">
            {stats.averageScore >= 85 ? 'Hedef sağlandı (≥ %85)' : 'İyileştirme gerekli'}
          </div>
        </div>

        {/* Total DİFs */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs">
          <div className="text-[11px] font-medium text-slate-500 uppercase tracking-wider flex items-center justify-between">
            <span>Açılan DİF</span>
            <AlertTriangle className="w-4 h-4 text-slate-400" />
          </div>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span className="text-2xl sm:text-3xl font-bold font-mono tabular-nums text-slate-900">
              {stats.totalDifs}
            </span>
            <span className="text-xs text-slate-400">kayıt</span>
          </div>
          <div className="mt-1 text-[11px] text-slate-500">
            {stats.openDifs} adet aktif takipte
          </div>
        </div>

        {/* Critical Non-conformities */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs">
          <div className="text-[11px] font-medium text-slate-500 uppercase tracking-wider flex items-center justify-between">
            <span>Kritik Kusur</span>
            <ShieldCheck className="w-4 h-4 text-slate-400" />
          </div>
          <div className="mt-2 flex items-baseline gap-1.5">
            <span
              className={`text-2xl sm:text-3xl font-bold font-mono tabular-nums ${
                stats.criticalDifs > 0 ? 'text-rose-700' : 'text-emerald-700'
              }`}
            >
              {stats.criticalDifs}
            </span>
            <span className="text-xs text-slate-400">öncelikli</span>
          </div>
          <div className="mt-1 text-[11px] text-slate-500">
            Acil aksiyon gerektiren
          </div>
        </div>
      </div>

      {/* Main Section: 2 Columns */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Department Performance List with Direct "Denetle" Action */}
        <div className="lg:col-span-2 bg-white border border-slate-200 rounded-xl p-5 shadow-2xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-sm font-bold text-slate-900">
                Bölüm Bazlı Denetim Başarı Puanları
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Kliniklerin SKS puanı ve açık kusur sayıları
              </p>
            </div>
            <button
              onClick={() => onNavigateToAudit()}
              className="text-xs font-semibold text-sky-700 hover:text-sky-800 flex items-center gap-1 cursor-pointer"
            >
              <span>Matrisi Aç</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-3">
            {stats.departmentPerformances.map((dept) => {
              const score = dept.score;
              const barColor =
                score >= 85 ? 'bg-emerald-600' : score >= 75 ? 'bg-amber-500' : 'bg-rose-500';

              return (
                <div
                  key={dept.departmentId}
                  className="p-2.5 rounded-lg hover:bg-slate-50 border border-slate-100 transition-colors"
                >
                  <div className="flex items-center justify-between text-xs mb-1.5">
                    <span className="font-semibold text-slate-800 truncate">
                      {dept.departmentName}
                    </span>
                    <div className="flex items-center gap-2">
                      {dept.difCount > 0 && (
                        <span className="text-[11px] font-mono text-rose-700 bg-rose-50 border border-rose-200 px-1.5 py-0.5 rounded font-semibold">
                          {dept.difCount} DİF
                        </span>
                      )}
                      <span className="font-mono tabular-nums font-bold text-slate-900 text-sm w-12 text-right">
                        %{score.toFixed(1)}
                      </span>
                      <button
                        onClick={() => onNavigateToAudit(dept.departmentId)}
                        className="ml-2 px-2 py-1 text-[11px] font-semibold text-sky-700 hover:text-white hover:bg-sky-600 border border-sky-300 rounded transition-colors flex items-center gap-1 cursor-pointer"
                        title="Bu bölümü denetle"
                      >
                        <Play className="w-2.5 h-2.5 fill-current" />
                        <span>Denetle</span>
                      </button>
                    </div>
                  </div>

                  {/* Horizontal Bar */}
                  <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${barColor}`}
                      style={{ width: `${Math.min(score, 100)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Column: Compliance Summary & Most Defective */}
        <div className="space-y-6">
          {/* Answer Breakdown */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-2xs space-y-3">
            <h2 className="text-sm font-bold text-slate-900">
              Soru Karşılama Oranları
            </h2>

            <div className="space-y-2.5 text-xs">
              <div>
                <div className="flex justify-between mb-1">
                  <span className="text-slate-700 font-medium">Karşılıyor (100 Puan)</span>
                  <span className="font-mono font-semibold text-emerald-700">
                    %{stats.complianceBreakdown.karsiliyorPercent}
                  </span>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-2">
                  <div
                    className="bg-emerald-600 h-2 rounded-full"
                    style={{ width: `${stats.complianceBreakdown.karsiliyorPercent}%` }}
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between mb-1">
                  <span className="text-slate-700 font-medium">Kısmen Karşılıyor (50 Puan)</span>
                  <span className="font-mono font-semibold text-amber-700">
                    %{stats.complianceBreakdown.kismenPercent}
                  </span>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-2">
                  <div
                    className="bg-amber-500 h-2 rounded-full"
                    style={{ width: `${stats.complianceBreakdown.kismenPercent}%` }}
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between mb-1">
                  <span className="text-slate-700 font-medium">Karşılamıyor (0 Puan)</span>
                  <span className="font-mono font-semibold text-rose-700">
                    %{stats.complianceBreakdown.karsilamiyorPercent}
                  </span>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-2">
                  <div
                    className="bg-rose-600 h-2 rounded-full"
                    style={{ width: `${stats.complianceBreakdown.karsilamiyorPercent}%` }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* En Çok Kusurlu Bölümler */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-2xs">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-bold text-slate-900">
                En Çok DİF Açılan Bölümler
              </h2>
              <button
                onClick={onNavigateToDif}
                className="text-xs text-sky-700 hover:text-sky-800 font-semibold"
              >
                DİF Takip →
              </button>
            </div>

            <div className="divide-y divide-slate-100 text-xs">
              {stats.mostDefectiveDepartments.map((dept, idx) => (
                <div key={idx} className="py-2.5 flex items-center justify-between">
                  <div>
                    <div className="font-medium text-slate-900">
                      {dept.departmentName}
                    </div>
                    <div className="text-[11px] text-slate-400">
                      {dept.primaryStandard}
                    </div>
                  </div>
                  <span className="px-2 py-0.5 font-mono tabular-nums font-bold text-rose-700 bg-rose-50 border border-rose-200 rounded">
                    {dept.difCount} DİF
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
