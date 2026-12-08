import type {
  Department,
  User,
  AuditQuestion,
  AuditRecord,
  DifRecord,
  AuditCommission,
  NotificationLog
} from '../types/index.ts';

export const PERIODS = [
  '2026/Yıl Sonu',
  '2026/Çeyrek 3',
  '2026/Çeyrek 2',
  '2026/Çeyrek 1',
  '2025/Yıl Sonu'
];

export const DEPARTMENTS: Department[] = [
  {
    id: 'dept-acil',
    name: 'Acil Servis ve Travma Ünitesi',
    code: 'ACIL',
    headUserId: 'user-3',
    headUserName: 'Doç. Dr. Ahmet Erdem',
    riskCategory: 'YÜKSEK',
    totalAudits: 8,
    lastScore: 78.5
  },
  {
    id: 'dept-ameliyathane',
    name: 'Ameliyathane ve Anesteziyoloji',
    code: 'AML',
    headUserId: 'user-4',
    headUserName: 'Prof. Dr. Sevda Yıldız',
    riskCategory: 'YÜKSEK',
    totalAudits: 6,
    lastScore: 92.0
  },
  {
    id: 'dept-yogun-bakim',
    name: 'Genel Yoğun Bakım Ünitesi (3. Basamak)',
    code: 'YB',
    headUserId: 'user-5',
    headUserName: 'Uzm. Dr. Bülent Kaya',
    riskCategory: 'YÜKSEK',
    totalAudits: 7,
    lastScore: 71.0
  },
  {
    id: 'dept-eczane',
    name: 'Hastane Eczanesi ve İlaç Yönetimi',
    code: 'ECZ',
    headUserId: 'user-6',
    headUserName: 'Ecz. Elif Candan',
    riskCategory: 'ORTA',
    totalAudits: 5,
    lastScore: 89.0
  },
  {
    id: 'dept-msu',
    name: 'Merkezi Sterilizasyon Ünitesi (MSÜ)',
    code: 'MSU',
    headUserId: 'user-7',
    headUserName: 'Uzm. Hem. Nilgün Öz',
    riskCategory: 'YÜKSEK',
    totalAudits: 5,
    lastScore: 82.0
  },
  {
    id: 'dept-radyoloji',
    name: 'Radyoloji ve Tıbbi Görüntüleme',
    code: 'RAD',
    headUserId: 'user-8',
    headUserName: 'Uzm. Dr. Cemal Aksoy',
    riskCategory: 'ORTA',
    totalAudits: 4,
    lastScore: 95.0
  },
  {
    id: 'dept-laboratuvar',
    name: 'Tıbbi Biyokimya ve Mikrobiyoloji Laboratuvarı',
    code: 'LAB',
    headUserId: 'user-9',
    headUserName: 'Uzm. Dr. Nazlı Keskin',
    riskCategory: 'STANDART',
    totalAudits: 5,
    lastScore: 91.5
  },
  {
    id: 'dept-dogumhane',
    name: 'Kadın Doğum ve Doğumhane Ünitesi',
    code: 'KDN',
    headUserId: 'user-10',
    headUserName: 'Op. Dr. Berna Şahin',
    riskCategory: 'YÜKSEK',
    totalAudits: 4,
    lastScore: 84.0
  }
];

export const USERS: User[] = [
  {
    id: 'user-1',
    name: 'Dr. Merve Aydın',
    title: 'Kalite Yönetim Direktörü & Baş Denetçi',
    departmentId: 'dept-kalite',
    departmentName: 'Kalite ve Akreditasyon Birimi',
    email: 'merve.aydin@hastane.saglik.gov.tr',
    maskedEmail: 'm***e.a***n@hastane.saglik.gov.tr',
    phone: '0532 948 11 22',
    maskedPhone: '0532 *** ** 22',
    tcMasked: '241******80',
    role: 'ADMIN',
    isAuditorQualified: true
  },
  {
    id: 'user-2',
    name: 'Prof. Dr. Kemal Vural',
    title: 'Başhekim Yardımcısı & SKS Komisyon Başkanı',
    departmentId: 'dept-yonetim',
    departmentName: 'Hastane Başhekimliği',
    email: 'kemal.vural@hastane.saglik.gov.tr',
    maskedEmail: 'k***l.v***l@hastane.saglik.gov.tr',
    phone: '0533 421 88 90',
    maskedPhone: '0533 *** ** 90',
    tcMasked: '118******42',
    role: 'ADMIN',
    isAuditorQualified: true
  },
  {
    id: 'user-3',
    name: 'Doç. Dr. Ahmet Erdem',
    title: 'Acil Tıp Anabilim Dalı Sorumlusu',
    departmentId: 'dept-acil',
    departmentName: 'Acil Servis ve Travma Ünitesi',
    email: 'ahmet.erdem@hastane.saglik.gov.tr',
    maskedEmail: 'a***t.e***m@hastane.saglik.gov.tr',
    phone: '0542 331 45 67',
    maskedPhone: '0542 *** ** 67',
    tcMasked: '394******16',
    role: 'DEPARTMENT_HEAD',
    isAuditorQualified: false
  },
  {
    id: 'user-4',
    name: 'Prof. Dr. Sevda Yıldız',
    title: 'Ameliyathane Koordinatörü',
    departmentId: 'dept-ameliyathane',
    departmentName: 'Ameliyathane ve Anesteziyoloji',
    email: 'sevda.yildiz@hastane.saglik.gov.tr',
    maskedEmail: 's***a.y***z@hastane.saglik.gov.tr',
    phone: '0505 889 77 12',
    maskedPhone: '0505 *** ** 12',
    tcMasked: '502******94',
    role: 'DEPARTMENT_HEAD',
    isAuditorQualified: false
  },
  {
    id: 'user-5',
    name: 'Uzm. Dr. Bülent Kaya',
    title: 'Yoğun Bakım Ünitesi Sorumlu Hekimi',
    departmentId: 'dept-yogun-bakim',
    departmentName: 'Genel Yoğun Bakım Ünitesi (3. Basamak)',
    email: 'bulent.kaya@hastane.saglik.gov.tr',
    maskedEmail: 'b***t.k***a@hastane.saglik.gov.tr',
    phone: '0535 220 90 81',
    maskedPhone: '0535 *** ** 81',
    tcMasked: '481******30',
    role: 'DEPARTMENT_HEAD',
    isAuditorQualified: false
  },
  {
    id: 'user-6',
    name: 'Ecz. Elif Candan',
    title: 'Baş Eczacı & İlaç Güvenlik Sorumlusu',
    departmentId: 'dept-eczane',
    departmentName: 'Hastane Eczanesi ve İlaç Yönetimi',
    email: 'elif.candan@hastane.saglik.gov.tr',
    maskedEmail: 'e***f.c***n@hastane.saglik.gov.tr',
    phone: '0530 654 32 10',
    maskedPhone: '0530 *** ** 10',
    tcMasked: '172******58',
    role: 'DEPARTMENT_HEAD',
    isAuditorQualified: false
  },
  {
    id: 'user-7',
    name: 'Uzm. Hem. Nilgün Öz',
    title: 'Enfeksiyon Kontrol Hemşiresi & İç Denetçi',
    departmentId: 'dept-enfeksiyon',
    departmentName: 'Enfeksiyon Kontrol Komitesi',
    email: 'nilgun.oz@hastane.saglik.gov.tr',
    maskedEmail: 'n***n.o***z@hastane.saglik.gov.tr',
    phone: '0544 712 00 34',
    maskedPhone: '0544 *** ** 34',
    tcMasked: '629******22',
    role: 'AUDITOR',
    isAuditorQualified: true
  },
  {
    id: 'user-8',
    name: 'Müh. Selim Demir',
    title: 'Biyomedikal ve Tesis Güvenlik Uzmanı',
    departmentId: 'dept-biyomedikal',
    departmentName: 'Biyomedikal Hizmetler',
    email: 'selim.demir@hastane.saglik.gov.tr',
    maskedEmail: 's***m.d***r@hastane.saglik.gov.tr',
    phone: '0536 123 45 67',
    maskedPhone: '0536 *** ** 67',
    tcMasked: '304******72',
    role: 'AUDITOR',
    isAuditorQualified: true
  },
  {
    id: 'user-9',
    name: 'Av. Zeynep Turan',
    title: 'KVKK ve Hasta Hakları Hukuk Müşaviri',
    departmentId: 'dept-hukuk',
    departmentName: 'Hukuk ve Uyum Müşavirliği',
    email: 'zeynep.turan@hastane.saglik.gov.tr',
    maskedEmail: 'z***p.t***n@hastane.saglik.gov.tr',
    phone: '0555 819 01 23',
    maskedPhone: '0555 *** ** 23',
    tcMasked: '411******08',
    role: 'AUDITOR',
    isAuditorQualified: true
  }
];

