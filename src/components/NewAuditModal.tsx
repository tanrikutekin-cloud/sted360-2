import React, { useState } from 'react';
import { Department, User } from '../types';
import { X, Play, Building2, Calendar, UserCheck, ShieldCheck } from 'lucide-react';

interface NewAuditModalProps {
  isOpen: boolean;
  onClose: () => void;
  departments: Department[];
  staffList: User[];
  periods: string[];
  currentPeriod: string;
  onStartAudit: (deptId: string, auditType: 'RUTIN' | 'ODAKLI' | 'HABERSIZ' | 'TAKIP', period: string) => void;
}

export const NewAuditModal: React.FC<NewAuditModalProps> = ({
  isOpen,
  onClose,
  departments,
  staffList,
  periods,
  currentPeriod,
  onStartAudit
}) => {
  const [selectedDeptId, setSelectedDeptId] = useState(departments[0]?.id || 'dept-acil');
  const [selectedType, setSelectedType] = useState<'RUTIN' | 'ODAKLI' | 'HABERSIZ' | 'TAKIP'>('RUTIN');
  const [selectedPeriod, setSelectedPeriod] = useState(currentPeriod || periods[0]);

  if (!isOpen) return null;

  const selectedDept = departments.find((d) => d.id === selectedDeptId);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onStartAudit(selectedDeptId, selectedType, selectedPeriod);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-xl shadow-xl max-w-md w-full border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="px-5 py-4 bg-slate-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Building2 className="w-5 h-5 text-sky-400" />
            <h3 className="text-sm font-bold tracking-tight">Yeni İç Denetim Başlat</h3>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1 rounded-md transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4 text-xs">
          {/* Department Selection */}
          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              Denetlenecek Bölüm / Poliklinik *
            </label>
            <select
              value={selectedDeptId}
              onChange={(e) => setSelectedDeptId(e.target.value)}
              className="w-full border border-slate-300 rounded-lg p-2.5 bg-white text-slate-900 font-medium focus:outline-none focus:ring-2 focus:ring-sky-600 text-xs"
            >
              {departments.map((dept) => (
                <option key={dept.id} value={dept.id}>
                  {dept.name} ({dept.code}) - Risk: {dept.riskCategory}
                </option>
              ))}
            </select>
            {selectedDept && (
              <div className="mt-1 text-[11px] text-slate-500">
                Sorumlu: <strong className="text-slate-700">{selectedDept.headUserName}</strong>
              </div>
            )}
          </div>

          {/* Period Selection */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Denetim Dönemi *
              </label>
              <select
                value={selectedPeriod}
                onChange={(e) => setSelectedPeriod(e.target.value)}
                className="w-full border border-slate-300 rounded-lg p-2 bg-white text-slate-900 text-xs focus:outline-none focus:ring-2 focus:ring-sky-600"
              >
                {periods.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Ziyaret Türü *
              </label>
              <select
                value={selectedType}
                onChange={(e) => setSelectedType(e.target.value as any)}
                className="w-full border border-slate-300 rounded-lg p-2 bg-white text-slate-900 text-xs focus:outline-none focus:ring-2 focus:ring-sky-600"
              >
                <option value="RUTIN">Rutin Dönemsel</option>
                <option value="ODAKLI">Odaklı / Hedefe Yönelik</option>
                <option value="HABERSIZ">Habersiz Saha Ziyareti</option>
                <option value="TAKIP">DİF Takip / Doğrulama</option>
              </select>
            </div>
          </div>

          {/* Info Card */}
          <div className="p-3 bg-sky-50 border border-sky-100 rounded-lg text-sky-800 text-[11px] space-y-1">
            <div className="font-semibold flex items-center gap-1.5 text-sky-900">
              <ShieldCheck className="w-3.5 h-3.5 text-sky-600" />
              SKS v6 Standartları Otomatik Yüklenecek
            </div>
            <div>
              Seçilen birime ait sorular (Karşılıyor: 100, Kısmen: 50, Karşılamıyor: 0) anlık başarı hesaplama algoritması ile matriste açılacaktır.
            </div>
          </div>

          {/* Footer Action */}
          <div className="pt-2 border-t border-slate-200 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-2 text-slate-600 hover:bg-slate-100 rounded-lg transition-colors font-medium cursor-pointer"
            >
              Vazgeç
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-sky-600 hover:bg-sky-700 text-white rounded-lg font-bold shadow-sm transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>Denetime Başla</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
