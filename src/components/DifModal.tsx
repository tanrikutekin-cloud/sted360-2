import React, { useState, useEffect } from 'react';
import { AuditQuestion, User, DifPriority } from '../types';
import { AlertTriangle, X, ShieldAlert, CheckCircle2 } from 'lucide-react';

interface DifModalProps {
  isOpen: boolean;
  onClose: () => void;
  question: AuditQuestion | null;
  departmentId: string;
  departmentName: string;
  staffList: User[];
  onSaveDif: (difData: {
    questionId: string;
    standardCode: string;
    departmentId: string;
    departmentName: string;
    nonConformityDescription: string;
    rootCauseAnalysis: string;
    actionPlan: string;
    assignedUserId: string;
    assignedUserName: string;
    assignedUserTitle: string;
    targetDate: string;
    priority: DifPriority;
  }) => void;
}

export const DifModal: React.FC<DifModalProps> = ({
  isOpen,
  onClose,
  question,
  departmentId,
  departmentName,
  staffList,
  onSaveDif
}) => {
  const [description, setDescription] = useState('');
  const [rootCause, setRootCause] = useState('');
  const [actionPlan, setActionPlan] = useState('');
  const [assignedUserId, setAssignedUserId] = useState('');
  const [targetDate, setTargetDate] = useState('');
  const [priority, setPriority] = useState<DifPriority>('YUKSEK');
  const [errorMsg, setErrorMsg] = useState('');

  // Auto pre-fill contextual non-conformity description based on selected question
  useEffect(() => {
    if (question) {
      setDescription(
        `${question.standardCode} referanslı standart denetiminde uygunsuzluk tespit edilmiştir: "${question.questionText}" maddesi yerinde incelenmiş olup gereklerin karşılanmadığı saptanmıştır.`
      );
      setRootCause('');
      setActionPlan('');

      // Default target date: 15 days from today
      const date = new Date();
      date.setDate(date.getDate() + 15);
      setTargetDate(date.toISOString().split('T')[0]);

      // Assign to department head or first matching staff
      const matchingStaff =
        staffList.find((s) => s.departmentId === departmentId) || staffList[0];
      if (matchingStaff) {
        setAssignedUserId(matchingStaff.id);
      }
      setErrorMsg('');
    }
  }, [question, departmentId, staffList]);

  if (!isOpen || !question) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!description.trim() || !actionPlan.trim() || !assignedUserId || !targetDate) {
      setErrorMsg('Lütfen uygunsuzluk tanımı, aksiyon planı, sorumlu ve hedef tarihi eksiksiz doldurunuz.');
      return;
    }

    const assignedUser = staffList.find((u) => u.id === assignedUserId);

    onSaveDif({
      questionId: question.id,
      standardCode: question.standardCode,
      departmentId,
      departmentName,
      nonConformityDescription: description,
      rootCauseAnalysis: rootCause,
      actionPlan,
      assignedUserId,
      assignedUserName: assignedUser?.name || 'Sorumlu Personel',
      assignedUserTitle: assignedUser?.title || 'Bölüm Yetkilisi',
      targetDate,
      priority
    });

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="px-6 py-4 bg-rose-50 border-b border-rose-100 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShieldAlert className="w-5 h-5 text-rose-700" />
            <div>
              <h3 className="text-sm font-bold text-rose-900">
                Otomatik DİF (Düzeltici İyileştirici Faaliyet) Kaydı
              </h3>
              <p className="text-xs text-rose-700 mt-0.5">
                "Karşılamıyor (0 Puan)" seçildiği için otomatik tetiklendi
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-700 p-1 rounded-md"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 text-xs">
          {errorMsg && (
            <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-xs">
              {errorMsg}
            </div>
          )}

          {/* Standard & Question Context Box */}
          <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg">
            <div className="flex items-center justify-between font-mono text-[11px] text-slate-500 mb-1">
              <span>STANDART KODU: {question.standardCode}</span>
              <span>BÖLÜM: {departmentName}</span>
            </div>
            <p className="text-slate-800 font-medium">
              {question.questionText}
            </p>
          </div>

          {/* Uygunsuzluk Tanımı */}
          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              Uygunsuzluk Tanımı (Bulgu Detayı) *
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full border border-slate-300 rounded-lg p-2.5 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-rose-500"
              placeholder="Denetimde görülen spesifik eksikliği açıklayınız..."
            />
          </div>

          {/* Kök Neden Analizi */}
          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              Kök Neden Analizi (Balık Kılçığı / 5 Neden Metodu)
            </label>
            <textarea
              rows={2}
              value={rootCause}
              onChange={(e) => setRootCause(e.target.value)}
              className="w-full border border-slate-300 rounded-lg p-2.5 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-500"
              placeholder="Uygunsuzluğun temel kaynağı (Eğitim eksikliği, süreç açığı, malzeme yetersizliği vb.)..."
            />
          </div>

          {/* Aksiyon Planı */}
          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              Düzeltici / İyileştirici Aksiyon Planı *
            </label>
            <textarea
              rows={3}
              value={actionPlan}
              onChange={(e) => setActionPlan(e.target.value)}
              className="w-full border border-slate-300 rounded-lg p-2.5 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-500"
              placeholder="Alınacak somut tedbirler, yapılacak revizyonlar veya eğitim planı..."
            />
          </div>

          {/* 3-Column Inputs: Sorumlu, Hedef Tarih, Öncelik */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {/* Sorumlu Personel */}
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Sorumlu Personel *
              </label>
              <select
                value={assignedUserId}
                onChange={(e) => setAssignedUserId(e.target.value)}
                className="w-full border border-slate-300 rounded-lg p-2 text-xs bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-500"
              >
                {staffList.map((user) => (
                  <option key={user.id} value={user.id}>
                    {user.name} ({user.title})
                  </option>
                ))}
              </select>
            </div>

            {/* Hedef Tamamlanma Tarihi */}
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Hedef Tamamlanma Tarihi *
              </label>
              <input
                type="date"
                value={targetDate}
                onChange={(e) => setTargetDate(e.target.value)}
                className="w-full border border-slate-300 rounded-lg p-2 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-500 font-mono"
              />
            </div>

            {/* Öncelik Seviyesi */}
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                Öncelik Seviyesi *
              </label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as DifPriority)}
                className="w-full border border-slate-300 rounded-lg p-2 text-xs bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-500"
              >
                <option value="KRITIK">Kritik (Hasta Hayatı / Yüksek Risk)</option>
                <option value="YUKSEK">Yüksek Öncelik</option>
                <option value="ORTA">Orta Öncelik</option>
                <option value="DUSUK">Düşük / Rutin Takip</option>
              </select>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="mt-6 pt-4 border-t border-slate-200 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
            >
              İptal
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-xs font-semibold text-white bg-rose-700 hover:bg-rose-800 rounded-lg shadow-sm transition-colors cursor-pointer flex items-center gap-1.5"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>DİF Kaydını Başlat ve Sorumluya Ata</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
