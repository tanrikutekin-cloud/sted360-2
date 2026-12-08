import express from 'express';
import type { Request, Response } from 'express';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import {
  PERIODS,
  DEPARTMENTS,
  USERS,
  INITIAL_QUESTIONS,
  INITIAL_AUDITS,
  INITIAL_DIFS,
  INITIAL_COMMISSIONS,
  INITIAL_NOTIFICATIONS
} from './src/data/mockData.ts';
import type {
  AuditQuestion,
  AuditRecord,
  DifRecord,
  AuditCommission,
  NotificationLog,
  DashboardStats,
  CommissionMember
} from './src/types/index.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT ? parseInt(process.env.PORT) : 3000;
const isProd = process.env.NODE_ENV === 'production';

app.use(express.json());

// In-Memory Data Store (Initialized with mock data)
let questions: AuditQuestion[] = [...INITIAL_QUESTIONS];
let audits: AuditRecord[] = [...INITIAL_AUDITS];
let difs: DifRecord[] = [...INITIAL_DIFS];
let commissions: AuditCommission[] = [...INITIAL_COMMISSIONS];
let notifications: NotificationLog[] = [...INITIAL_NOTIFICATIONS];

// ============================================================================
// 1. DASHBOARD & PERIOD API
// ============================================================================
app.get('/api/periods', (_req: Request, res: Response) => {
  res.json({ periods: PERIODS });
});

app.get('/api/departments', (_req: Request, res: Response) => {
  res.json({ departments: DEPARTMENTS });
});

app.get('/api/staff', (_req: Request, res: Response) => {
  res.json({ staff: USERS });
});

