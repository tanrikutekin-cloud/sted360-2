export type UserRole = 'ADMIN' | 'AUDITOR' | 'DEPARTMENT_HEAD';

export interface User {
  id: string;
  name: string;
  title: string;
  departmentId: string;
  departmentName: string;
  email: string;
  maskedEmail: string;
  phone: string;
  maskedPhone: string;
  tcMasked: string; // KVKK compliant masked national ID
  role: UserRole;
  isAuditorQualified: boolean; // SKS Denetçi Sertifikası var mı?
}

export type StandardType = 'SKS' | 'TUSKA' | 'ISO_9001' | 'ISO_27001';

export interface Department {
  id: string;
  name: string;
  code: string;
  headUserId: string;
  headUserName: string;
  riskCategory: 'YÜKSEK' | 'ORTA' | 'STANDART';
  totalAudits: number;
  lastScore: number;
}

export interface AuditQuestion {
  id: string;
  departmentId: string; // Specific department or 'ALL'
  standardType: StandardType;
  standardCode: string; // e.g. SKS.ACIL.01.02, TUSKA.IND.04, ISO9001-8.5.1
  dimension: string; // Hasta Güvenliği, Enfeksiyon Kontrolü, Tesis Güvenliği, vb.
  questionText: string;
  guidanceText: string; // Denetim rehberi / aranan kanıtlar
  weight: number; // default 1
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export type AnswerScore = 100 | 50 | 0 | null;
export type AnswerChoice = 'KARSI_LIYOR' | 'KISMEN' | 'KARSILAMIYOR' | null;

export interface AuditAnswer {
  questionId: string;
  standardCode: string;
  choice: AnswerChoice;
  score: AnswerScore;
  auditorNotes?: string;
  evidenceFiles?: string[];
  difId?: string; // Linked DİF if choice === 'KARSILAMIYOR'
}

export type AuditStatus = 'PLANLANDI' | 'DEVAM_EDIYOR' | 'TAMAMLANDI' | 'RAPORLANDI';

export interface AuditRecord {
  id: string;
  period: string; // e.g. '2026/Yıl Sonu', '2026/Çeyrek 3'
  departmentId: string;
  departmentName: string;
  auditType: 'RUTIN' | 'ODAKLI' | 'HABERSIZ' | 'TAKIP';
  plannedDate: string;
  completedDate?: string;
  status: AuditStatus;
  leadAuditorId: string;
  leadAuditorName: string;
  commissionId?: string;
  answers: AuditAnswer[];
  totalQuestions: number;
  answeredQuestions: number;
  totalScore: number; // Sum of scores
  maxPossibleScore: number; // totalQuestions * 100
  successRate: number; // (totalScore / maxPossibleScore) * 100
  totalDifsOpened: number;
  summaryNotes?: string;
  createdAt: string;
  updatedAt: string;
}

export type DifPriority = 'KRITIK' | 'YUKSEK' | 'ORTA' | 'DUSUK';
export type DifStatus = 'ACIK' | 'INCELEMEDE' | 'AKSIYON_ALINDI' | 'DOGRULANDI_KAPATILDI';

export interface DifRecord {
  id: string;
  difNumber: string; // e.g. DIF-2026-084
  auditId: string;
  questionId: string;
  standardCode: string;
  departmentId: string;
  departmentName: string;
  nonConformityDescription: string; // Uygunsuzluk Tanımı
  rootCauseAnalysis?: string; // Kök Neden Analizi
  actionPlan: string; // Aksiyon Planı
  assignedUserId: string; // Sorumlu Personel
  assignedUserName: string;
  assignedUserTitle: string;
  targetDate: string; // Hedef Tamamlanma Tarihi
  closedDate?: string;
  priority: DifPriority;
  status: DifStatus;
  resolutionNotes?: string;
  openedByUserId: string;
  openedByUserName: string;
  createdAt: string;
  updatedAt: string;
}

export type CommissionRole = 'KOMISYON_BASKANI' | 'BAS_DENETCI' | 'DENETCI_UYE' | 'GOZLEMCI';

export interface CommissionMember {
  userId: string;
  userName: string;
  userTitle: string;
  userDepartment: string;
  role: CommissionRole;
  phone: string;
  email: string;
}

export interface AuditCommission {
  id: string;
  title: string;
  departmentId: string;
  departmentName: string;
  auditDate: string;
  auditTime: string;
  auditScope: string;
  members: CommissionMember[];
  isDispatched: boolean;
  dispatchedAt?: string;
  createdAt: string;
}

export type NotificationChannel = 'SMS' | 'EMAIL';
export type NotificationStatus = 'ILETILDI' | 'KUYRUKTA' | 'BASARISIZ';

export interface NotificationLog {
  id: string;
  channel: NotificationChannel;
  recipientName: string;
  recipientContact: string; // masked phone or email
  subject: string;
  body: string;
  commissionId?: string;
  departmentName: string;
  auditDate: string;
  status: NotificationStatus;
  sentAt: string;
  gatewayResponseId: string;
}

export interface DashboardStats {
  period: string;
  totalAudits: number;
  completedAudits: number;
  plannedAudits: number;
  averageScore: number; // e.g. 84.6%
  totalDifs: number;
  openDifs: number;
  criticalDifs: number;
  departmentPerformances: {
    departmentId: string;
    departmentName: string;
    score: number;
    difCount: number;
    status: 'UYGUN' | 'GELISIME_ACIK' | 'KRITIK';
  }[];
  complianceBreakdown: {
    karsiliyorCount: number;
    karsiliyorPercent: number;
    kismenCount: number;
    kismenPercent: number;
    karsilamiyorCount: number;
    karsilamiyorPercent: number;
  };
  mostDefectiveDepartments: {
    departmentName: string;
    difCount: number;
    primaryStandard: string;
  }[];
}