export const INITIAL_QUESTIONS: AuditQuestion[] = [
  // ==========================================================================
  // KARADENİZ TEKNİK ÜNİVERSİTESİ FARABİ HASTANESİ - EN.FR.01 EL HİJYENİ GÖZLEM FORMU DENETİM SETİ
  // ==========================================================================
  {
    id: 'q-enf-fr01-1',
    departmentId: 'dept-acil',
    standardType: 'SKS',
    standardCode: 'SKS.ENF.01.FR01',
    dimension: 'Enfeksiyon Kontrolü - Dokümantasyon & Form Geçerliliği',
    questionText: 'Bölümde kullanılan "EN.FR.01 El Hijyeni Gözlem Formu" Kalite Yönetim Birimi onaylı en güncel revizyon (Rev.04 / 15.09.2023) formatında mıdır; form üzerindeki Bölüm, Gözlemcinin Adı-Soyadı, Gözlem Tarihi ve Saati alanları eksiksiz doldurulmakta mıdır?',
    guidanceText: 'EN.FR.01 formunun üst bilgileri kontrol edilir. İsimsiz, tarihsiz veya eski revizyonlu (Rev.03 ve öncesi) form kullanımı uygunsuzluk kabul edilir.',
    weight: 1,
    isActive: true,
    createdAt: '2026-02-01T08:00:00Z',
    updatedAt: '2026-02-01T08:00:00Z'
  },
  {
    id: 'q-enf-fr01-2',
    departmentId: 'dept-acil',
    standardType: 'SKS',
    standardCode: 'SKS.ENF.02.FR01',
    dimension: 'Enfeksiyon Kontrolü - 5 Endikasyon Kuralı',
    questionText: 'Bölümde DSÖ ve SKS El Hijyeni 5 Endikasyonu (1. Hasta İle Temas Öncesi, 2. Aseptik İşlemler Öncesi, 3. Vücut Sıvılarına Temastan Sonra, 4. Hasta İle Temas Sonrası, 5. Hasta Çevresi İle Temas Sonrası) çerçevesinde "EN.FR.01" formuyla düzenli fırsat gözlemleri yapılmakta ve kayıt altına alınmakta mıdır?',
    guidanceText: 'EN.FR.01 formundaki 5 endikasyon sütunları incelenir. "Hasta Çevresiyle Temas Sonrası" ve "Aseptik İşlemler Öncesi" gözlemlerinin eksiksiz yapıldığı doğrulanır.',
    weight: 1.5,
    isActive: true,
    createdAt: '2026-02-01T08:00:00Z',
    updatedAt: '2026-02-01T08:00:00Z'
  },
  {
    id: 'q-enf-fr01-3',
    departmentId: 'dept-acil',
    standardType: 'SKS',
    standardCode: 'SKS.ENF.03.FR01',
    dimension: 'Enfeksiyon Kontrolü - Meslek Grupları ve Unvan Dağılımı',
    questionText: '"EN.FR.01" formu ile yapılan saha denetimlerinde gözlemler yalnızca hemşirelerle sınırlı kalmayıp; formda yer alan Doktor, Hemşire, Teknisyen ve Diğer Sağlık Personeli (Temizlik) unvanlarının her biri için orantılı ve tarafsız şekilde gerçekleştirilmekte midir?',
    guidanceText: 'Formun unvan satırları incelenir. Hekim ve temizlik personeli gözlemlerinin toplam gözlemlerin en az %20\'sini oluşturması ve bağımsız gözlemcilerce tutulması denetlenir.',
    weight: 1,
    isActive: true,
    createdAt: '2026-02-01T08:00:00Z',
    updatedAt: '2026-02-01T08:00:00Z'
  },
  {
    id: 'q-enf-fr01-4',
    departmentId: 'dept-yogun-bakim',
    standardType: 'TUSKA',
    standardCode: 'TUSKA.IND.08.FR01',
    dimension: 'Klinik İndikatör - Eldiven Suistimali & Form Dipnot Kuralı',
    questionText: '"EN.FR.01" formu dipnot kuralı ("El Hijyeni Gerekliliğinde Yıkama ve Ovma Yapılmamışsa, İşlemde Eldiven Kullanılmışsa Eldiven Seçeneği İşaretlenecek") uyarınca; personelin eldiveni el hijyeni alternatifi olarak hatalı kullanması formda takip edilmekte ve eldiven suistimalini önleyici eğitimler verilmekte midir?',
    guidanceText: 'Formdaki "Eldiven" sütunu işaretlemeleri incelenir. El hijyeni eylemi yapmadan sadece eldiven giyilmesi kural ihlali sayılır; eldiven kullanım oranı yüksekse DİF açılmalıdır.',
    weight: 1.5,
    isActive: true,
    createdAt: '2026-02-01T08:00:00Z',
    updatedAt: '2026-02-01T08:00:00Z'
  },
  {
    id: 'q-enf-fr01-5',
    departmentId: 'dept-yogun-bakim',
    standardType: 'SKS',
    standardCode: 'SKS.ENF.05.FR01',
    dimension: 'Tesis Güvenliği & Antiseptik Altyapısı (Ovma vs Yıkama)',
    questionText: 'Formda tanımlanan YIKAMA (su ve medikal sabunla 40-60 sn) ve OVMA (alkol bazlı antiseptikle 20-30 sn) eylemleri için; klinik alanda lavabolarda medikal sabun/kâğıt havlu, hasta başlarında ve tedavi arabalarında dolu ve çalışır el antiseptiği dispenserleri kesintisiz bulunmakta mıdır?',
    guidanceText: 'Klinikte fiziki inceleme yapılır. Boş el antiseptiği dispenserleri, bozuk pompalar veya sabunsuz lavabolar tespit edilirse uygunsuzluk yazılır.',
    weight: 1,
    isActive: true,
    createdAt: '2026-02-01T08:00:00Z',
    updatedAt: '2026-02-01T08:00:00Z'
  },
  {
    id: 'q-enf-fr01-6',
    departmentId: 'dept-yogun-bakim',
    standardType: 'TUSKA',
    standardCode: 'TUSKA.IND.09.FR01',
    dimension: 'Klinik Kalite - El Hijyeni Uyum İndikatörü (%85 Eşiği)',
    questionText: '"EN.FR.01" form verileri Enfeksiyon Kontrol Komitesi tarafından konsolide edilerek birim bazlı El Hijyeni Uyum Oranı ([Yıkama + Ovma] / Fırsat * 100) aylık hesaplanmakta ve hedeflenen minimum %85 uyum seviyesi sağlanmakta mıdır?',
    guidanceText: 'Son 3 aylık birim el hijyeni uyum raporları incelenir. Uyum oranı %85\'in altında kalan birimler için başlatılan DİF kayıtları ve kök neden analizleri denetlenir.',
    weight: 2,
    isActive: true,
    createdAt: '2026-02-01T08:00:00Z',
    updatedAt: '2026-02-01T08:00:00Z'
  },
  // Acil Servis Diğer Soruları
  {
    id: 'q-acil-1',
    departmentId: 'dept-acil',
    standardType: 'SKS',
    standardCode: 'SKS.ACIL.01.01',
    dimension: 'Acil Sağlık Hizmetleri',
    questionText: 'Acil servise başvuran tüm hastaların triyaj uygulaması (Kırmızı, Sarı, Yeşil alan) Sağlık Bakanlığı Triyaj Rehberi kriterlerine uygun olarak yapılmakta ve HBYS sistemine anlık kaydedilmekte midir?',
    guidanceText: 'Triyaj formları, triyaj hemşiresi yetkinlik belgesi ve rastgele 5 acil başvuru kaydı incelenir.',
    weight: 1,
    isActive: true,
    createdAt: '2026-01-10T08:00:00Z',
    updatedAt: '2026-01-10T08:00:00Z'
  },
  {
    id: 'q-acil-2',
    departmentId: 'dept-acil',
    standardType: 'SKS',
    standardCode: 'SKS.ACIL.02.03',
    dimension: 'Acil İlaç ve Resüsitasyon Yönetimi',
    questionText: 'Acil resüsitasyon arabasında (Crash Cart) bulunan ilaç ve tıbbi sarf malzemelerin miat ve kritik stok kontrolleri günlük/vardiya bazında karekodlu/tarihli kontrol çizelgesi ile eksiksiz takip edilmekte midir?',
    guidanceText: 'Acil arabası kilit numarası defteri, miat kontrol formları ve defibrilatör test çıktıları denetlenir.',
    weight: 1,
    isActive: true,
    createdAt: '2026-01-10T08:00:00Z',
    updatedAt: '2026-01-10T08:00:00Z'
  },
  {
    id: 'q-acil-3',
    departmentId: 'dept-acil',
    standardType: 'TUSKA',
    standardCode: 'TUSKA.KLN.ACIL.04',
    dimension: 'Hasta Güvenliği & İletişim',
    questionText: 'Mavi Kod (2222) çağrısı yapıldığında müdahale ekibinin olay yerine ulaşma süresi 3 dakikanın altında mıdır ve tatbikat kayıtları düzenli tutulmakta mıdır?',
    guidanceText: 'Son 6 aya ait HBYS Mavi Kod log kayıtları, çağrı santrali dökümleri ve tatbikat tutanakları incelenir.',
    weight: 1,
    isActive: true,
    createdAt: '2026-01-10T08:00:00Z',
    updatedAt: '2026-01-10T08:00:00Z'
  },
  {
    id: 'q-acil-4',
    departmentId: 'dept-acil',
    standardType: 'ISO_9001',
    standardCode: 'ISO9001:8.5.1',
    dimension: 'Operasyonel Kontrol & Süreç',
    questionText: 'Acil servis kritik laboratuvar testleri ve acil radyolojik görüntüleme raporlama süreleri belirlenen hedef süreler (Turnaround Time) içerisinde sonuçlandırılmakta mıdır?',
    guidanceText: 'Troponin, Kan Gazı ve Beyin BT çekim-raporlama süre logları incelenir.',
    weight: 1,
    isActive: true,
    createdAt: '2026-01-10T08:00:00Z',
    updatedAt: '2026-01-10T08:00:00Z'
  },
  {
    id: 'q-acil-5',
    departmentId: 'dept-acil',
    standardType: 'ISO_27001',
    standardCode: 'ISO27001:A.8.1',
    dimension: 'Bilgi Güvenliği & KVKK',
    questionText: 'Triyaj ve muayene desklerindeki bilgisayar ekranlarında hasta mahremiyet filtreleri takılı mıdır ve kullanıcılar oturumlarını açık bırakmamakta mıdır?',
    guidanceText: 'Oturum zaman aşımı kuralı (5 dk kilit) ve hasta bilgilerinin dışarıdan görünürlüğü fiziki olarak kontrol edilir.',
    weight: 1,
    isActive: true,
    createdAt: '2026-01-10T08:00:00Z',
    updatedAt: '2026-01-10T08:00:00Z'
  },

  // Yoğun Bakım
  {
    id: 'q-yb-1',
    departmentId: 'dept-yogun-bakim',
    standardType: 'SKS',
    standardCode: 'SKS.YB.01.04',
    dimension: 'Enfeksiyon Kontrolü',
    questionText: 'Ventilatör İlişkili Pnömoni (VİP) önleme paketi (başın 30-45 derece yükseltilmesi, subglottik aspirasyon, klorheksidin ile ağız bakımı) yoğun bakım hemşire gözlem formlarına düzenli işlenmekte midir?',
    guidanceText: 'Yatan 5 yoğun bakım hastasının son 48 saatlik hemşire bakım çizelgeleri ve oral bakım sıklığı kontrol edilir.',
    weight: 1,
    isActive: true,
    createdAt: '2026-01-12T08:00:00Z',
    updatedAt: '2026-01-12T08:00:00Z'
  },
  {
    id: 'q-yb-2',
    departmentId: 'dept-yogun-bakim',
    standardType: 'SKS',
    standardCode: 'SKS.YB.03.02',
    dimension: 'İlaç Güvenliği',
    questionText: 'Yoğun bakım ünitesinde kullanılan Yüksek Riskli İlaçlar (Potasyum klorür ampulleri, insülin, heparin vb.) kırmızı etiketle ayrılmış mıdır ve çift kontrol (double check) protokolü uygulanmakta mıdır?',
    guidanceText: 'İlaç hazırlama alanı, infüzyon pompası etiketleri ve çift imza uygulaması denetlenir.',
    weight: 1,
    isActive: true,
    createdAt: '2026-01-12T08:00:00Z',
    updatedAt: '2026-01-12T08:00:00Z'
  },
  {
    id: 'q-yb-3',
    departmentId: 'dept-yogun-bakim',
    standardType: 'TUSKA',
    standardCode: 'TUSKA.IND.08',
    dimension: 'Klinik İndikatör & El Hijyeni',
    questionText: 'Yoğun bakım ünitesi hasta başı dezenfektan tüketim oranı ve personelin 5 endikasyon el hijyeni uyum skoru %85 hedef seviyesini karşılamakta mıdır?',
    guidanceText: 'Enfeksiyon komitesi son 3 aylık gizli gözlem raporu ve litre/hasta-günü sarfiyat verileri.',
    weight: 1,
    isActive: true,
    createdAt: '2026-01-12T08:00:00Z',
    updatedAt: '2026-01-12T08:00:00Z'
  },
  {
    id: 'q-yb-4',
    departmentId: 'dept-yogun-bakim',
    standardType: 'ISO_9001',
    standardCode: 'ISO9001:7.1.5',
    dimension: 'İzleme ve Ölçme Cihazları',
    questionText: 'Ünitedeki tüm mekanik ventilatörler, hasta başı monitörleri ve infüzyon pompalarının periyodik kalibrasyon ve biyomedikal test etiketleri güncel midir?',
    guidanceText: 'Biyomedikal kalibrasyon sertifikaları, cihaz üzerindeki yeşil test etiketleri kontrol edilir.',
    weight: 1,
    isActive: true,
    createdAt: '2026-01-12T08:00:00Z',
    updatedAt: '2026-01-12T08:00:00Z'
  },

  // Ameliyathane
  {
    id: 'q-aml-1',
    departmentId: 'dept-ameliyathane',
    standardType: 'SKS',
    standardCode: 'SKS.AML.01.01',
    dimension: 'Cerrahi Güvenlik',
    questionText: 'Dünya Sağlık Örgütü ve Sağlık Bakanlığı Güvenli Cerrahi Kontrol Listesi (Giriş, Mola, Çıkış aşamaları) cerrahi ekip tarafından ameliyathanede sözlü teyit edilerek tam doldurulmakta mıdır?',
    guidanceText: 'Rastgele seçilen 10 kapalı ameliyat dosyası ve video/ses kayıt teyidi incelenir.',
    weight: 1,
    isActive: true,
    createdAt: '2026-01-15T08:00:00Z',
    updatedAt: '2026-01-15T08:00:00Z'
  },
  {
    id: 'q-aml-2',
    departmentId: 'dept-ameliyathane',
    standardType: 'SKS',
    standardCode: 'SKS.AML.02.05',
    dimension: 'Havalandırma ve İklimlendirme',
    questionText: 'Ameliyathane salonlarında pozitif basınç farkları, sıcaklık (20-23°C), bağıl nem (%30-60) ve HEPA filtre partikül sayım değerleri otomasyon sisteminde sürekli takip edilip kayıt altına alınmakta mıdır?',
    guidanceText: 'Bina yönetim otomasyonu (BMS) basınç logları, salon diferansiyel manometreleri yerinde okunur.',
    weight: 1,
    isActive: true,
    createdAt: '2026-01-15T08:00:00Z',
    updatedAt: '2026-01-15T08:00:00Z'
  },
  {
    id: 'q-aml-3',
    departmentId: 'dept-ameliyathane',
    standardType: 'TUSKA',
    standardCode: 'TUSKA.IND.12',
    dimension: 'Cerrahi Alan Enfeksiyonu Önleme',
    questionText: 'Profilaktik antibiyotik uygulaması ameliyat insizyonundan önceki 60 dakika içinde anestezi hekimi tarafından uygulanmakta ve formda kayıt altına alınmakta mıdır?',
    guidanceText: 'Anestezi takip formları ve enfeksiyon komitesi profilaksi sürveyans formları.',
    weight: 1,
    isActive: true,
    createdAt: '2026-01-15T08:00:00Z',
    updatedAt: '2026-01-15T08:00:00Z'
  },

  // Eczane
  {
    id: 'q-ecz-1',
    departmentId: 'dept-eczane',
    standardType: 'SKS',
    standardCode: 'SKS.ECZ.01.03',
    dimension: 'Soğuk Zincir Yönetimi',
    questionText: 'Buzdolaplarında saklanan ilaç ve aşıların sıcaklıkları (+2 ile +8 °C) otomatik sıcaklık takip sistemi ve kalibre edilmiş dijital datalogger ile 7/24 izlenmekte, limit aşımlarında SMS/sesli alarm tetiklenmekte midir?',
    guidanceText: 'Son 30 günlük sıcaklık grafikleri, alarm test kayıtları ve jeneratör beslemeli priz durumu.',
    weight: 1,
    isActive: true,
    createdAt: '2026-01-20T08:00:00Z',
    updatedAt: '2026-01-20T08:00:00Z'
  },
  {
    id: 'q-ecz-2',
    departmentId: 'dept-eczane',
    standardType: 'SKS',
    standardCode: 'SKS.ECZ.02.01',
    dimension: 'Narkotik ve Psikotrop İlaçlar',
    questionText: 'Yeşil ve kırmızı reçeteye tabi narkotik ilaçlar çift kilitli çelik kasada saklanmakta, devir teslimleri ampul sayısı ve seri numarası bazında nöbet defterine karşılıklı imzalanarak yapılmakta mıdır?',
    guidanceText: 'Narkotik kasa defteri, fiziki stok sayımı ile HBYS kaydı karşılaştırması.',
    weight: 1,
    isActive: true,
    createdAt: '2026-01-20T08:00:00Z',
    updatedAt: '2026-01-20T08:00:00Z'
  },

  // Merkezi Sterilizasyon Ünitesi
  {
    id: 'q-msu-1',
    departmentId: 'dept-msu',
    standardType: 'SKS',
    standardCode: 'SKS.MSU.01.02',
    dimension: 'Sterilizasyon Güvencesi',
    questionText: 'Buhar otoklavlarında her gün ilk çevrimde Bowie-Dick testi yapılmakta ve her yükte Class 5/6 kimyasal indikatör ile biyolojik indikatör testleri eksiksiz uygulanıp dijital arşivlenmekte midir?',
    guidanceText: 'Bowie-Dick test kartları, otoklav çıktısı grafik çıktısı ve biyolojik inkübasyon kuluçka defteri.',
    weight: 1,
    isActive: true,
    createdAt: '2026-01-22T08:00:00Z',
    updatedAt: '2026-01-22T08:00:00Z'
  },
  {
    id: 'q-msu-2',
    departmentId: 'dept-msu',
    standardType: 'ISO_9001',
    standardCode: 'ISO9001:8.5.2',
    dimension: 'İzlenebilirlik',
    questionText: 'Steril edilen tüm cerrahi setlerin üzerinde yük no, otoklav no, çevrim tarihi, sterilizasyon yöntemi ve son kullanma tarihini içeren karekodlu barkod etiketi bulunmakta mıdır?',
    guidanceText: 'Depolama alanındaki rastgele 5 set taranarak ameliyathanedeki hasta dosyasıyla eşleşmesi kontrol edilir.',
    weight: 1,
    isActive: true,
    createdAt: '2026-01-22T08:00:00Z',
    updatedAt: '2026-01-22T08:00:00Z'
  }
];

