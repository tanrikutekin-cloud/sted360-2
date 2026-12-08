import React, { useState } from 'react';
import {
  AuditQuestion,
  Department,
  StandardType,
  UserRole
} from '../types';
import {
  Plus,
  Trash2,
  Edit2,
  Search,
  Filter,
  ShieldAlert,
  CheckCircle2,
  BookOpen,
  X
} from 'lucide-react';

interface QuestionBankViewProps {
  questions: AuditQuestion[];
  departments: Department[];
  userRole: UserRole;
  onAddQuestion: (questionData: Omit<AuditQuestion, 'id' | 'createdAt' | 'updatedAt' | 'isActive'>) => void;
  onUpdateQuestion: (id: string, questionData: Partial<AuditQuestion>) => void;
  onDeleteQuestion: (id: string) => void;
}

export const QuestionBankView: React.FC<QuestionBankViewProps> = ({
  questions,
  departments,
  userRole,
  onAddQuestion,
  onUpdateQuestion,
  onDeleteQuestion
}) => {
  const isAuthorized = userRole === 'ADMIN';

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDeptFilter, setSelectedDeptFilter] = useState('ALL');
  const [selectedStandardFilter, setSelectedStandardFilter] = useState('ALL');

  // Modal State for Add / Edit
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingQuestionId, setEditingQuestionId] = useState<string | null>(null);

  // Form Fields
  const [formDeptId, setFormDeptId] = useState(departments[0]?.id || 'dept-acil');
  const [formStandardType, setFormStandardType] = useState<StandardType>('SKS');
  const [formStandardCode, setFormStandardCode] = useState('');
  const [formDimension, setFormDimension] = useState('');
  const [formQuestionText, setFormQuestionText] = useState('');
  const [formGuidanceText, setFormGuidanceText] = useState('');
  const [formWeight, setFormWeight] = useState(1);
  const [formError, setFormError] = useState('');

  // Filtering
  const filteredQuestions = questions.filter((q) => {
    if (selectedDeptFilter !== 'ALL' && q.departmentId !== selectedDeptFilter) return false;
    if (selectedStandardFilter !== 'ALL' && q.standardType !== selectedStandardFilter) return false;
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      const combined = `${q.standardCode} ${q.questionText} ${q.dimension}`.toLowerCase();
      if (!combined.includes(query)) return false;
    }
    return true;
  });

  const handleOpenAddModal = () => {
    setEditingQuestionId(null);
    setFormDeptId(departments[0]?.id || 'dept-acil');
    setFormStandardType('SKS');
    setFormStandardCode('SKS.GENEL.01');
    setFormDimension('Hasta Güvenliği');
    setFormQuestionText('');
    setFormGuidanceText('');
    setFormWeight(1);
    setFormError('');
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (q: AuditQuestion) => {
    setEditingQuestionId(q.id);
    setFormDeptId(q.departmentId);
    setFormStandardType(q.standardType);
    setFormStandardCode(q.standardCode);
    setFormDimension(q.dimension);
    setFormQuestionText(q.questionText);
    setFormGuidanceText(q.guidanceText);
    setFormWeight(q.weight);
    setFormError('');
    setIsModalOpen(true);
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formStandardCode.trim() || !formQuestionText.trim()) {
      setFormError('Standart kodu ve soru metni zorunludur.');
      return;
    }

    if (editingQuestionId) {
      onUpdateQuestion(editingQuestionId, {
        departmentId: formDeptId,
        standardType: formStandardType,
        standardCode: formStandardCode.trim(),
        dimension: formDimension.trim() || 'Genel Kalite Standardı',
        questionText: formQuestionText.trim(),
        guidanceText: formGuidanceText.trim(),
        weight: formWeight
      });
    } else {
      onAddQuestion({
        departmentId: formDeptId,
        standardType: formStandardType,
        standardCode: formStandardCode.trim(),
        dimension: formDimension.trim() || 'Genel Kalite Standardı',
        questionText: formQuestionText.trim(),
        guidanceText: formGuidanceText.trim(),
        weight: formWeight
      });
    }

    setIsModalOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-slate-900">
            SKS Soru Bankası ve Sabitler Yönetimi
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Sağlık Bakanlığı SKS v6, TUSKA İndikatörleri, ISO 9001 ve ISO 27001 Referanslı Denetim Parametreleri
          </p>
        </div>

        <div>
          {isAuthorized ? (
            <button
              onClick={handleOpenAddModal}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-sky-700 hover:bg-sky-800 rounded-lg shadow-sm transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Yeni Soru / Standart Ekle</span>
            </button>
          ) : (
            <div className="text-xs text-amber-800 bg-amber-50 border border-amber-200 px-3 py-1.5 rounded-lg flex items-center gap-1.5">
              <ShieldAlert className="w-4 h-4 text-amber-600" />
              <span>Soru düzenleme yalnızca "Admin (Kalite)" rolüne açıktır.</span>
            </div>
          )}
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
            placeholder="Standart kodu (örn: EN.FR.01, SKS.ACIL), soru metni veya boyut ara..."
            className="w-full pl-9 pr-4 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-600"
          />
          <div className="mt-1.5 flex items-center gap-1.5 text-[11px] text-slate-500">
            <span>Örnek arama:</span>
            <button
              type="button"
              onClick={() => setSearchQuery('EN.FR.01')}
              className="text-sky-700 hover:underline font-semibold bg-sky-50 px-1.5 py-0.5 rounded border border-sky-200 cursor-pointer"
            >
              EN.FR.01 El Hijyeni Formu
            </button>
            <button
              type="button"
              onClick={() => setSearchQuery('5 Endikasyon')}
              className="text-slate-600 hover:underline bg-slate-100 px-1.5 py-0.5 rounded cursor-pointer"
            >
              5 Endikasyon
            </button>
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="text-rose-600 hover:underline ml-1 cursor-pointer"
              >
                Temizle
              </button>
            )}
          </div>
        </div>

        {/* Department Filter */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1 text-xs">
            <span className="text-slate-500">Bölüm:</span>
            <select
              value={selectedDeptFilter}
              onChange={(e) => setSelectedDeptFilter(e.target.value)}
              className="bg-slate-50 border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs text-slate-800"
            >
              <option value="ALL">Tüm Bölümler</option>
              {departments.map((dept) => (
                <option key={dept.id} value={dept.id}>
                  {dept.name}
                </option>
              ))}
            </select>
          </div>

          {/* Standard Type Filter */}
          <div className="flex items-center gap-1 text-xs">
            <span className="text-slate-500">Standart:</span>
            <select
              value={selectedStandardFilter}
              onChange={(e) => setSelectedStandardFilter(e.target.value)}
              className="bg-slate-50 border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs text-slate-800"
            >
              <option value="ALL">Tüm Standartlar</option>
              <option value="SKS">Sağlıkta Kalite Standartları (SKS v6)</option>
              <option value="TUSKA">TUSKA Klinik İndikatörler</option>
              <option value="ISO_9001">ISO 9001:2015 KYS</option>
              <option value="ISO_27001">ISO 27001 Bilgi Güvenliği</option>
            </select>
          </div>
        </div>
      </div>

      {/* Questions Table */}
      <div className="bg-white border border-slate-200 rounded-xl shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50 text-slate-600 uppercase border-b border-slate-200 text-[11px]">
              <tr>
                <th className="py-3 px-4">Standart Kodu & Tür</th>
                <th className="py-3 px-4">İlişkili Bölüm</th>
                <th className="py-3 px-4">Kalite Boyutu</th>
                <th className="py-3 px-4">Soru Metni ve Denetim Rehberi</th>
                <th className="py-3 px-4 text-center">Ağırlık</th>
                <th className="py-3 px-4 text-right">İşlemler</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredQuestions.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-400">
                    Arama kriterine uygun soru bulunamadı.
                  </td>
                </tr>
              ) : (
                filteredQuestions.map((q) => {
                  const dept = departments.find((d) => d.id === q.departmentId);

                  return (
                    <tr key={q.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3.5 px-4 font-mono">
                        <span className="font-bold text-slate-900 block">{q.standardCode}</span>
                        <span className="text-[10px] text-sky-700 font-semibold">{q.standardType}</span>
                      </td>

                      <td className="py-3.5 px-4 text-slate-700 font-medium">
                        {dept?.name || 'Tüm Bölümler'}
                      </td>

                      <td className="py-3.5 px-4 text-slate-600">
                        {q.dimension}
                      </td>

                      <td className="py-3.5 px-4 text-slate-800 max-w-md">
                        <div className="font-medium">{q.questionText}</div>
                        {q.guidanceText && (
                          <div className="text-[11px] text-slate-500 mt-1 italic">
                            Rehber: {q.guidanceText}
                          </div>
                        )}
                      </td>

                      <td className="py-3.5 px-4 text-center font-mono tabular-nums">
                        {q.weight}x
                      </td>

                      <td className="py-3.5 px-4 text-right">
                        {isAuthorized ? (
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              onClick={() => handleOpenEditModal(q)}
                              className="p-1.5 text-slate-500 hover:text-sky-700 hover:bg-slate-100 rounded-md transition-colors"
                              title="Soruyu Düzenle"
                            >
                              <Edit2 className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => {
                                if (window.confirm(`"${q.standardCode}" kodlu soruyu silmek istediğinize emin misiniz?`)) {
                                  onDeleteQuestion(q.id);
                                }
                              }}
                              className="p-1.5 text-slate-400 hover:text-rose-700 hover:bg-rose-50 rounded-md transition-colors"
                              title="Soruyu Sil"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        ) : (
                          <span className="text-slate-400 text-[11px]">Salt Okunur</span>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Question Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-xl w-full border border-slate-200 overflow-hidden animate-in fade-in">
            <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900">
                {editingQuestionId ? 'Denetim Sorusunu Düzenle' : 'Yeni SKS / TUSKA / ISO Sorusu Ekle'}
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-slate-700 p-1 rounded-md"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleFormSubmit} className="p-6 space-y-4 text-xs">
              {formError && (
                <div className="p-2.5 bg-rose-50 border border-rose-200 text-rose-800 rounded-lg">
                  {formError}
                </div>
              )}

              {/* Standard Type & Code */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Standart Türü *
                  </label>
                  <select
                    value={formStandardType}
                    onChange={(e) => setFormStandardType(e.target.value as StandardType)}
                    className="w-full border border-slate-300 rounded-lg p-2 bg-white text-slate-900"
                  >
                    <option value="SKS">SKS (Sağlıkta Kalite Standartları)</option>
                    <option value="TUSKA">TUSKA İndikatörleri</option>
                    <option value="ISO_9001">ISO 9001:2015 KYS</option>
                    <option value="ISO_27001">ISO 27001 Bilgi Güvenliği</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Standart Kodu * (Örn: SKS.ACIL.01.02)
                  </label>
                  <input
                    type="text"
                    value={formStandardCode}
                    onChange={(e) => setFormStandardCode(e.target.value)}
                    placeholder="SKS.ACIL.01.01"
                    className="w-full border border-slate-300 rounded-lg p-2 font-mono text-slate-900"
                  />
                </div>
              </div>

              {/* Department & Dimension */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    İlişkili Bölüm / Poliklinik *
                  </label>
                  <select
                    value={formDeptId}
                    onChange={(e) => setFormDeptId(e.target.value)}
                    className="w-full border border-slate-300 rounded-lg p-2 bg-white text-slate-900"
                  >
                    {departments.map((dept) => (
                      <option key={dept.id} value={dept.id}>
                        {dept.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Kalite Boyutu *
                  </label>
                  <input
                    type="text"
                    value={formDimension}
                    onChange={(e) => setFormDimension(e.target.value)}
                    placeholder="Hasta Güvenliği / Enfeksiyon / vb."
                    className="w-full border border-slate-300 rounded-lg p-2 text-slate-900"
                  />
                </div>
              </div>

              {/* Soru Metni */}
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Denetim Soru Metni *
                </label>
                <textarea
                  rows={3}
                  value={formQuestionText}
                  onChange={(e) => setFormQuestionText(e.target.value)}
                  placeholder="Denetlenecek parametreyi net ve açık şekilde yazınız..."
                  className="w-full border border-slate-300 rounded-lg p-2.5 text-slate-900"
                />
              </div>

              {/* Rehber / Kanıt */}
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Denetim Rehberi / Aranan Kanıt Dokümanı
                </label>
                <textarea
                  rows={2}
                  value={formGuidanceText}
                  onChange={(e) => setFormGuidanceText(e.target.value)}
                  placeholder="Denetçinin sahada arayacağı tutanak, dosya veya gözlem kriteri..."
                  className="w-full border border-slate-300 rounded-lg p-2.5 text-slate-900"
                />
              </div>

              <div className="pt-3 border-t border-slate-200 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-lg"
                >
                  Vazgeç
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 font-bold text-white bg-sky-700 hover:bg-sky-800 rounded-lg shadow-sm"
                >
                  {editingQuestionId ? 'Güncellemeyi Kaydet' : 'Soruyu Soru Bankasına Ekle'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
