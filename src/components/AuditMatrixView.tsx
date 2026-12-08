import React, { useState, useEffect, useMemo } from 'react';
import {
  Department,
  AuditQuestion,
  AuditAnswer,
  AnswerChoice,
  User,
  DifPriority
} from '../types';
import { DifModal } from './DifModal';
import {
  CheckCircle,
  HelpCircle,
  XCircle,
  AlertCircle,
  Send,
  Building2,
  FileCheck2,
  Sparkles,
  RotateCcw
} from 'lucide-react';

interface AuditMatrixViewProps {
  departments: Department[];
  allQuestions: AuditQuestion[];
  staffList: User[];
  defaultDepartmentId?: string;
  onSaveAudit: (auditData: {
    departmentId: string;
    departmentName: string;
    period: string;
    auditType: 'RUTIN' | 'ODAKLI' | 'HABERSIZ' | 'TAKIP';
    answers: AuditAnswer[];
    summaryNotes: string;
  }) => void;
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

export const AuditMatrixView: React.FC<AuditMatrixViewProps> = ({
  departments,
  allQuestions,
  staffList,
  defaultDepartmentId,
  onSaveAudit,
  onSaveDif
}) => {
  const [selectedDeptId, setSelectedDeptId] = useState<string>(
    defaultDepartmentId || departments[0]?.id || 'dept-acil'
  );
  const [auditType, setAuditType] = useState<'RUTIN' | 'ODAKLI' | 'HABERSIZ' | 'TAKIP'>('RUTIN');
  const [summaryNotes, setSummaryNotes] = useState('');

  // Per-question answers map: { [questionId]: { choice, score, auditorNotes } }
  const [answersState, setAnswersState] = useState<Record<string, AuditAnswer>>({});

  // Auto DİF Modal state
  const [isDifModalOpen, setIsDifModalOpen] = useState(false);
  const [activeQuestionForDif, setActiveQuestionForDif] = useState<AuditQuestion | null>(null);

  // Success notification banner
  const [submittedSuccess, setSubmittedSuccess] = useState(false);

  // Synchronize when defaultDepartmentId prop changes
  useEffect(() => {
    if (defaultDepartmentId) {
      setSelectedDeptId(defaultDepartmentId);
    }
  }, [defaultDepartmentId]);

  const selectedDept = departments.find((d) => d.id === selectedDeptId);

  // Filter questions for the selected department
  const currentQuestions = useMemo(() => {
    return allQuestions.filter(
      (q) => q.departmentId === selectedDeptId || q.departmentId === 'ALL'
    );
  }, [allQuestions, selectedDeptId]);

  // Reset/initialize answers when department changes
  useEffect(() => {
    const initialAnswers: Record<string, AuditAnswer> = {};
    currentQuestions.forEach((q) => {
      initialAnswers[q.id] = {
        questionId: q.id,
        standardCode: q.standardCode,
        choice: null,
        score: null,
        auditorNotes: ''
      };
    });
    setAnswersState(initialAnswers);
    setSubmittedSuccess(false);
  }, [selectedDeptId, currentQuestions]);

  const handleSelectChoice = (question: AuditQuestion, choice: AnswerChoice) => {
    let score = 0;
    if (choice === 'KARSI_LIYOR') score = 100;
    else if (choice === 'KISMEN') score = 50;
    else if (choice === 'KARSILAMIYOR') score = 0;

    setAnswersState((prev) => ({
      ...prev,
      [question.id]: {
        ...(prev[question.id] || { questionId: question.id, standardCode: question.standardCode }),
        choice,
        score: score as 100 | 50 | 0
      }
    }));

    // Trigger DİF modal when "Karşılamıyor" is clicked
    if (choice === 'KARSILAMIYOR') {
      setActiveQuestionForDif(question);
      setIsDifModalOpen(true);
    }
  };

  const handleUpdateNotes = (questionId: string, notes: string) => {
    setAnswersState((prev) => ({
      ...prev,
      [questionId]: {
        ...prev[questionId],
        auditorNotes: notes
      }
    }));
  };

  // Dynamic success rate calculation
  const totalQuestions = currentQuestions.length;
  const answeredCount = Object.values(answersState).filter((a) => a.choice !== null).length;
  const totalScoreEarned = Object.values(answersState).reduce(
    (acc, curr) => acc + (curr.score || 0),
    0
  );
  const maxPossibleScore = totalQuestions * 100;
  const currentSuccessRate =
    maxPossibleScore > 0
      ? Math.round((totalScoreEarned / maxPossibleScore) * 1000) / 10
      : 0;

  const scoreBadgeColor =
    currentSuccessRate >= 85
      ? 'text-emerald-700 bg-emerald-50 border-emerald-300'
      : currentSuccessRate >= 70
      ? 'text-amber-700 bg-amber-50 border-amber-300'
      : 'text-rose-700 bg-rose-50 border-rose-300';

  const handleFinalSubmit = () => {
    const answersList: AuditAnswer[] = currentQuestions.map((q) => {
      return (
        answersState[q.id] || {
          questionId: q.id,
          standardCode: q.standardCode,
          choice: null,
          score: 0,
          auditorNotes: ''
        }
      );
    });

    onSaveAudit({
      departmentId: selectedDeptId,
      departmentName: selectedDept?.name || 'Seçili Bölüm',
      period: '2026/Çeyrek 3',
      auditType,
      answers: answersList,
      summaryNotes
    });

    setSubmittedSuccess(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="space-y-5">
      {/* Top Bar: Clean Department Selector & Real-Time Score */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex-1 space-y-1">
            <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
              Denetlenen Bölüm / Poliklinik
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <select
                value={selectedDeptId}
                onChange={(e) => setSelectedDeptId(e.target.value)}
                className="text-sm font-bold bg-slate-50 border border-slate-300 rounded-lg px-3 py-2 text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-600"
              >
                {departments.map((dept) => (
                  <option key={dept.id} value={dept.id}>
                    {dept.name} ({dept.code})
                  </option>
                ))}
              </select>

              <select
                value={auditType}
                onChange={(e) => setAuditType(e.target.value as any)}
                className="text-xs font-medium bg-white border border-slate-300 rounded-lg px-2.5 py-2 text-slate-700"
              >
                <option value="RUTIN">Rutin Denetim</option>
                <option value="ODAKLI">Odaklı Denetim</option>
                <option value="HABERSIZ">Habersiz Ziyaret</option>
                <option value="TAKIP">Takip Denetimi</option>
              </select>
            </div>
          </div>

          {/* Anlık Başarı Puanı Display */}
          <div className="flex items-center gap-3 bg-slate-50 border border-slate-200 p-2.5 rounded-xl">
            <div className="text-right">
              <div className="text-[10px] uppercase font-bold text-slate-500">
                Anlık Başarı Skoru
              </div>
              <div className="text-2xl font-bold font-mono tabular-nums text-slate-900">
                %{currentSuccessRate}
              </div>
              <div className="text-[10px] text-slate-500 font-mono">
                {answeredCount}/{totalQuestions} cevaplandı
              </div>
            </div>

            <div className={`px-2.5 py-2 rounded-lg border text-xs font-bold text-center ${scoreBadgeColor}`}>
              {currentSuccessRate >= 85
                ? 'UYGUN'
                : currentSuccessRate >= 70
                ? 'ŞARTLI'
                : 'RİSKLİ'}
            </div>
          </div>
        </div>

        {/* Live progress indicator */}
        <div className="w-full bg-slate-100 rounded-full h-1.5 mt-3 overflow-hidden">
          <div
            className="bg-sky-600 h-1.5 rounded-full transition-all duration-300"
            style={{
              width: `${Math.round((answeredCount / (totalQuestions || 1)) * 100)}%`
            }}
          />
        </div>
      </div>

      {submittedSuccess && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 flex items-center justify-between text-xs animate-in fade-in">
          <div className="flex items-center gap-2">
            <FileCheck2 className="w-5 h-5 text-emerald-600" />
            <div>
              <div className="font-bold">Denetim Başarıyla Tamamlandı ve Kaydedildi!</div>
              <div>Bölüm puanı güncellendi ve açık DİF'ler takip masasına aktarıldı.</div>
            </div>
          </div>
          <button
            onClick={() => setSubmittedSuccess(false)}
            className="text-emerald-700 underline font-medium hover:text-emerald-900"
          >
            Tamam
          </button>
        </div>
      )}

      {/* Questions List */}
      <div className="bg-white border border-slate-200 rounded-xl shadow-2xs divide-y divide-slate-100 overflow-hidden">
        {currentQuestions.map((q, index) => {
          const currentAnswer = answersState[q.id];
          const choice = currentAnswer?.choice;

          return (
            <div
              key={q.id}
              className={`p-4 transition-colors ${
                choice === 'KARSILAMIYOR'
                  ? 'bg-rose-50/40'
                  : choice === 'KARSI_LIYOR'
                  ? 'bg-emerald-50/20'
                  : choice === 'KISMEN'
                  ? 'bg-amber-50/20'
                  : ''
              }`}
            >
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                {/* Question Info */}
                <div className="flex-1 space-y-1.5">
                  <div className="flex items-center gap-2 text-xs">
                    <span className="font-mono font-bold text-slate-800 bg-slate-100 px-2 py-0.5 rounded text-[11px]">
                      {q.standardCode}
                    </span>
                    <span className="text-slate-400">·</span>
                    <span className="text-sky-700 font-semibold">{q.standardType}</span>
                    <span className="text-slate-400">·</span>
                    <span className="text-slate-500">{q.dimension}</span>
                  </div>

                  <p className="text-xs font-semibold text-slate-900 leading-snug">
                    <span className="text-slate-400 font-mono mr-1">{index + 1}.</span>
                    {q.questionText}
                  </p>

                  {q.guidanceText && (
                    <p className="text-[11px] text-slate-500 italic">
                      Rehber: {q.guidanceText}
                    </p>
                  )}

                  {/* Auditor note input */}
                  <input
                    type="text"
                    value={currentAnswer?.auditorNotes || ''}
                    onChange={(e) => handleUpdateNotes(q.id, e.target.value)}
                    placeholder="Saha bulgusu / not..."
                    className="w-full text-xs text-slate-800 bg-slate-50/80 border border-slate-200 rounded px-2.5 py-1 focus:outline-none focus:ring-1 focus:ring-sky-500"
                  />
                </div>

                {/* 3 Action Buttons */}
                <div className="shrink-0 flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleSelectChoice(q, 'KARSI_LIYOR')}
                    className={`flex items-center gap-1 px-3 py-2 text-xs font-bold rounded-lg border transition-all cursor-pointer ${
                      choice === 'KARSI_LIYOR'
                        ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <CheckCircle className="w-3.5 h-3.5" />
                    <span>Karşılıyor (100)</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleSelectChoice(q, 'KISMEN')}
                    className={`flex items-center gap-1 px-3 py-2 text-xs font-bold rounded-lg border transition-all cursor-pointer ${
                      choice === 'KISMEN'
                        ? 'bg-amber-500 text-white border-amber-500 shadow-xs'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <AlertCircle className="w-3.5 h-3.5" />
                    <span>Kısmen (50)</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleSelectChoice(q, 'KARSILAMIYOR')}
                    className={`flex items-center gap-1 px-3 py-2 text-xs font-bold rounded-lg border transition-all cursor-pointer ${
                      choice === 'KARSILAMIYOR'
                        ? 'bg-rose-700 text-white border-rose-700 shadow-xs'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                    }`}
                    title="Otomatik DİF açar"
                  >
                    <XCircle className="w-3.5 h-3.5" />
                    <span>Karşılamıyor (0)</span>
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Completion Bar */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="w-full sm:w-2/3">
          <input
            type="text"
            value={summaryNotes}
            onChange={(e) => setSummaryNotes(e.target.value)}
            placeholder="Denetim kapanış özeti ve genel kanaat notu..."
            className="w-full text-xs border border-slate-200 rounded-lg p-2.5 focus:outline-none focus:ring-2 focus:ring-sky-600"
          />
        </div>

        <button
          type="button"
          onClick={handleFinalSubmit}
          disabled={answeredCount === 0}
          className="w-full sm:w-auto px-5 py-2.5 text-xs font-bold text-white bg-sky-600 hover:bg-sky-500 disabled:bg-slate-300 rounded-lg shadow-sm transition-all flex items-center justify-center gap-2 cursor-pointer"
        >
          <Send className="w-4 h-4" />
          <span>Denetimi Tamamla (%{currentSuccessRate})</span>
        </button>
      </div>

      {/* Auto DİF Modal Trigger */}
      <DifModal
        isOpen={isDifModalOpen}
        onClose={() => setIsDifModalOpen(false)}
        question={activeQuestionForDif}
        departmentId={selectedDeptId}
        departmentName={selectedDept?.name || 'Seçili Bölüm'}
        staffList={staffList}
        onSaveDif={onSaveDif}
      />
    </div>
  );
};