export const INITIAL_DIFS: DifRecord[] = [
  {
    id: 'dif-1',
    difNumber: 'DIF-2026-081',
    auditId: 'audit-1',
    questionId: 'q-acil-2',
    standardCode: 'SKS.ACIL.02.03',
    departmentId: 'dept-acil',
    departmentName: 'Acil Servis ve Travma Ünitesi',
    nonConformityDescription: 'Acil Servis Resüsitasyon odasındaki 2 No\'lu Crash Cart üzerinde bulunan 2 adet Atropin sülfat ampulünün miat kontrol kartında imza eksikliği tespit edilmiş, kilit numarasının son vardiya defteri ile uyuşmadığı görülmüştür.',
    rootCauseAnalysis: 'Nöbet devir teslim saatlerindeki yoğun travma vakaları nedeniyle nöbetçi hemşirelerin araba kilit kontrolünü geciktirmesi ve dijital karekod okutma terminalinin arızalanması.',
    actionPlan: '1. Acil resüsitasyon arabaları için tablet tabanlı anlık karekodlu dijital miat kontrol uygulamasına geçilecek. 2. Vardiya sorumlusu hemşirelere 2 gün içinde hatırlatma eğitimi verilecek. 3. Yedek karekod terminali temin edilecek.',
    assignedUserId: 'user-3',
    assignedUserName: 'Doç. Dr. Ahmet Erdem',
    assignedUserTitle: 'Acil Tıp Anabilim Dalı Sorumlusu',
    targetDate: '2026-10-15',
    priority: 'KRITIK',
    status: 'INCELEMEDE',
    resolutionNotes: 'Tablet tabanlı yazılım kuruldu, test süreci devam ediyor.',
    openedByUserId: 'user-1',
    openedByUserName: 'Dr. Merve Aydın',
    createdAt: '2026-09-18T10:30:00Z',
    updatedAt: '2026-09-20T14:15:00Z'
  },
  {
    id: 'dif-2',
    difNumber: 'DIF-2026-082',
    auditId: 'audit-2',
    questionId: 'q-yb-1',
    standardCode: 'SKS.YB.01.04',
    departmentId: 'dept-yogun-bakim',
    departmentName: 'Genel Yoğun Bakım Ünitesi (3. Basamak)',
    nonConformityDescription: 'Yoğun bakım yatak 4 ve 7\'deki entübe hastaların hemşire gözlem formlarında klorheksidinli ağız bakımı saatlerinin 8 saatlik periyot yerine düzensiz aralıklarla yapıldığı ve aspirasyon basınç göstergesinin kalibrasyon süresinin dolduğu tespit edilmiştir.',
    rootCauseAnalysis: 'Üniteye yeni başlayan 3 hemşirenin VİP protokolü oryantasyonunun henüz tamamlanmamış olması ve biyomedikal kalibrasyon talebinin iletilmemesi.',
    actionPlan: 'Tüm yoğun bakım personeline VİP Demeti eğitimi tazelenecek. Biyomedikal birimine acil iş emri açılarak aspirasyon regülatörleri kalibre edilecek.',
    assignedUserId: 'user-5',
    assignedUserName: 'Uzm. Dr. Bülent Kaya',
    assignedUserTitle: 'Yoğun Bakım Ünitesi Sorumlu Hekimi',
    targetDate: '2026-10-20',
    priority: 'YUKSEK',
    status: 'ACIK',
    openedByUserId: 'user-7',
    openedByUserName: 'Uzm. Hem. Nilgün Öz',
    createdAt: '2026-09-22T11:00:00Z',
    updatedAt: '2026-09-22T11:00:00Z'
  },
  {
    id: 'dif-3',
    difNumber: 'DIF-2026-079',
    auditId: 'audit-3',
    questionId: 'q-acil-5',
    standardCode: 'ISO27001:A.8.1',
    departmentId: 'dept-acil',
    departmentName: 'Acil Servis ve Travma Ünitesi',
    nonConformityDescription: 'Acil servis triyaj kabul bankosundaki 2 adet HBYS terminalinde gizlilik filtresi bulunmadığı ve bekleme salonundaki hasta yakınlarının diğer hastaların tanı bilgilerini görebildiği KVKK uyumsuzluğu saptanmıştır.',
    rootCauseAnalysis: 'Mevcut gizlilik filtrelerinin temizlik esnasında hasar görmesi ve yeni filtre talebinin BT birimine onaylanmaması.',
    actionPlan: 'Bilgi İşlem Birimi tarafından 3 adet 24 inç polarize 3M gizlilik filtresi takıldı ve ekran koruyucu kilidi 3 dakikaya çekildi.',
    assignedUserId: 'user-3',
    assignedUserName: 'Doç. Dr. Ahmet Erdem',
    assignedUserTitle: 'Acil Tıp Anabilim Dalı Sorumlusu',
    targetDate: '2026-09-28',
    closedDate: '2026-09-27',
    priority: 'ORTA',
    status: 'DOGRULANDI_KAPATILDI',
    resolutionNotes: 'Filtreler takıldı, yerinde denetimle doğrulandı ve fotoğraflandı. KVKK kapatma onayı verildi.',
    openedByUserId: 'user-9',
    openedByUserName: 'Av. Zeynep Turan',
    createdAt: '2026-09-12T09:15:00Z',
    updatedAt: '2026-09-27T16:00:00Z'
  },
  {
    id: 'dif-4',
    difNumber: 'DIF-2026-077',
    auditId: 'audit-4',
    questionId: 'q-msu-1',
    standardCode: 'SKS.MSU.01.02',
    departmentId: 'dept-msu',
    departmentName: 'Merkezi Sterilizasyon Ünitesi (MSÜ)',
    nonConformityDescription: 'MSÜ 2 No\'lu Otoklavda 14 Eylül tarihindeki çevrim çıktısında vakum kaçak testi değerinin sınırda çıkmasına rağmen servis çağrılmadan 1 çevrim daha çalıştırıldığı saptanmıştır.',
    rootCauseAnalysis: 'Acil ameliyat cerrahi set baskısı nedeniyle teknisyenin tolerans sınırını aşarak çevrim başlatması.',
    actionPlan: 'Otoklav vakum sızdırmazlık contası yenilendi. Yetkili servis validasyon raporu alındı. MSÜ teknisyenlerine uyarı ve süreç protokolü tebliğ edildi.',
    assignedUserId: 'user-7',
    assignedUserName: 'Uzm. Hem. Nilgün Öz',
    assignedUserTitle: 'Enfeksiyon Kontrol Hemşiresi',
    targetDate: '2026-09-25',
    closedDate: '2026-09-24',
    priority: 'KRITIK',
    status: 'DOGRULANDI_KAPATILDI',
    resolutionNotes: 'Validasyon testi başarıyla tamamlandı. Bowie-Dick testi temiz.',
    openedByUserId: 'user-1',
    openedByUserName: 'Dr. Merve Aydın',
    createdAt: '2026-09-15T14:00:00Z',
    updatedAt: '2026-09-24T17:00:00Z'
  }
];

