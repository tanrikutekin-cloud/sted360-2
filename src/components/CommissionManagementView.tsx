import React, { useState } from 'react';
import {
  Department,
  User,
  AuditCommission,
  CommissionMember,
  CommissionRole,
  NotificationLog
} from '../types';
import {
  Users,
  Send,
  MessageSquare,
  Mail,
  Calendar,
  Clock,
  ShieldCheck,
  CheckCircle2,
  Phone,
  FileText,
  UserPlus,
  Trash2,
  Eye
} from 'lucide-react';

interface CommissionManagementViewProps {
  departments: Department[];
  staffList: User[];
  commissions: AuditCommission[];
  notifications: NotificationLog[];
  onCreateCommission: (data: {
    title: string;
    departmentId: string;
    departmentName: string;
    auditDate: string;
    auditTime: string;
    auditScope: string;
    members: CommissionMember[];
  }) => void;
}

export const CommissionManagementView: React.FC<CommissionManagementViewProps> = ({
  departments,
  staffList,
  commissions,
  notifications,
  onCreateCommission
}) => {
  // New Commission Form State
  const [selectedDeptId, setSelectedDeptId] = useState(departments[0]?.id || 'dept-acil');
  const [auditDate, setAuditDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 7);
    return d.toISOString().split('T')[0];
  });
  const [auditTime, setAuditTime] = useState('09:30');
  const [auditScope, setAuditScope] = useState(
    'Sağlıkta Kalite Standartları (SKS v6) Kapsamlı Saha Ziyareti, İlaç Yönetimi ve TUSKA Klinik İndikatörleri Denetimi'
  );

  // Members selection: Map of userId -> CommissionRole
  const [selectedMembers, setSelectedMembers] = useState<
    Array<{ userId: string; role: CommissionRole }>
  >([
    { userId: staffList[1]?.id || 'user-2', role: 'KOMISYON_BASKANI' },
    { userId: staffList[0]?.id || 'user-1', role: 'BAS_DENETCI' },
    { userId: staffList[6]?.id || 'user-7', role: 'DENETCI_UYE' },
    { userId: staffList[7]?.id || 'user-8', role: 'GOZLEMCI' }
  ]);

  const [activeTab, setActiveTab] = useState<'CREATE' | 'COMMISSIONS' | 'LOGS'>('CREATE');
  const [previewNotif, setPreviewNotif] = useState<NotificationLog | null>(null);
  const [dispatchSuccess, setDispatchSuccess] = useState(false);

  const selectedDept = departments.find((d) => d.id === selectedDeptId);

  const handleAddMemberSlot = () => {
    const available = staffList.find((s) => !selectedMembers.some((m) => m.userId === s.id));
    if (available) {
      setSelectedMembers((prev) => [...prev, { userId: available.id, role: 'DENETCI_UYE' }]);
    }
  };

  const handleRemoveMember = (index: number) => {
    setSelectedMembers((prev) => prev.filter((_, i) => i !== index));
  };

  const handleUpdateMemberUser = (index: number, userId: string) => {
    setSelectedMembers((prev) => {
      const copy = [...prev];
      copy[index].userId = userId;
      return copy;
    });
  };

  const handleUpdateMemberRole = (index: number, role: CommissionRole) => {
    setSelectedMembers((prev) => {
      const copy = [...prev];
      copy[index].role = role;
      return copy;
    });
  };

  const handleSubmitCommission = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedMembers.length === 0) {
      alert('Lütfen en az 1 komisyon üyesi seçiniz.');
      return;
    }

    const members: CommissionMember[] = selectedMembers.map((sm) => {
      const user = staffList.find((u) => u.id === sm.userId);
      return {
        userId: sm.userId,
        userName: user?.name || 'Yetkili Personel',
        userTitle: user?.title || 'Personel',
        userDepartment: user?.departmentName || 'Birim',
        role: sm.role,
        phone: user?.maskedPhone || '0530 *** ** 00',
        email: user?.maskedEmail || 'personel@hastane.saglik.gov.tr'
      };
    });

    onCreateCommission({
      title: `${auditDate} ${selectedDept?.name} SKS Denetim Heyeti`,
      departmentId: selectedDeptId,
      departmentName: selectedDept?.name || 'Seçili Bölüm',
      auditDate,
      auditTime,
      auditScope,
      members
    });

    setDispatchSuccess(true);
    setActiveTab('COMMISSIONS');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-slate-900">
            Denetim Komisyonu ve Otomatik Bildirim Sistemi (SMS & Mail)
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            İK personeli arasından komisyon teşkili ve onaylandığı anda SMS Gateway / Kurumsal E-Posta tetikleme altyapısı
          </p>
        </div>

        {/* Tab switcher */}
        <div className="flex items-center bg-slate-100 p-1 rounded-lg text-xs">
          <button
            onClick={() => setActiveTab('CREATE')}
            className={`px-3 py-1.5 rounded-md font-semibold transition-all ${
              activeTab === 'CREATE'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            + Komisyon Kur & Gönder
          </button>
          <button
            onClick={() => setActiveTab('COMMISSIONS')}
            className={`px-3 py-1.5 rounded-md font-semibold transition-all ${
              activeTab === 'COMMISSIONS'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Mevcut Heyetler ({commissions.length})
          </button>
          <button
            onClick={() => setActiveTab('LOGS')}
            className={`px-3 py-1.5 rounded-md font-semibold transition-all ${
              activeTab === 'LOGS'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Bildirim Günlüğü ({notifications.length})
          </button>
        </div>
      </div>

      {dispatchSuccess && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 text-xs flex items-center justify-between animate-in fade-in">
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
            <div>
              <div className="font-bold">Denetim Komisyonu Onaylandı ve Bildirimler Başarıyla İletildi!</div>
              <div>
                Tüm üyelere denetim tarihi, saati, bölüm ve rol bilgisi içeren SMS (Netgsm Gateway) ve kurumsal SMTP E-posta iletimi gerçekleştirildi.
              </div>
            </div>
          </div>
          <button
            onClick={() => setDispatchSuccess(false)}
            className="text-emerald-700 underline font-medium hover:text-emerald-900 ml-4"
          >
            Kapat
          </button>
        </div>
      )}

      {/* Tab 1: Create Commission Form */}
      {activeTab === 'CREATE' && (
        <form onSubmit={handleSubmitCommission} className="space-y-6">
          {/* Section 1: Audit Parameters */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs space-y-4">
            <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Calendar className="w-4 h-4 text-sky-600" />
              <span>1. Denetim ve Ziyaret Parametreleri</span>
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Denetlenecek Bölüm / Poliklinik *
                </label>
                <select
                  value={selectedDeptId}
                  onChange={(e) => setSelectedDeptId(e.target.value)}
                  className="w-full border border-slate-300 rounded-lg p-2.5 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-600"
                >
                  {departments.map((dept) => (
                    <option key={dept.id} value={dept.id}>
                      {dept.name} ({dept.code})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Denetim Tarihi *
                </label>
                <input
                  type="date"
                  value={auditDate}
                  onChange={(e) => setAuditDate(e.target.value)}
                  className="w-full border border-slate-300 rounded-lg p-2.5 text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-600 font-mono"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Ziyaret Başlangıç Saati *
                </label>
                <input
                  type="time"
                  value={auditTime}
                  onChange={(e) => setAuditTime(e.target.value)}
                  className="w-full border border-slate-300 rounded-lg p-2.5 text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-600 font-mono"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Denetim Kapsamı ve Açıklama (SMS ve E-postada Yer Alır) *
              </label>
              <textarea
                rows={2}
                value={auditScope}
                onChange={(e) => setAuditScope(e.target.value)}
                className="w-full border border-slate-300 rounded-lg p-2.5 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-sky-600"
              />
            </div>
          </div>

          {/* Section 2: Commission Member Selection from HR Directory */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <Users className="w-4 h-4 text-sky-600" />
                  <span>2. Denetim Komisyonu Üye Seçimi (Kurum İK Veri Tabanı)</span>
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Her üyeye komisyon içindeki sorumluluğu atanır. Onaylandığı an SMS ve kurumsal e-posta tetiklenir.
                </p>
              </div>

              <button
                type="button"
                onClick={handleAddMemberSlot}
                className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-sky-700 hover:text-sky-800 bg-sky-50 hover:bg-sky-100 rounded-lg transition-colors cursor-pointer"
              >
                <UserPlus className="w-3.5 h-3.5" />
                <span>Üye Ekle</span>
              </button>
            </div>

            <div className="divide-y divide-slate-100">
              {selectedMembers.map((member, idx) => {
                const userObj = staffList.find((u) => u.id === member.userId);

                return (
                  <div
                    key={idx}
                    className="py-3 flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs"
                  >
                    {/* Person Selector */}
                    <div className="flex-1 flex flex-col sm:flex-row sm:items-center gap-3">
                      <div className="w-full sm:w-72">
                        <label className="text-[10px] uppercase font-semibold text-slate-400 block mb-0.5">
                          Personel (İK Modülü)
                        </label>
                        <select
                          value={member.userId}
                          onChange={(e) => handleUpdateMemberUser(idx, e.target.value)}
                          className="w-full border border-slate-300 rounded-lg p-2 bg-white text-slate-900 font-medium"
                        >
                          {staffList.map((s) => (
                            <option key={s.id} value={s.id}>
                              {s.name} - {s.title}
                            </option>
                          ))}
                        </select>
                      </div>

                      {/* Role in Commission */}
                      <div className="w-full sm:w-56">
                        <label className="text-[10px] uppercase font-semibold text-slate-400 block mb-0.5">
                          Komisyon Görevi
                        </label>
                        <select
                          value={member.role}
                          onChange={(e) =>
                            handleUpdateMemberRole(idx, e.target.value as CommissionRole)
                          }
                          className="w-full border border-slate-300 rounded-lg p-2 bg-white font-semibold text-slate-800"
                        >
                          <option value="KOMISYON_BASKANI">Komisyon Başkanı</option>
                          <option value="BAS_DENETCI">Baş Denetçi</option>
                          <option value="DENETCI_UYE">Denetçi Üye</option>
                          <option value="GOZLEMCI">Gözlemci / Raportör</option>
                        </select>
                      </div>
                    </div>

                    {/* KVKK Masked Contacts preview */}
                    <div className="text-slate-500 font-mono text-[11px] flex items-center gap-4">
                      <span>Tel: {userObj?.maskedPhone}</span>
                      <span>E-Posta: {userObj?.maskedEmail}</span>
                      {selectedMembers.length > 1 && (
                        <button
                          type="button"
                          onClick={() => handleRemoveMember(idx)}
                          className="text-slate-400 hover:text-rose-600 p-1"
                          title="Üyeyi Çıkar"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Section 3: Notification Simulation & Submit */}
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                <span>Otomatik Bildirim Tetikleme Garantisi</span>
              </div>
              <p className="text-xs text-slate-500">
                Komisyonu onayladığınız anda sistem, seçilen her bir personele SMS ve kurumsal HTML e-posta bildirimini asenkron olarak ulaştıracaktır.
              </p>
            </div>

            <button
              type="submit"
              className="px-6 py-3 text-xs font-bold text-white bg-slate-900 hover:bg-slate-800 rounded-lg shadow-sm transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <Send className="w-4 h-4" />
              <span>Komisyonu Onayla ve Bildirimleri Gönder</span>
            </button>
          </div>
        </form>
      )}

      {/* Tab 2: Existing Commissions List */}
      {activeTab === 'COMMISSIONS' && (
        <div className="space-y-4">
          {commissions.map((comm) => (
            <div
              key={comm.id}
              className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs space-y-4"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <div>
                  <h3 className="text-sm font-bold text-slate-900">{comm.title}</h3>
                  <div className="text-xs text-slate-500 mt-0.5">
                    Bölüm: <strong className="text-slate-700">{comm.departmentName}</strong> · Tarih: <span className="font-mono text-slate-700">{comm.auditDate} saat {comm.auditTime}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    SMS & E-Posta İletildi
                  </span>
                </div>
              </div>

              <div className="text-xs text-slate-700">
                <strong>Kapsam:</strong> {comm.auditScope}
              </div>

              {/* Members grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-2">
                {comm.members.map((m, idx) => (
                  <div key={idx} className="p-3 bg-slate-50 border border-slate-200 rounded-lg text-xs space-y-1">
                    <div className="font-bold text-slate-900">{m.userName}</div>
                    <div className="text-slate-500">{m.userTitle}</div>
                    <div className="text-sky-700 font-semibold">{m.role}</div>
                    <div className="text-[11px] text-slate-400 font-mono pt-1">
                      {m.phone}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Tab 3: Notification Dispatch Logs */}
      {activeTab === 'LOGS' && (
        <div className="bg-white border border-slate-200 rounded-xl shadow-xs overflow-hidden">
          <div className="p-4 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-600">
              SMS Gateway & Kurumsal SMTP E-Posta İletim Günlüğü
            </h2>
            <span className="text-xs font-mono text-slate-500">
              Toplam: {notifications.length} İleti
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-50 text-slate-600 uppercase border-b border-slate-200 text-[11px]">
                <tr>
                  <th className="py-3 px-4">Kanal</th>
                  <th className="py-3 px-4">Alıcı</th>
                  <th className="py-3 px-4">İletişim (KVKK Maskeli)</th>
                  <th className="py-3 px-4">Bölüm & Tarih</th>
                  <th className="py-3 px-4">Gateway Kod</th>
                  <th className="py-3 px-4 text-center">Durum</th>
                  <th className="py-3 px-4 text-right">Önizleme</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-mono text-[11px]">
                {notifications.map((n) => (
                  <tr key={n.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3 px-4">
                      {n.channel === 'SMS' ? (
                        <span className="inline-flex items-center gap-1 font-bold text-amber-700">
                          <MessageSquare className="w-3.5 h-3.5" /> SMS
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 font-bold text-sky-700">
                          <Mail className="w-3.5 h-3.5" /> E-POSTA
                        </span>
                      )}
                    </td>

                    <td className="py-3 px-4 font-sans font-semibold text-slate-900">
                      {n.recipientName}
                    </td>

                    <td className="py-3 px-4 text-slate-600">
                      {n.recipientContact}
                    </td>

                    <td className="py-3 px-4 font-sans text-slate-700">
                      {n.departmentName} ({n.auditDate})
                    </td>

                    <td className="py-3 px-4 text-slate-400">
                      {n.gatewayResponseId}
                    </td>

                    <td className="py-3 px-4 text-center">
                      <span className="text-emerald-700 font-bold bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded">
                        {n.status}
                      </span>
                    </td>

                    <td className="py-3 px-4 text-right">
                      <button
                        onClick={() => setPreviewNotif(n)}
                        className="text-sky-700 hover:text-sky-900 font-medium font-sans flex items-center justify-end gap-1 ml-auto"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>İncele</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Notification Preview Modal */}
      {previewNotif && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-lg w-full border border-slate-200 p-6 space-y-4 animate-in fade-in">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                {previewNotif.channel === 'SMS' ? (
                  <MessageSquare className="w-5 h-5 text-amber-600" />
                ) : (
                  <Mail className="w-5 h-5 text-sky-600" />
                )}
                <h3 className="text-sm font-bold text-slate-900">
                  {previewNotif.channel} Bildirim Detayı
                </h3>
              </div>
              <button
                onClick={() => setPreviewNotif(null)}
                className="text-slate-400 hover:text-slate-700 text-xs font-semibold"
              >
                Kapat
              </button>
            </div>

            <div className="text-xs space-y-2">
              <div>
                <span className="text-slate-500">Alıcı:</span>{' '}
                <strong className="text-slate-800">{previewNotif.recipientName}</strong> ({previewNotif.recipientContact})
              </div>
              <div>
                <span className="text-slate-500">Konu:</span>{' '}
                <strong className="text-slate-800">{previewNotif.subject}</strong>
              </div>
              <div>
                <span className="text-slate-500">Gönderim Zamanı:</span>{' '}
                <span className="font-mono text-slate-700">{previewNotif.sentAt}</span>
              </div>
            </div>

            {/* Simulated Content Box */}
            {previewNotif.channel === 'SMS' ? (
              <div className="bg-slate-100 p-4 rounded-xl border border-slate-200 text-xs">
                <div className="text-[10px] text-slate-400 font-mono mb-2 uppercase">
                  GSM Mesaj Görünümü (Netgsm Gateway):
                </div>
                <div className="bg-emerald-600 text-white p-3 rounded-2xl rounded-tr-xs shadow-xs text-xs leading-relaxed">
                  {previewNotif.body}
                </div>
              </div>
            ) : (
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 text-xs font-sans whitespace-pre-line text-slate-800 leading-relaxed">
                <div className="border-b border-slate-200 pb-2 mb-2 font-bold text-sky-900">
                  T.C. SAĞLIK BAKANLIĞI KURUM İÇİ KALİTE DİREKTÖRLÜĞÜ
                </div>
                {previewNotif.body}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
