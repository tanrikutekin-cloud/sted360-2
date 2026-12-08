import React, { useState } from 'react';
import {
  UserRole,
  Department,
  AuditQuestion,
  AuditRecord,
  DifRecord,
  AuditCommission,
  NotificationLog,
  DashboardStats,
  AuditAnswer,
  DifPriority,
  DifStatus,
  User
} from './types';
import {
  PERIODS,
  DEPARTMENTS,
  USERS,
  INITIAL_QUESTIONS,
  INITIAL_AUDITS,
  INITIAL_DIFS,
  INITIAL_COMMISSIONS,
  INITIAL_NOTIFICATIONS
} from './data/mockData';
import { Sidebar } from './components/Sidebar';
import { TopNav } from './components/TopNav';
import { DashboardView } from './components/DashboardView';
import { AuditMatrixView } from './components/AuditMatrixView';
import { DifManagementView } from './components/DifManagementView';
import { QuestionBankView } from './components/QuestionBankView';
import { CommissionManagementView } from './components/CommissionManagementView';
import { ArchitectureAndKvkkView } from './components/ArchitectureAndKvkkView';
import { NewAuditModal } from './components/NewAuditModal';
import { X, Bell, MessageSquare, Mail } from 'lucide-react';

export default function App() {
  const [currentTab, setCurrentTab] = useState<string>('dashboard');
  const [userRole, setUserRole] = useState<UserRole>('ADMIN');
  const [selectedPeriod, setSelectedPeriod] = useState<string>(PERIODS[1] || '2026/Çeyrek 3');

  // Mobile Sidebar Drawer
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  // New Audit Modal State
  const [isNewAuditModalOpen, setIsNewAuditModalOpen] = useState(false);

  // Application Data States
  const [departments] = useState<Department[]>(DEPARTMENTS);
  const [staffList] = useState<User[]>(USERS);
  const [questions, setQuestions] = useState<AuditQuestion[]>(INITIAL_QUESTIONS);
  const [audits, setAudits] = useState<AuditRecord[]>(INITIAL_AUDITS);
  const [difs, setDifs] = useState<DifRecord[]>(INITIAL_DIFS);
  const [commissions, setCommissions] = useState<AuditCommission[]>(INITIAL_COMMISSIONS);
  const [notifications, setNotifications] = useState<NotificationLog[]>(INITIAL_NOTIFICATIONS);

  // Notification Drawer Modal
  const [isNotifDrawerOpen, setIsNotifDrawerOpen] = useState(false);

  // Target Department for direct navigation to Audit Matrix
  const [targetDeptIdForAudit, setTargetDeptIdForAudit] = useState<string>('dept-acil');

  // Compute dynamic stats based on period and state
  const dashboardStats: DashboardStats = React.useMemo(() => {
    const periodAudits = audits.filter(
      (a) => a.period === selectedPeriod || selectedPeriod === '2026/Yıl Sonu'
    );

    const totalAudits = periodAudits.length;
    const completedAudits = periodAudits.filter((a) => a.status === 'TAMAMLANDI').length;
    const plannedAudits = periodAudits.filter((a) => a.status === 'PLANLANDI').length;

    const totalScoresSum = periodAudits.reduce((acc, a) => acc + (a.successRate || 0), 0);
    const averageScore = totalAudits > 0 ? Math.round((totalScoresSum / totalAudits) * 10) / 10 : 84.5;

    const totalDifs = difs.length;
    const openDifs = difs.filter((d) => d.status === 'ACIK' || d.status === 'INCELEMEDE').length;
    const criticalDifs = difs.filter(
      (d) => d.priority === 'KRITIK' && d.status !== 'DOGRULANDI_KAPATILDI'
    ).length;

    const departmentPerformances = departments.map((dept) => {
      const deptAudits = periodAudits.filter((a) => a.departmentId === dept.id);
      const deptDifs = difs.filter((d) => d.departmentId === dept.id);
      const avgScore =
        deptAudits.length > 0
          ? Math.round(
              (deptAudits.reduce((acc, a) => acc + a.successRate, 0) / deptAudits.length) * 10
            ) / 10
          : dept.lastScore;

      let status: 'UYGUN' | 'GELISIME_ACIK' | 'KRITIK' = 'UYGUN';
      if (
        avgScore < 75 ||
        deptDifs.some((d) => d.priority === 'KRITIK' && d.status !== 'DOGRULANDI_KAPATILDI')
      ) {
        status = 'KRITIK';
      } else if (avgScore < 85) {
        status = 'GELISIME_ACIK';
      }

      return {
        departmentId: dept.id,
        departmentName: dept.name,
        score: avgScore,
        difCount: deptDifs.length,
        status
      };
    });

    let karsiliyorCount = 0;
    let kismenCount = 0;
    let karsilamiyorCount = 0;

    periodAudits.forEach((a) => {
      (a.answers || []).forEach((ans) => {
        if (ans.choice === 'KARSI_LIYOR') karsiliyorCount++;
        else if (ans.choice === 'KISMEN') kismenCount++;
        else if (ans.choice === 'KARSILAMIYOR') karsilamiyorCount++;
      });
    });

    if (karsiliyorCount + kismenCount + karsilamiyorCount === 0) {
      karsiliyorCount = 28;
      kismenCount = 7;
      karsilamiyorCount = 4;
    }

    const totalAnswers = karsiliyorCount + kismenCount + karsilamiyorCount;
    const complianceBreakdown = {
      karsiliyorCount,
      karsiliyorPercent: Math.round((karsiliyorCount / totalAnswers) * 100),
      kismenCount,
      kismenPercent: Math.round((kismenCount / totalAnswers) * 100),
      karsilamiyorCount,
      karsilamiyorPercent: Math.round((karsilamiyorCount / totalAnswers) * 100)
    };

    const mostDefectiveDepartments = [...departmentPerformances]
      .sort((a, b) => b.difCount - a.difCount)
      .slice(0, 4)
      .map((d) => {
        const topDif = difs.find((dif) => dif.departmentId === d.departmentId);
        return {
          departmentName: d.departmentName,
          difCount: d.difCount,
          primaryStandard: topDif?.standardCode || 'SKS v6 Genel'
        };
      });

    return {
      period: selectedPeriod,
      totalAudits,
      completedAudits,
      plannedAudits,
      averageScore,
      totalDifs,
      openDifs,
      criticalDifs,
      departmentPerformances,
      complianceBreakdown,
      mostDefectiveDepartments
    };
  }, [audits, difs, departments, selectedPeriod]);

  // Handlers
  const handleStartNewAuditFromModal = (
    deptId: string,
    auditType: 'RUTIN' | 'ODAKLI' | 'HABERSIZ' | 'TAKIP',
    period: string
  ) => {
    setTargetDeptIdForAudit(deptId);
    setSelectedPeriod(period);
    setCurrentTab('audit-matrix');
  };

  const handleSaveAudit = (auditData: {
    departmentId: string;
    departmentName: string;
    period: string;
    auditType: 'RUTIN' | 'ODAKLI' | 'HABERSIZ' | 'TAKIP';
    answers: AuditAnswer[];
    summaryNotes: string;
  }) => {
    const totalQuestions = auditData.answers.length;
    const answeredQuestions = auditData.answers.filter((a) => a.choice !== null).length;
    const totalScore = auditData.answers.reduce((acc, a) => acc + (a.score || 0), 0);
    const maxPossibleScore = totalQuestions * 100;
    const successRate =
      maxPossibleScore > 0 ? Math.round((totalScore / maxPossibleScore) * 1000) / 10 : 0;
    const totalDifsOpened = auditData.answers.filter((a) => a.choice === 'KARSILAMIYOR').length;

    const newAudit: AuditRecord = {
      id: `audit-${Date.now()}`,
      period: auditData.period || selectedPeriod,
      departmentId: auditData.departmentId,
      departmentName: auditData.departmentName,
      auditType: auditData.auditType,
      plannedDate: new Date().toISOString().split('T')[0],
      completedDate: new Date().toISOString().split('T')[0],
      status: 'TAMAMLANDI',
      leadAuditorId: 'user-1',
      leadAuditorName: 'Dr. Merve Aydın (Kalite Direktörü)',
      answers: auditData.answers,
      totalQuestions,
      answeredQuestions,
      totalScore,
      maxPossibleScore,
      successRate,
      totalDifsOpened,
      summaryNotes: auditData.summaryNotes,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    setAudits((prev) => [newAudit, ...prev]);

    fetch('/api/audits', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newAudit)
    }).catch((err) => console.log('Backend sync notice:', err));
  };

  const handleSaveDif = (difData: {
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
  }) => {
    const difNumber = `DIF-2026-${String(difs.length + 85).padStart(3, '0')}`;
    const newDif: DifRecord = {
      id: `dif-${Date.now()}`,
      difNumber,
      auditId: `audit-live`,
      questionId: difData.questionId,
      standardCode: difData.standardCode,
      departmentId: difData.departmentId,
      departmentName: difData.departmentName,
      nonConformityDescription: difData.nonConformityDescription,
      rootCauseAnalysis: difData.rootCauseAnalysis,
      actionPlan: difData.actionPlan,
      assignedUserId: difData.assignedUserId,
      assignedUserName: difData.assignedUserName,
      assignedUserTitle: difData.assignedUserTitle,
      targetDate: difData.targetDate,
      priority: difData.priority,
      status: 'ACIK',
      openedByUserId: 'user-1',
      openedByUserName: 'Dr. Merve Aydın',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    setDifs((prev) => [newDif, ...prev]);

    fetch('/api/difs', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newDif)
    }).catch((err) => console.log('Backend sync notice:', err));
  };

  const handleUpdateDifStatus = (id: string, status: DifStatus, resolutionNotes?: string) => {
    setDifs((prev) =>
      prev.map((d) => {
        if (d.id === id) {
          return {
            ...d,
            status,
            resolutionNotes: resolutionNotes || d.resolutionNotes,
            closedDate: status === 'DOGRULANDI_KAPATILDI' ? new Date().toISOString().split('T')[0] : d.closedDate,
            updatedAt: new Date().toISOString()
          };
        }
        return d;
      })
    );

    fetch(`/api/difs/${id}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status, resolutionNotes })
    }).catch((err) => console.log('Backend sync notice:', err));
  };

  const handleAddQuestion = (
    data: Omit<AuditQuestion, 'id' | 'createdAt' | 'updatedAt' | 'isActive'>
  ) => {
    const newQ: AuditQuestion = {
      id: `q-${Date.now()}`,
      ...data,
      isActive: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    setQuestions((prev) => [newQ, ...prev]);

    fetch('/api/questions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newQ)
    }).catch((err) => console.log('Backend sync notice:', err));
  };

  const handleUpdateQuestion = (id: string, data: Partial<AuditQuestion>) => {
    setQuestions((prev) =>
      prev.map((q) => (q.id === id ? { ...q, ...data, updatedAt: new Date().toISOString() } : q))
    );

    fetch(`/api/questions/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    }).catch((err) => console.log('Backend sync notice:', err));
  };

  const handleDeleteQuestion = (id: string) => {
    setQuestions((prev) => prev.filter((q) => q.id !== id));
    fetch(`/api/questions/${id}`, { method: 'DELETE' }).catch((err) =>
      console.log('Backend sync notice:', err)
    );
  };

  const handleCreateCommission = (data: {
    title: string;
    departmentId: string;
    departmentName: string;
    auditDate: string;
    auditTime: string;
    auditScope: string;
    members: any[];
  }) => {
    const commissionId = `comm-${Date.now()}`;
    const newCommission: AuditCommission = {
      id: commissionId,
      title: data.title,
      departmentId: data.departmentId,
      departmentName: data.departmentName,
      auditDate: data.auditDate,
      auditTime: data.auditTime,
      auditScope: data.auditScope,
      members: data.members,
      isDispatched: true,
      dispatchedAt: new Date().toISOString(),
      createdAt: new Date().toISOString()
    };

    setCommissions((prev) => [newCommission, ...prev]);

    const newNotifs: NotificationLog[] = [];
    data.members.forEach((m: any, idx: number) => {
      const smsLog: NotificationLog = {
        id: `notif-sms-${Date.now()}-${idx}`,
        channel: 'SMS',
        recipientName: m.userName,
        recipientContact: m.phone,
        subject: 'SKS Denetim Görevlendirme Bildirimi',
        body: `Sayın ${m.userName}, ${data.auditDate} saat ${data.auditTime}'da ${data.departmentName} bünyesinde gerçekleştirilecek SKS ve TUSKA İç Denetiminde "${m.role}" olarak görevlendirildiniz. Bilgilerinize arz olunur. - Kalite Direktörlüğü`,
        commissionId,
        departmentName: data.departmentName,
        auditDate: `${data.auditDate} ${data.auditTime}`,
        status: 'ILETILDI',
        sentAt: new Date().toISOString(),
        gatewayResponseId: `NETGSM-MSG-${Math.floor(100000 + Math.random() * 900000)}`
      };
      newNotifs.push(smsLog);

      const emailLog: NotificationLog = {
        id: `notif-mail-${Date.now()}-${idx}`,
        channel: 'EMAIL',
        recipientName: m.userName,
        recipientContact: m.email,
        subject: `[SKS KALİTE DENETİMİ] Resmi Görevlendirme: ${data.departmentName}`,
        body: `Sayın ${m.userName},\n\nSağlık Bakanlığı Sağlıkta Kalite Standartları (SKS v6) ve TUSKA Akreditasyon süreçleri kapsamında, ${data.auditDate} günü saat ${data.auditTime}'da ${data.departmentName} için oluşturulan Denetim Komisyonunda "${m.role}" olarak atanmış bulunmaktasınız.\n\nKapsam: ${data.auditScope}\n\nDenetim matrisine portaldan erişebilirsiniz.\n\nSaygılarımızla,\nKalite Direktörlüğü`,
        commissionId,
        departmentName: data.departmentName,
        auditDate: `${data.auditDate} ${data.auditTime}`,
        status: 'ILETILDI',
        sentAt: new Date().toISOString(),
        gatewayResponseId: `SMTP-TLS-MSK-${Math.floor(10000 + Math.random() * 90000)}`
      };
      newNotifs.push(emailLog);
    });

    setNotifications((prev) => [...newNotifs, ...prev]);

    fetch('/api/commissions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    }).catch((err) => console.log('Backend sync notice:', err));
  };

  const navigateToAuditWithDept = (deptId?: string) => {
    if (deptId) {
      setTargetDeptIdForAudit(deptId);
    }
    setCurrentTab('audit-matrix');
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex">
      {/* 1. Left Sidebar Navigation */}
      <Sidebar
        currentTab={currentTab}
        onSelectTab={setCurrentTab}
        userRole={userRole}
        onChangeRole={setUserRole}
        unreadNotificationsCount={notifications.length}
        onOpenNotifications={() => setIsNotifDrawerOpen(true)}
        onOpenNewAuditModal={() => setIsNewAuditModalOpen(true)}
        isMobileOpen={isMobileSidebarOpen}
        onCloseMobile={() => setIsMobileSidebarOpen(false)}
      />

      {/* 2. Main Workspace Layout (offset left by sidebar width on desktop) */}
      <div className="flex-1 flex flex-col md:pl-64 min-w-0 transition-all">
        {/* Top Navbar */}
        <TopNav
          currentTab={currentTab}
          userRole={userRole}
          unreadNotificationsCount={notifications.length}
          onOpenMobileMenu={() => setIsMobileSidebarOpen(true)}
          onOpenNotifications={() => setIsNotifDrawerOpen(true)}
          onOpenNewAuditModal={() => setIsNewAuditModalOpen(true)}
        />

        {/* Content Viewport */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {currentTab === 'dashboard' && (
            <DashboardView
              stats={dashboardStats}
              selectedPeriod={selectedPeriod}
              periods={PERIODS}
              onChangePeriod={setSelectedPeriod}
              audits={audits}
              difs={difs}
              onNavigateToAudit={navigateToAuditWithDept}
              onNavigateToDif={() => setCurrentTab('difs')}
              onOpenNewAuditModal={() => setIsNewAuditModalOpen(true)}
            />
          )}

          {currentTab === 'audit-matrix' && (
            <AuditMatrixView
              departments={departments}
              allQuestions={questions}
              staffList={staffList}
              defaultDepartmentId={targetDeptIdForAudit}
              onSaveAudit={handleSaveAudit}
              onSaveDif={handleSaveDif}
            />
          )}

          {currentTab === 'difs' && (
            <DifManagementView
              difs={difs}
              onUpdateDifStatus={handleUpdateDifStatus}
              onNavigateToAudit={navigateToAuditWithDept}
            />
          )}

          {currentTab === 'questions' && (
            <QuestionBankView
              questions={questions}
              departments={departments}
              userRole={userRole}
              onAddQuestion={handleAddQuestion}
              onUpdateQuestion={handleUpdateQuestion}
              onDeleteQuestion={handleDeleteQuestion}
            />
          )}

          {currentTab === 'commission' && (
            <CommissionManagementView
              departments={departments}
              staffList={staffList}
              commissions={commissions}
              notifications={notifications}
              onCreateCommission={handleCreateCommission}
            />
          )}

          {currentTab === 'architecture' && <ArchitectureAndKvkkView />}
        </main>
      </div>

      {/* 3. New Audit Modal */}
      <NewAuditModal
        isOpen={isNewAuditModalOpen}
        onClose={() => setIsNewAuditModalOpen(false)}
        departments={departments}
        staffList={staffList}
        periods={PERIODS}
        currentPeriod={selectedPeriod}
        onStartAudit={handleStartNewAuditFromModal}
      />

      {/* 4. Slide-out / Modal Notification Drawer */}
      {isNotifDrawerOpen && (
        <div className="fixed inset-0 z-50 overflow-hidden bg-slate-900/50 backdrop-blur-xs flex justify-end">
          <div className="bg-white w-full max-w-md h-full shadow-2xl flex flex-col animate-in slide-in-from-right duration-150">
            <div className="p-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
              <div className="flex items-center gap-2">
                <Bell className="w-5 h-5 text-sky-700" />
                <h3 className="text-sm font-bold text-slate-900">
                  SMS & E-Posta Bildirim Günlüğü
                </h3>
              </div>
              <button
                onClick={() => setIsNotifDrawerOpen(false)}
                className="text-slate-400 hover:text-slate-700 p-1 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 flex-1 overflow-y-auto space-y-3">
              <div className="text-xs text-slate-500 mb-2">
                Denetim görevlendirmelerinde personele iletilen anlık SMS ve kurumsal e-postalar:
              </div>

              {notifications.map((n) => (
                <div
                  key={n.id}
                  className="p-3 rounded-lg border border-slate-200 bg-slate-50/70 text-xs space-y-1.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-bold flex items-center gap-1">
                      {n.channel === 'SMS' ? (
                        <span className="text-amber-700 flex items-center gap-1">
                          <MessageSquare className="w-3.5 h-3.5" /> SMS
                        </span>
                      ) : (
                        <span className="text-sky-700 flex items-center gap-1">
                          <Mail className="w-3.5 h-3.5" /> E-Posta
                        </span>
                      )}
                    </span>
                    <span className="font-mono text-[10px] text-slate-400">
                      {new Date(n.sentAt).toLocaleTimeString('tr-TR', {
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </span>
                  </div>

                  <div className="font-medium text-slate-900">
                    Alıcı: {n.recipientName} ({n.recipientContact})
                  </div>

                  <p className="text-slate-600 text-[11px] leading-relaxed line-clamp-3">
                    {n.body}
                  </p>

                  <div className="flex items-center justify-between text-[10px] text-slate-400 font-mono pt-1">
                    <span>{n.gatewayResponseId}</span>
                    <span className="text-emerald-700 font-semibold">{n.status}</span>
                  </div>
                </div>
              ))}
            </div>

            <div className="p-4 border-t border-slate-200 bg-slate-50">
              <button
                onClick={() => {
                  setIsNotifDrawerOpen(false);
                  setCurrentTab('commission');
                }}
                className="w-full py-2 text-xs font-semibold text-sky-700 hover:text-sky-800 text-center cursor-pointer"
              >
                Tüm Komisyon ve Bildirimleri Yönet →
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