export const INITIAL_AUDITS: AuditRecord[] = [
  {
    id: 'audit-1',
    period: '2026/Çeyrek 3',
    departmentId: 'dept-acil',
    departmentName: 'Acil Servis ve Travma Ünitesi',
    auditType: 'RUTIN',
    plannedDate: '2026-09-18',
    completedDate: '2026-09-18',
    status: 'TAMAMLANDI',
    leadAuditorId: 'user-1',
    leadAuditorName: 'Dr. Merve Aydın',
    totalQuestions: 5,
    answeredQuestions: 5,
    totalScore: 350,
    maxPossibleScore: 500,
    successRate: 70.0,
    totalDifsOpened: 2,
    answers: [
      { questionId: 'q-acil-1', standardCode: 'SKS.ACIL.01.01', choice: 'KARSI_LIYOR', score: 100, auditorNotes: 'Triyaj HBYS entegrasyonu başarılı.' },
      { questionId: 'q-acil-2', standardCode: 'SKS.ACIL.02.03', choice: 'KARSILAMIYOR', score: 0, difId: 'dif-1', auditorNotes: 'Crash cart miat ve kilit no tutarsız.' },
      { questionId: 'q-acil-3', standardCode: 'TUSKA.KLN.ACIL.04', choice: 'KARSI_LIYOR', score: 100, auditorNotes: 'Mavi kod ortalama yanıt süresi 2 dk 10 sn.' },
      { questionId: 'q-acil-4', standardCode: 'ISO9001:8.5.1', choice: 'KISMEN', score: 50, auditorNotes: 'Laboratuvar troponin sonucu bazen 45 dakikayı buluyor.' },
      { questionId: 'q-acil-5', standardCode: 'ISO27001:A.8.1', choice: 'KARSI_LIYOR', score: 100, auditorNotes: 'Filtreler yenilenmiş, kilit süreleri uygun.' }
    ],
    summaryNotes: 'Acil servis genel akış iyi ancak ilaç güvenliği ve resüsitasyon takip süreçlerinde acil iyileştirme zorunludur.',
    createdAt: '2026-09-10T09:00:00Z',
    updatedAt: '2026-09-18T16:00:00Z'
  },
  {
    id: 'audit-2',
    period: '2026/Çeyrek 3',
    departmentId: 'dept-yogun-bakim',
    departmentName: 'Genel Yoğun Bakım Ünitesi (3. Basamak)',
    auditType: 'ODAKLI',
    plannedDate: '2026-09-22',
    completedDate: '2026-09-22',
    status: 'TAMAMLANDI',
    leadAuditorId: 'user-7',
    leadAuditorName: 'Uzm. Hem. Nilgün Öz',
    totalQuestions: 4,
    answeredQuestions: 4,
    totalScore: 250,
    maxPossibleScore: 400,
    successRate: 62.5,
    totalDifsOpened: 1,
    answers: [
      { questionId: 'q-yb-1', standardCode: 'SKS.YB.01.04', choice: 'KARSILAMIYOR', score: 0, difId: 'dif-2', auditorNotes: 'Ağız bakımı aksamaları mevcut.' },
      { questionId: 'q-yb-2', standardCode: 'SKS.YB.03.02', choice: 'KARSI_LIYOR', score: 100, auditorNotes: 'Yüksek riskli ilaçlar çift kilitli ve kırmızı etiketli.' },
      { questionId: 'q-yb-3', standardCode: 'TUSKA.IND.08', choice: 'KISMEN', score: 50, auditorNotes: 'El hijyeni uyumu %76 düzeyinde ölçüldü.' },
      { questionId: 'q-yb-4', standardCode: 'ISO9001:7.1.5', choice: 'KARSI_LIYOR', score: 100, auditorNotes: 'Ventilatör kalibrasyonları güncel.' }
    ],
    summaryNotes: 'Enfeksiyon önleme demeti uygulamalarında acil eğitim ihtiyacı mevcuttur.',
    createdAt: '2026-09-15T11:00:00Z',
    updatedAt: '2026-09-22T15:30:00Z'
  },
  {
    id: 'audit-3',
    period: '2026/Çeyrek 3',
    departmentId: 'dept-ameliyathane',
    departmentName: 'Ameliyathane ve Anesteziyoloji',
    auditType: 'RUTIN',
    plannedDate: '2026-09-24',
    completedDate: '2026-09-24',
    status: 'TAMAMLANDI',
    leadAuditorId: 'user-1',
    leadAuditorName: 'Dr. Merve Aydın',
    totalQuestions: 3,
    answeredQuestions: 3,
    totalScore: 300,
    maxPossibleScore: 300,
    successRate: 100.0,
    totalDifsOpened: 0,
    answers: [
      { questionId: 'q-aml-1', standardCode: 'SKS.AML.01.01', choice: 'KARSI_LIYOR', score: 100, auditorNotes: 'Güvenli Cerrahi Kontrol Listesi tam ve sesli teyitli.' },
      { questionId: 'q-aml-2', standardCode: 'SKS.AML.02.05', choice: 'KARSI_LIYOR', score: 100, auditorNotes: 'Pozitif basınç ve HEPA filtre partikül sayımları standart.' },
      { questionId: 'q-aml-3', standardCode: 'TUSKA.IND.12', choice: 'KARSI_LIYOR', score: 100, auditorNotes: 'Profilaktik antibiyotik süreleri eksiksiz uyumlu.' }
    ],
    summaryNotes: 'Ameliyathane cerrahi güvenlik ve enfeksiyon kontrol standartlarında tam uyum sağlamıştır.',
    createdAt: '2026-09-16T10:00:00Z',
    updatedAt: '2026-09-24T18:00:00Z'
  },
  {
    id: 'audit-4',
    period: '2026/Çeyrek 3',
    departmentId: 'dept-eczane',
    departmentName: 'Hastane Eczanesi ve İlaç Yönetimi',
    auditType: 'RUTIN',
    plannedDate: '2026-09-26',
    completedDate: '2026-09-26',
    status: 'TAMAMLANDI',
    leadAuditorId: 'user-7',
    leadAuditorName: 'Uzm. Hem. Nilgün Öz',
    totalQuestions: 2,
    answeredQuestions: 2,
    totalScore: 200,
    maxPossibleScore: 200,
    successRate: 100.0,
    totalDifsOpened: 0,
    answers: [
      { questionId: 'q-ecz-1', standardCode: 'SKS.ECZ.01.03', choice: 'KARSI_LIYOR', score: 100, auditorNotes: 'Soğuk zincir sensörleri kalibre, limit aşımı yok.' },
      { questionId: 'q-ecz-2', standardCode: 'SKS.ECZ.02.01', choice: 'KARSI_LIYOR', score: 100, auditorNotes: 'Narkotik kasa defteri ve fiziksel stok birebir uyumlu.' }
    ],
    summaryNotes: 'Eczane ve ilaç yönetimi denetimi tam puan ile tamamlanmıştır.',
    createdAt: '2026-09-18T10:00:00Z',
    updatedAt: '2026-09-26T17:00:00Z'
  }
];