app.get('/api/dashboard/stats', (req: Request, res: Response) => {
  const selectedPeriod = (req.query.period as string) || PERIODS[0];

  // Filter audits by period or include all if matching
  const periodAudits = audits.filter(
    (a) => a.period === selectedPeriod || selectedPeriod === '2026/Yıl Sonu'
  );

  const totalAudits = periodAudits.length;
  const completedAudits = periodAudits.filter((a) => a.status === 'TAMAMLANDI').length;
  const plannedAudits = periodAudits.filter((a) => a.status === 'PLANLANDI').length;

  const totalScoresSum = periodAudits.reduce((acc, a) => acc + (a.successRate || 0), 0);
  const averageScore = totalAudits > 0 ? Math.round((totalScoresSum / totalAudits) * 10) / 10 : 84.5;

  // DİF statistics
  const totalDifs = difs.length;
  const openDifs = difs.filter((d) => d.status === 'ACIK' || d.status === 'INCELEMEDE').length;
  const criticalDifs = difs.filter((d) => d.priority === 'KRITIK' && d.status !== 'DOGRULANDI_KAPATILDI').length;

  // Department performances
  const departmentPerformances = DEPARTMENTS.map((dept) => {
    const deptAudits = periodAudits.filter((a) => a.departmentId === dept.id);
    const deptDifs = difs.filter((d) => d.departmentId === dept.id);
    const avgScore =
      deptAudits.length > 0
        ? Math.round(
            (deptAudits.reduce((acc, a) => acc + a.successRate, 0) / deptAudits.length) * 10
          ) / 10
        : dept.lastScore;

    let status: 'UYGUN' | 'GELISIME_ACIK' | 'KRITIK' = 'UYGUN';
    if (avgScore < 75 || deptDifs.some((d) => d.priority === 'KRITIK' && d.status !== 'DOGRULANDI_KAPATILDI')) {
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

  // Calculate answers compliance distribution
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

  // Fallback defaults if few answers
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

  // Most defective departments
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

  const responseData: DashboardStats = {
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

  res.json(responseData);
});

// ============================================================================
// 2. DENETLEME VE SORU BANKASI (CRUD)
// ============================================================================
app.get('/api/questions', (req: Request, res: Response) => {
  const { departmentId, standardType, search } = req.query;
  let filtered = [...questions];

  if (departmentId && departmentId !== 'ALL') {
    filtered = filtered.filter((q) => q.departmentId === departmentId);
  }
  if (standardType && standardType !== 'ALL') {
    filtered = filtered.filter((q) => q.standardType === standardType);
  }
  if (search) {
    const q = (search as string).toLowerCase();
    filtered = filtered.filter(
      (item) =>
        item.questionText.toLowerCase().includes(q) ||
        item.standardCode.toLowerCase().includes(q) ||
        item.dimension.toLowerCase().includes(q)
    );
  }

  res.json({ questions: filtered });
});

app.post('/api/questions', (req: Request, res: Response) => {
  const { departmentId, standardType, standardCode, dimension, questionText, guidanceText, weight } = req.body;

  if (!questionText || !standardCode || !departmentId) {
    res.status(400).json({ error: 'Zorunlu alanlar eksik (Soru metni, standart kodu, bölüm).' });
    return;
  }

  const newQuestion: AuditQuestion = {
    id: `q-${Date.now()}`,
    departmentId,
    standardType: standardType || 'SKS',
    standardCode,
    dimension: dimension || 'Genel Kalite Standardı',
    questionText,
    guidanceText: guidanceText || '',
    weight: Number(weight) || 1,
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  questions.unshift(newQuestion);
  res.status(201).json({ question: newQuestion });
});

app.put('/api/questions/:id', (req: Request, res: Response) => {
  const { id } = req.params;
  const index = questions.findIndex((q) => q.id === id);
  if (index === -1) {
    res.status(404).json({ error: 'Soru bulunamadı.' });
    return;
  }

  questions[index] = {
    ...questions[index],
    ...req.body,
    updatedAt: new Date().toISOString()
  };

  res.json({ question: questions[index] });
});

app.delete('/api/questions/:id', (req: Request, res: Response) => {
  const { id } = req.params;
  const initialLength = questions.length;
  questions = questions.filter((q) => q.id !== id);

  if (questions.length === initialLength) {
    res.status(404).json({ error: 'Soru bulunamadı.' });
    return;
  }

  res.json({ success: true, message: 'Soru başarıyla silindi.' });
});

// ============================================================================
// 3. DENETİM VE ZİYARET KAYITLARI (AUDIT MATRIX)
// ============================================================================
app.get('/api/audits', (req: Request, res: Response) => {
  const { period, departmentId } = req.query;
  let filtered = [...audits];

  if (period) {
    filtered = filtered.filter((a) => a.period === period);
  }
  if (departmentId) {
    filtered = filtered.filter((a) => a.departmentId === departmentId);
  }

  res.json({ audits: filtered });
});

app.post('/api/audits', (req: Request, res: Response) => {
  const {
    period,
    departmentId,
    departmentName,
    auditType,
    answers,
    leadAuditorId,
    leadAuditorName,
    summaryNotes,
    status
  } = req.body;

  if (!departmentId || !answers) {
    res.status(400).json({ error: 'Bölüm ve cevap listesi zorunludur.' });
    return;
  }

  const totalQuestions = answers.length;
  const answeredQuestions = answers.filter((a: any) => a.choice !== null).length;
  const totalScore = answers.reduce((acc: number, a: any) => acc + (a.score || 0), 0);
  const maxPossibleScore = totalQuestions * 100;
  const successRate = maxPossibleScore > 0 ? Math.round((totalScore / maxPossibleScore) * 1000) / 10 : 0;
  const totalDifsOpened = answers.filter((a: any) => a.choice === 'KARSILAMIYOR').length;

  const newAudit: AuditRecord = {
    id: `audit-${Date.now()}`,
    period: period || '2026/Çeyrek 3',
    departmentId,
    departmentName: departmentName || 'Bölüm',
    auditType: auditType || 'RUTIN',
    plannedDate: new Date().toISOString().split('T')[0],
    completedDate: status === 'TAMAMLANDI' ? new Date().toISOString().split('T')[0] : undefined,
    status: status || 'DEVAM_EDIYOR',
    leadAuditorId: leadAuditorId || 'user-1',
    leadAuditorName: leadAuditorName || 'Dr. Merve Aydın',
    answers,
    totalQuestions,
    answeredQuestions,
    totalScore,
    maxPossibleScore,
    successRate,
    totalDifsOpened,
    summaryNotes: summaryNotes || '',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  audits.unshift(newAudit);

  // Update department's last score
  const deptIndex = DEPARTMENTS.findIndex((d) => d.id === departmentId);
  if (deptIndex !== -1) {
    DEPARTMENTS[deptIndex].lastScore = successRate;
    DEPARTMENTS[deptIndex].totalAudits += 1;
  }

  res.status(201).json({ audit: newAudit });
});

// ============================================================================
// 4. OTOMATİK DİF (DÜZELTİCİ İYİLEŞTİRİCİ FAALİYET) MODÜLÜ
// ============================================================================
app.get('/api/difs', (req: Request, res: Response) => {
  const { departmentId, status, priority } = req.query;
  let filtered = [...difs];

  if (departmentId) {
    filtered = filtered.filter((d) => d.departmentId === departmentId);
  }
  if (status) {
    filtered = filtered.filter((d) => d.status === status);
  }
  if (priority) {
    filtered = filtered.filter((d) => d.priority === priority);
  }

  res.json({ difs: filtered });
});

app.post('/api/difs', (req: Request, res: Response) => {
  const {
    auditId,
    questionId,
    standardCode,
    departmentId,
    departmentName,
    nonConformityDescription,
    rootCauseAnalysis,
    actionPlan,
    assignedUserId,
    assignedUserName,
    assignedUserTitle,
    targetDate,
    priority
  } = req.body;

  if (!nonConformityDescription || !actionPlan || !assignedUserId || !targetDate) {
    res.status(400).json({ error: 'Uygunsuzluk tanımı, aksiyon planı, sorumlu ve hedef tarih zorunludur.' });
    return;
  }

  const difNumber = `DIF-2026-${String(difs.length + 85).padStart(3, '0')}`;
  const newDif: DifRecord = {
    id: `dif-${Date.now()}`,
    difNumber,
    auditId: auditId || 'audit-manual',
    questionId: questionId || 'q-manual',
    standardCode: standardCode || 'SKS.GENEL.01',
    departmentId: departmentId || 'dept-acil',
    departmentName: departmentName || 'Acil Servis',
    nonConformityDescription,
    rootCauseAnalysis: rootCauseAnalysis || '',
    actionPlan,
    assignedUserId,
    assignedUserName: assignedUserName || 'Sorumlu Personel',
    assignedUserTitle: assignedUserTitle || 'Bölüm Yetkilisi',
    targetDate,
    priority: priority || 'YUKSEK',
    status: 'ACIK',
    openedByUserId: 'user-1',
    openedByUserName: 'Dr. Merve Aydın (Kalite Direktörü)',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  difs.unshift(newDif);
  res.status(201).json({ dif: newDif });
});

app.patch('/api/difs/:id/status', (req: Request, res: Response) => {
  const { id } = req.params;
  const { status, resolutionNotes } = req.body;

  const index = difs.findIndex((d) => d.id === id);
  if (index === -1) {
    res.status(404).json({ error: 'DİF kaydı bulunamadı.' });
    return;
  }

  difs[index].status = status;
  if (resolutionNotes) {
    difs[index].resolutionNotes = resolutionNotes;
  }
  if (status === 'DOGRULANDI_KAPATILDI') {
    difs[index].closedDate = new Date().toISOString().split('T')[0];
  }
  difs[index].updatedAt = new Date().toISOString();

  res.json({ dif: difs[index] });
});

// ============================================================================
// 5. DENETİM KOMİSYONU VE BİLDİRİM SİSTEMİ (SMS & MAIL GATEWAY)
// ============================================================================
app.get('/api/commissions', (_req: Request, res: Response) => {
  res.json({ commissions });
});

app.post('/api/commissions', (req: Request, res: Response) => {
  const { title, departmentId, departmentName, auditDate, auditTime, auditScope, members } = req.body;

  if (!departmentId || !auditDate || !members || members.length === 0) {
    res.status(400).json({ error: 'Bölüm, denetim tarihi ve komisyon üyeleri zorunludur.' });
    return;
  }

  const commissionId = `comm-${Date.now()}`;
  const newCommission: AuditCommission = {
    id: commissionId,
    title: title || `${auditDate} ${departmentName} SKS Kalite Denetimi`,
    departmentId,
    departmentName,
    auditDate,
    auditTime: auditTime || '09:30',
    auditScope: auditScope || 'Sağlıkta Kalite Standartları (SKS v6) Kapsamlı İç Denetimi',
    members,
    isDispatched: true,
    dispatchedAt: new Date().toISOString(),
    createdAt: new Date().toISOString()
  };

  commissions.unshift(newCommission);

  // Trigger simulated SMS and Email notifications for every member
  const newNotifs: NotificationLog[] = [];

  members.forEach((member: CommissionMember, idx: number) => {
    // 1. SMS Dispatch
    const smsLog: NotificationLog = {
      id: `notif-sms-${Date.now()}-${idx}`,
      channel: 'SMS',
      recipientName: member.userName,
      recipientContact: member.phone || '0530 *** ** 00',
      subject: 'SKS Denetim Görevlendirme Bildirimi',
      body: `Sayın ${member.userName}, ${auditDate} saat ${auditTime || '09:30'}'da ${departmentName} bünyesinde gerçekleştirilecek SKS ve TUSKA İç Denetiminde "${member.role}" olarak görevlendirildiniz. Bilgilerinize arz olunur. - Kalite Direktörlüğü`,
      commissionId,
      departmentName,
      auditDate: `${auditDate} ${auditTime || '09:30'}`,
      status: 'ILETILDI',
      sentAt: new Date().toISOString(),
      gatewayResponseId: `NETGSM-MSG-${Math.floor(100000 + Math.random() * 900000)}`
    };
    newNotifs.push(smsLog);
    notifications.unshift(smsLog);

    // 2. Email Dispatch
    const emailLog: NotificationLog = {
      id: `notif-mail-${Date.now()}-${idx}`,
      channel: 'EMAIL',
      recipientName: member.userName,
      recipientContact: member.email || 'personel@hastane.saglik.gov.tr',
      subject: `[SKS DENETİMİ] Resmi Görevlendirme: ${departmentName}`,
      body: `Sayın ${member.userName},\n\nSağlık Bakanlığı Sağlıkta Kalite Standartları (SKS v6) ve TUSKA Akreditasyon süreçleri kapsamında, ${auditDate} günü saat ${auditTime || '09:30'}'da ${departmentName} için oluşturulan Kurum İçi Denetim Komisyonunda "${member.role}" olarak görevlendirilmiş bulunmaktasınız.\n\nDenetim Kapsamı: ${auditScope || 'SKS v6 ve TUSKA İndikatörleri Denetimi'}\n\nDenetim soru listesine ve değerlendirme matrisine hastane portalından erişebilirsiniz.\n\nSaygılarımızla,\nHastane Kalite ve Akreditasyon Direktörlüğü`,
      commissionId,
      departmentName,
      auditDate: `${auditDate} ${auditTime || '09:30'}`,
      status: 'ILETILDI',
      sentAt: new Date().toISOString(),
      gatewayResponseId: `SMTP-TLS-MSK-${Math.floor(10000 + Math.random() * 90000)}`
    };
    newNotifs.push(emailLog);
    notifications.unshift(emailLog);
  });

  res.status(201).json({
    commission: newCommission,
    notificationsDispatched: newNotifs
  });
});

app.get('/api/notifications', (_req: Request, res: Response) => {
  res.json({ notifications });
});

// Endpoint to view raw SQL schema
app.get('/api/schema/sql', (_req: Request, res: Response) => {
  try {
    const schemaPath = path.resolve(__dirname, 'src/db/schema.sql');
    if (fs.existsSync(schemaPath)) {
      const sqlContent = fs.readFileSync(schemaPath, 'utf8');
      res.type('text/plain').send(sqlContent);
      return;
    }
    res.type('text/plain').send('-- Schema file not found');
  } catch (err: any) {
    res.status(500).send(`Error reading schema: ${err.message}`);
  }
});

// Vite Middleware for SPA Frontend
async function startServer() {
  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[SKS Audits Server] Running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
