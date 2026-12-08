import React, { useState } from 'react';
import { DifRecord, DifStatus, DifPriority } from '../types';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Filter,
  Search,
  ArrowRight,
  ShieldAlert,
  Calendar,
  UserCheck
} from 'lucide-react';

interface DifManagementViewProps {
  difs: DifRecord[];
  onUpdateDifStatus: (id: string, status: DifStatus, resolutionNotes?: string) => void;
  onNavigateToAudit: (deptId?: string) => void;
}

export const DifManagementView: React.FC<DifManagementViewProps> = ({
  difs,
  onUpdateDifStatus,
  onNavigateToAudit
}) => {
  const [selectedStatus, setSelectedStatus] = useState<string>('ALL');
  const [selectedPriority, setSelectedPriority] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [resolvingDifId, setResolvingDifId] = useState<string | null>(null);
  const [resolutionNoteInput, setResolutionNoteInput] = useState('');

  // Filtering
  const filteredDifs = difs.filter((dif) => {
    if (selectedStatus !== 'ALL' && dif.status !== selectedStatus) return false;
    if (selectedPriority !== 'ALL' && dif.priority !== selectedPriority) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchText =
        `${dif.difNumber} ${dif.departmentName} ${dif.standardCode} ${dif.nonConformityDescription} ${dif.assignedUserName}`.toLowerCase();
      if (!matchText.includes(q)) return false;
    }
    return true;
  });

  const getPriorityBadge = (p: DifPriority) => {
    switch (p) {
      case 'KRITIK':
        return 'text-rose-700 bg-rose-50 border-rose-200';
      case 'YUKSEK':
        return 'text-amber-700 bg-amber-50 border-amber-200';
      case 'ORTA':
        return 'text-blue-700 bg-blue-50 border-blue-200';
      default:
        return 'text-slate-700 bg-slate-50 border-slate-200';
    }
  };

  const getStatusBadge = (s: DifStatus) => {
    switch (s) {
      case 'ACIK':
        return 'text-rose-700 bg-rose-50 border-rose-200';
      case 'INCELEMEDE':
        return 'text-amber-700 bg-amber-50 border-amber-200';
      case 'AKSIYON_ALINDI':
        return 'text-sky-700 bg-sky-50 border-sky-200';
      case 'DOGRULANDI_KAPATILDI':
        return 'text-emerald-700 bg-emerald-50 border-emerald-200';
      default:
        return 'text-slate-700 bg-slate-50 border-slate-200';
    }
  };

  const handleOpenResolveModal = (dif: DifRecord) => {
    setResolvingDifId(dif.id);
    setResolutionNoteInput(dif.resolutionNotes || '');
  };

  const handleConfirmResolve = (newStatus: DifStatus) => {
    if (resolvingDifId) {
      onUpdateDifStatus(resolvingDifId, newStatus, resolutionNoteInput);
      setResolvingDifId(null);
      setResolutionNoteInput('');
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-slate-900">
            Düzeltici İyileştirici Faaliyet (DİF) Takip Modülü
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Denetimlerde "Karşılamıyor" olarak puanlanan standart kusurları ve aksiyon süreçleri
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => onNavigateToAudit()}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <span>Denetim Matrisine Git</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        {/* Search */}
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="DİF No, bölüm, standart veya sorumlu personel ara..."
            className="w-full pl-9 pr-4 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-600"
          />
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1 text-xs">
            <span className="text-slate-500">Durum:</span>
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="bg-slate-50 border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs text-slate-800"
            >
              <option value="ALL">Tüm Durumlar ({difs.length})</option>
              <option value="ACIK">Açık</option>
              <option value="INCELEMEDE">İncelemede</option>
              <option value="AKSIYON_ALINDI">Aksiyon Alındı</option>
              <option value="DOGRULANDI_KAPATILDI">Doğrulandı / Kapatıldı</option>
            </select>
          </div>

          <div className="flex items-center gap-1 text-xs">
            <span className="text-slate-500">Öncelik:</span>
            <select
              value={selectedPriority}
              onChange={(e) => setSelectedPriority(e.target.value)}
              className="bg-slate-50 border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs text-slate-800"
            >
              <option value="ALL">Tüm Öncelikler</option>
              <option value="KRITIK">Kritik Risk</option>
              <option value="YUKSEK">Yüksek</option>
              <option value="ORTA">Orta</option>
            </select>
          </div>
        </div>
      </div>

      {/* DİF Cards List */}
      <div className="space-y-4">
        {filteredDifs.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-xl p-12 text-center text-slate-500">
            <CheckCircle2 className="w-8 h-8 text-emerald-600 mx-auto mb-2 opacity-80" />
            <div className="text-sm font-semibold text-slate-800">Seçili kriterde DİF kaydı bulunamadı</div>
            <div className="text-xs text-slate-400 mt-1">Filtreleri sıfırlayabilir veya denetim sayfasından yeni kusur kaydı açabilirsiniz.</div>
          </div>
        ) : (
          filteredDifs.map((dif) => {
            const isResolved = dif.status === 'DOGRULANDI_KAPATILDI';

            return (
              <div
                key={dif.id}
                className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs transition-shadow hover:shadow-sm"
              >
                <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                  {/* Left Column: Metadata & Descriptions */}
                  <div className="space-y-3 flex-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="font-mono font-bold text-slate-900 bg-slate-100 px-2 py-0.5 rounded text-[11px]">
                        {dif.difNumber}
                      </span>
                      <span className="font-mono text-slate-500">{dif.standardCode}</span>
                      <span className="text-slate-400">·</span>
                      <span className="font-semibold text-slate-800">{dif.departmentName}</span>
                      <span className="text-slate-400">·</span>
                      <span className={`px-2 py-0.5 rounded border text-[11px] font-semibold ${getPriorityBadge(dif.priority)}`}>
                        {dif.priority} ÖNCELİK
                      </span>
                      <span className={`px-2 py-0.5 rounded border text-[11px] font-semibold ${getStatusBadge(dif.status)}`}>
                        {dif.status === 'ACIK' ? 'AÇIK' : dif.status === 'INCELEMEDE' ? 'İNCELEMEDE' : dif.status === 'AKSIYON_ALINDI' ? 'AKSİYON ALINDI' : 'KAPATILDI'}
                      </span>
                    </div>

                    {/* Non-Conformity Description */}
                    <div>
                      <div className="text-xs font-bold text-slate-700">
                        Kusur / Uygunsuzluk Tanımı:
                      </div>
                      <p className="text-xs text-slate-800 mt-0.5 bg-rose-50/50 p-2.5 rounded-lg border border-rose-100">
                        {dif.nonConformityDescription}
                      </p>
                    </div>

                    {/* Action Plan */}
                    <div>
                      <div className="text-xs font-bold text-slate-700">
                        Düzeltici İyileştirici Aksiyon Planı:
                      </div>
                      <p className="text-xs text-slate-800 mt-0.5 bg-slate-50 p-2.5 rounded-lg border border-slate-200">
                        {dif.actionPlan}
                      </p>
                    </div>

                    {dif.resolutionNotes && (
                      <div className="text-xs text-emerald-800 bg-emerald-50 p-2.5 rounded-lg border border-emerald-200">
                        <strong>Kapanış / Doğrulama Notu:</strong> {dif.resolutionNotes}
                      </div>
                    )}

                    {/* Assigned Personnel & Deadlines */}
                    <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 pt-1">
                      <div className="flex items-center gap-1.5">
                        <UserCheck className="w-3.5 h-3.5 text-slate-400" />
                        <span>Sorumlu: <strong className="text-slate-700">{dif.assignedUserName}</strong> ({dif.assignedUserTitle})</span>
                      </div>
                      <div className="flex items-center gap-1.5 font-mono tabular-nums">
                        <Calendar className="w-3.5 h-3.5 text-slate-400" />
                        <span>Hedef Tarih: <strong className="text-slate-700">{dif.targetDate}</strong></span>
                      </div>
                      <div className="text-slate-400">
                        Açan: {dif.openedByUserName}
                      </div>
                    </div>
                  </div>

                  {/* Right Column: Status Transition Button */}
                  <div className="shrink-0 flex flex-col items-end gap-2">
                    <button
                      onClick={() => handleOpenResolveModal(dif)}
                      className="px-3.5 py-1.5 text-xs font-semibold text-sky-700 hover:text-sky-800 hover:bg-sky-50 border border-sky-300 rounded-lg transition-colors cursor-pointer"
                    >
                      Durum / Aksiyon Güncelle
                    </button>
                    {isResolved && (
                      <div className="text-[11px] text-emerald-700 font-semibold flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Doğrulandı ({dif.closedDate})</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Resolve / Status Change Modal */}
      {resolvingDifId && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-lg w-full border border-slate-200 p-6 space-y-4 animate-in fade-in">
            <h3 className="text-sm font-bold text-slate-900">
              DİF Durum ve Doğrulama Güncellemesi
            </h3>
            <p className="text-xs text-slate-500">
              Bu düzeltici faaliyet için alınan aksiyonları ve yerinde inceleme doğrulama notunu giriniz.
            </p>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Kapanış ve Doğrulama Notu
              </label>
              <textarea
                rows={3}
                value={resolutionNoteInput}
                onChange={(e) => setResolutionNoteInput(e.target.value)}
                placeholder="Örn: Yerinde inceleme yapıldı, yeni cihaz temin edildi ve kalibrasyonu tamamlandı..."
                className="w-full text-xs border border-slate-300 rounded-lg p-2.5 focus:outline-none focus:ring-2 focus:ring-sky-600"
              />
            </div>

            <div className="pt-2 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs">
              <button
                type="button"
                onClick={() => setResolvingDifId(null)}
                className="px-3 py-1.5 text-slate-600 hover:bg-slate-100 rounded-lg"
              >
                Vazgeç
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleConfirmResolve('AKSIYON_ALINDI')}
                  className="px-3 py-1.5 font-semibold bg-sky-100 text-sky-800 hover:bg-sky-200 rounded-lg"
                >
                  Aksiyon Alındı
                </button>
                <button
                  type="button"
                  onClick={() => handleConfirmResolve('DOGRULANDI_KAPATILDI')}
                  className="px-3 py-1.5 font-semibold bg-emerald-600 text-white hover:bg-emerald-700 rounded-lg"
                >
                  Doğrula & Kapat
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