export const INITIAL_COMMISSIONS: AuditCommission[] = [
  {
    id: 'comm-1',
    title: '2026/Q3 Acil ve Yoğun Bakım SKS Ziyaret Komisyonu',
    departmentId: 'dept-acil',
    departmentName: 'Acil Servis ve Travma Ünitesi',
    auditDate: '2026-10-12',
    auditTime: '09:30',
    auditScope: 'SKS v6 Acil Sağlık Hizmetleri, Resüsitasyon İlaç Güvenliği ve TUSKA Hasta Güvenliği İndikatörleri Denetimi',
    members: [
      {
        userId: 'user-2',
        userName: 'Prof. Dr. Kemal Vural',
        userTitle: 'Başhekim Yrd.',
        userDepartment: 'Başhekimlik',
        role: 'KOMISYON_BASKANI',
        phone: '0533 421 88 90',
        email: 'kemal.vural@hastane.saglik.gov.tr'
      },
      {
        userId: 'user-1',
        userName: 'Dr. Merve Aydın',
        userTitle: 'Kalite Direktörü',
        userDepartment: 'Kalite Birimi',
        role: 'BAS_DENETCI',
        phone: '0532 948 11 22',
        email: 'merve.aydin@hastane.saglik.gov.tr'
      },
      {
        userId: 'user-7',
        userName: 'Uzm. Hem. Nilgün Öz',
        userTitle: 'Enfeksiyon Kontrol Uzmanı',
        userDepartment: 'Enfeksiyon Komitesi',
        role: 'DENETCI_UYE',
        phone: '0544 712 00 34',
        email: 'nilgun.oz@hastane.saglik.gov.tr'
      },
      {
        userId: 'user-8',
        userName: 'Müh. Selim Demir',
        userTitle: 'Biyomedikal Uzmanı',
        userDepartment: 'Biyomedikal',
        role: 'GOZLEMCI',
        phone: '0536 123 45 67',
        email: 'selim.demir@hastane.saglik.gov.tr'
      }
    ],
    isDispatched: true,
    dispatchedAt: '2026-10-01T08:15:00Z',
    createdAt: '2026-10-01T08:00:00Z'
  }
];

