import { DashboardStats, AuditRecord, DifRecord } from '../types';

/**
 * Exports data to CSV/Excel format with UTF-8 BOM so Microsoft Excel
 * properly opens Turkish characters (ç, ğ, ı, ö, ş, ü, İ).
 */
export function exportToExcel(
  stats: DashboardStats,
  audits: AuditRecord[],
  difs: DifRecord[]
) {
  const BOM = '\uFEFF';
  let csvContent = '';

  // 1. Özet Bölümü
  csvContent += `SAĞLIKTA KALİTE STANDARTLARI (SKS) DENETİM VE ZİYARET RAPORU\r\n`;
  csvContent += `Dönem;${stats.period}\r\n`;
  csvContent += `Rapor Oluşturma Tarihi;${new Date().toLocaleDateString('tr-TR')} ${new Date().toLocaleTimeString('tr-TR')}\r\n`;
  csvContent += `Toplam Denetim Sayısı;${stats.totalAudits}\r\n`;
  csvContent += `Ortalama Başarı Skoru;%${stats.averageScore}\r\n`;
  csvContent += `Toplam DİF Sayısı;${stats.totalDifs}\r\n`;
  csvContent += `Açık DİF Sayısı;${stats.openDifs}\r\n`;
  csvContent += `Kritik Öncelikli DİF;${stats.criticalDifs}\r\n\r\n`;

  // 2. Bölüm Bazlı Performans Tablosu
  csvContent += `BÖLÜM BAZLI SKS DENETİM PERFORMANSI\r\n`;
  csvContent += `Bölüm Adı;Başarı Puanı (%);DİF Sayısı;Uyumluluk Durumu\r\n`;
  stats.departmentPerformances.forEach((dept) => {
    csvContent += `"${dept.departmentName}";${dept.score};${dept.difCount};${dept.status}\r\n`;
  });
  csvContent += `\r\n`;

  // 3. Denetim Bulguları
  csvContent += `SKS UYUMLULUK DAĞILIMI\r\n`;
  csvContent += `Kategori;Adet;Yüzde (%)\r\n`;
  csvContent += `Karşılıyor (100 Puan);${stats.complianceBreakdown.karsiliyorCount};%${stats.complianceBreakdown.karsiliyorPercent}\r\n`;
  csvContent += `Kısmen Karşılıyor (50 Puan);${stats.complianceBreakdown.kismenCount};%${stats.complianceBreakdown.kismenPercent}\r\n`;
  csvContent += `Karşılamıyor (0 Puan);${stats.complianceBreakdown.karsilamiyorCount};%${stats.complianceBreakdown.karsilamiyorPercent}\r\n\r\n`;

  // 4. Açılan DİF Listesi
  csvContent += `DÜZELTİCİ İYİLEŞTİRİCİ FAALİYET (DİF) LİSTESİ\r\n`;
  csvContent += `DİF No;Bölüm;Standart Kodu;Öncelik;Durum;Sorumlu Personel;Hedef Tarih;Uygunsuzluk Tanımı;Aksiyon Planı\r\n`;
  difs.forEach((dif) => {
    const cleanDesc = (dif.nonConformityDescription || '').replace(/"/g, '""');
    const cleanAction = (dif.actionPlan || '').replace(/"/g, '""');
    csvContent += `"${dif.difNumber}";"${dif.departmentName}";"${dif.standardCode}";"${dif.priority}";"${dif.status}";"${dif.assignedUserName}";"${dif.targetDate}";"${cleanDesc}";"${cleanAction}"\r\n`;
  });

  const blob = new Blob([BOM + csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute(
    'download',
    `SKS_Kalite_Denetim_Raporu_${stats.period.replace(/[\/\\ ]/g, '_')}.csv`
  );
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Triggers a browser native print dialog with an isolated, clean printable
 * document view containing institutional hospital letterhead, accreditation seal,
 * tables, and signature blocks.
 */
export function printAuditReport(
  stats: DashboardStats,
  audits: AuditRecord[],
  difs: DifRecord[]
) {
  const printWindow = window.open('', '_blank');
  if (!printWindow) {
    alert('Lütfen tarayıcınızdan açılır pencerelere (pop-up) izin veriniz.');
    return;
  }

  const html = `
    <!DOCTYPE html>
    <html lang="tr">
    <head>
      <meta charset="UTF-8">
      <title>SKS Kalite Denetim ve Ziyaret Raporu - ${stats.period}</title>
      <style>
        body {
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
          color: #1e293b;
          margin: 40px;
          line-height: 1.5;
          font-size: 13px;
        }
        .header {
          border-bottom: 2px solid #0f172a;
          padding-bottom: 16px;
          margin-bottom: 24px;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }
        .logo-title {
          font-size: 18px;
          font-weight: 700;
          color: #0f172a;
          text-transform: uppercase;
        }
        .subtitle {
          color: #64748b;
          font-size: 12px;
          margin-top: 4px;
        }
        .badge {
          background-color: #f1f5f9;
          border: 1px solid #cbd5e1;
          padding: 4px 8px;
          border-radius: 4px;
          font-size: 11px;
          font-weight: 600;
        }
        .kpi-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 12px;
          margin-bottom: 24px;
        }
        .kpi-card {
          border: 1px solid #e2e8f0;
          border-radius: 6px;
          padding: 12px;
          background: #f8fafc;
        }
        .kpi-label {
          font-size: 11px;
          color: #64748b;
          text-transform: uppercase;
        }
        .kpi-value {
          font-size: 20px;
          font-weight: 700;
          color: #0f172a;
          margin-top: 4px;
        }
        h2 {
          font-size: 14px;
          font-weight: 700;
          color: #0f172a;
          border-left: 4px solid #0284c7;
          padding-left: 8px;
          margin-top: 24px;
          margin-bottom: 12px;
        }
        table {
          width: 100%;
          border-collapse: collapse;
          margin-bottom: 20px;
        }
        th, td {
          border: 1px solid #cbd5e1;
          padding: 8px 10px;
          text-align: left;
        }
        th {
          background-color: #f1f5f9;
          font-weight: 600;
          font-size: 11px;
          text-transform: uppercase;
        }
        .signatures {
          margin-top: 40px;
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 20px;
          text-align: center;
          page-break-inside: avoid;
        }
        .sig-box {
          border-top: 1px solid #94a3b8;
          padding-top: 8px;
        }
        .sig-title {
          font-size: 11px;
          color: #64748b;
        }
        @media print {
          body { margin: 20px; }
          button { display: none; }
        }
      </style>
    </head>
    <body>
      <div class="header">
        <div>
          <div class="logo-title">T.C. SAĞLIK BAKANLIĞI KURUM İÇİ KALİTE DENETİM RAPORU</div>
          <div class="subtitle">Sağlıkta Kalite Standartları (SKS v6) & TUSKA Akreditasyon İndikatörleri</div>
        </div>
        <div style="text-align: right;">
          <div class="badge">DÖNEM: ${stats.period}</div>
          <div style="font-size: 11px; color: #64748b; margin-top: 4px;">Rapor Tarihi: ${new Date().toLocaleDateString('tr-TR')}</div>
        </div>
      </div>

      <div class="kpi-grid">
        <div class="kpi-card">
          <div class="kpi-label">Toplam Denetim</div>
          <div class="kpi-value">${stats.totalAudits} Adet</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">Genel Başarı Ortalaması</div>
          <div class="kpi-value">%${stats.averageScore}</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">Toplam DİF Sayısı</div>
          <div class="kpi-value">${stats.totalDifs} Adet</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-label">Açık / Kritik DİF</div>
          <div class="kpi-value" style="color: #dc2626;">${stats.criticalDifs} Adet</div>
        </div>
      </div>

      <h2>Bölüm Bazlı SKS Denetim Sonuçları</h2>
      <table>
        <thead>
          <tr>
            <th>Bölüm / Poliklinik Adı</th>
            <th>Başarı Puanı</th>
            <th>DİF Sayısı</th>
            <th>Durum Değerlendirmesi</th>
          </tr>
        </thead>
        <tbody>
          ${stats.departmentPerformances
            .map(
              (dept) => `
            <tr>
              <td><strong>${dept.departmentName}</strong></td>
              <td>%${dept.score}</td>
              <td>${dept.difCount} Adet</td>
              <td>${dept.status === 'UYGUN' ? 'Standardı Karşılıyor' : dept.status === 'KRITIK' ? 'Kritik Risk / DİF Gerekli' : 'Gelişime Açık'}</td>
            </tr>
          `
            )
            .join('')}
        </tbody>
      </table>

      <h2>Tespit Edilen Düzeltici İyileştirici Faaliyetler (DİF Özeti)</h2>
      <table>
        <thead>
          <tr>
            <th>DİF No</th>
            <th>Bölüm</th>
            <th>Standart</th>
            <th>Öncelik</th>
            <th>Sorumlu</th>
            <th>Hedef Tarih</th>
            <th>Durum</th>
          </tr>
        </thead>
        <tbody>
          ${difs
            .slice(0, 6)
            .map(
              (dif) => `
            <tr>
              <td>${dif.difNumber}</td>
              <td>${dif.departmentName}</td>
              <td>${dif.standardCode}</td>
              <td>${dif.priority}</td>
              <td>${dif.assignedUserName}</td>
              <td>${dif.targetDate}</td>
              <td>${dif.status}</td>
            </tr>
          `
            )
            .join('')}
        </tbody>
      </table>

      <div class="signatures">
        <div class="sig-box">
          <strong>Dr. Merve Aydın</strong>
          <div class="sig-title">Kalite Yönetim Direktörü</div>
          <div style="height: 35px;"></div>
          <div style="font-size: 10px; color: #94a3b8;">İmza: _______________</div>
        </div>
        <div class="sig-box">
          <strong>Prof. Dr. Kemal Vural</strong>
          <div class="sig-title">Başhekim Yrd. / Komisyon Başkanı</div>
          <div style="height: 35px;"></div>
          <div style="font-size: 10px; color: #94a3b8;">İmza: _______________</div>
        </div>
        <div class="sig-box">
          <strong>Başhekimlik Makamı</strong>
          <div class="sig-title">Kurumsal Onay & Mühür</div>
          <div style="height: 35px;"></div>
          <div style="font-size: 10px; color: #94a3b8;">Kaşe / İmza</div>
        </div>
      </div>

      <script>
        window.onload = function() {
          window.print();
        }
      </script>
    </body>
    </html>
  `;

  printWindow.document.open();
  printWindow.document.write(html);
  printWindow.document.close();
}
