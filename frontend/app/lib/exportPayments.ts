export interface PaymentExportRow {
  date: string;
  student: string;
  email: string;
  course: string;
  gateway: string;
  amount: number | string;
  currency: string;
  status: string;
  transactionId: string;
}

const HEADERS = [
  "Date",
  "Student",
  "Email",
  "Course",
  "Gateway",
  "Amount",
  "Currency",
  "Status",
  "Transaction ID",
] as const;

const stamp = () => new Date().toISOString().slice(0, 10);

export async function exportPaymentsXlsx(rows: PaymentExportRow[]) {
  const XLSX = await import("xlsx");
  const data = rows.map((r) => [
    r.date,
    r.student,
    r.email,
    r.course,
    r.gateway,
    r.amount,
    r.currency,
    r.status,
    r.transactionId,
  ]);
  const ws = XLSX.utils.aoa_to_sheet([HEADERS as unknown as string[], ...data]);
  ws["!cols"] = [
    { wch: 12 }, { wch: 22 }, { wch: 26 }, { wch: 32 },
    { wch: 10 }, { wch: 10 }, { wch: 8 }, { wch: 10 }, { wch: 24 },
  ];
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Payments");
  XLSX.writeFile(wb, `payments-${stamp()}.xlsx`);
}

export async function exportPaymentsPdf(rows: PaymentExportRow[]) {
  const { jsPDF } = await import("jspdf");
  const autoTable = (await import("jspdf-autotable")).default;

  const doc = new jsPDF({ orientation: "landscape" });
  doc.setFontSize(16);
  doc.text("AYM Yoga School — Payments Report", 14, 16);
  doc.setFontSize(10);
  doc.setTextColor(120);
  doc.text(`Generated on ${new Date().toLocaleDateString("en-IN")} · ${rows.length} transactions`, 14, 23);

  autoTable(doc, {
    startY: 30,
    head: [HEADERS as unknown as string[]],
    body: rows.map((r) => [
      r.date ? new Date(r.date).toLocaleDateString("en-IN") : "",
      r.student,
      r.email,
      r.course,
      r.gateway,
      r.amount ?? "",
      r.currency,
      r.status,
      r.transactionId,
    ]),
    styles: { fontSize: 8, cellPadding: 2 },
    headStyles: { fillColor: [255, 122, 0], textColor: 255, fontStyle: "bold" },
    alternateRowStyles: { fillColor: [250, 250, 249] },
  });

  doc.save(`payments-${stamp()}.pdf`);
}