export const INITIAL_NOTIFICATIONS: NotificationLog[] = [
  {
    id: 'notif-1',
    channel: 'SMS',
    recipientName: 'Prof. Dr. Kemal Vural',
    recipientContact: '0533 *** ** 90',
    subject: 'SKS Denetim Görevlendirme Bildirimi',
    body: 'Sayın Prof. Dr. Kemal Vural, 12.10.2026 saat 09:30\'da Acil Servis ve Travma Ünitesi bünyesinde gerçekleştirilecek SKS ve TUSKA İç Denetiminde "Komisyon Başkanı" olarak görevlendirildiniz. Bilgilerinize arz olunur. - Kalite Direktörlüğü',
    commissionId: 'comm-1',
    departmentName: 'Acil Servis ve Travma Ünitesi',
    auditDate: '2026-10-12 09:30',
    status: 'ILETILDI',
    sentAt: '2026-10-01T08:15:22Z',
    gatewayResponseId: 'NETGSM-MSG-942188'
  },
  {
    id: 'notif-2',
    channel: 'EMAIL',
    recipientName: 'Prof. Dr. Kemal Vural',
    recipientContact: 'k***l.v***l@hastane.saglik.gov.tr',
    subject: '[SKS KALİTE DENETİMİ] Görevlendirme: Acil Servis ve Travma Ünitesi',
    body: 'Sayın Prof. Dr. Kemal Vural,\n\nSağlık Bakanlığı Sağlıkta Kalite Standartları (SKS v6) ve TUSKA Akreditasyon süreçleri kapsamında, 12 Ekim 2026 Pazartesi günü saat 09:30\'da Acil Servis ve Travma Ünitesi için planlanan kurum içi kalite denetiminde Denetim Komisyon Başkanı olarak atanmış bulunmaktasınız.\n\nDenetim Kapsamı: SKS v6 Acil Sağlık Hizmetleri, Resüsitasyon İlaç Güvenliği ve TUSKA İndikatörleri.\n\nSistem üzerinden denetim matrisine ve soru listesine erişmek için portala giriş yapabilirsiniz.\n\nSaygılarımızla,\nKalite ve Akreditasyon Yönetim Direktörlüğü',
    commissionId: 'comm-1',
    departmentName: 'Acil Servis ve Travma Ünitesi',
    auditDate: '2026-10-12 09:30',
    status: 'ILETILDI',
    sentAt: '2026-10-01T08:15:24Z',
    gatewayResponseId: 'SMTP-EXCHANGE-20261001-0815'
  },
  {
    id: 'notif-3',
    channel: 'SMS',
    recipientName: 'Dr. Merve Aydın',
    recipientContact: '0532 *** ** 22',
    subject: 'SKS Denetim Görevlendirme Bildirimi',
    body: 'Sayın Dr. Merve Aydın, 12.10.2026 saat 09:30\'da Acil Servis ve Travma Ünitesi bünyesinde gerçekleştirilecek SKS ve TUSKA İç Denetiminde "Baş Denetçi" olarak görevlendirildiniz. - Kalite Direktörlüğü',
    commissionId: 'comm-1',
    departmentName: 'Acil Servis ve Travma Ünitesi',
    auditDate: '2026-10-12 09:30',
    status: 'ILETILDI',
    sentAt: '2026-10-01T08:15:23Z',
    gatewayResponseId: 'NETGSM-MSG-942189'
  },
  {
    id: 'notif-4',
    channel: 'SMS',
    recipientName: 'Uzm. Hem. Nilgün Öz',
    recipientContact: '0544 *** ** 34',
    subject: 'SKS Denetim Görevlendirme Bildirimi',
    body: 'Sayın Uzm. Hem. Nilgün Öz, 12.10.2026 saat 09:30\'da Acil Servis ve Travma Ünitesi bünyesinde gerçekleştirilecek SKS ve TUSKA İç Denetiminde "Denetçi Üye" olarak görevlendirildiniz. - Kalite Direktörlüğü',
    commissionId: 'comm-1',
    departmentName: 'Acil Servis ve Travma Ünitesi',
    auditDate: '2026-10-12 09:30',
    status: 'ILETILDI',
    sentAt: '2026-10-01T08:15:25Z',
    gatewayResponseId: 'NETGSM-MSG-942190'
  }
];
