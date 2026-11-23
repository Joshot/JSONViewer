import * as XLSX from 'xlsx';

/**
 * Mengubah baris dan kolom menjadi format string CSV
 */
export function generateCsv(rows: Record<string, unknown>[], columns: string[]): string {
  if (rows.length === 0 || columns.length === 0) return '';

  const escapeCsv = (val: unknown): string => {
    if (val === null || val === undefined) return '';
    let str = typeof val === 'object' ? JSON.stringify(val) : String(val);
    if (str.includes(',') || str.includes('"') || str.includes('\n')) {
      str = `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const headerLine = columns.map(escapeCsv).join(',');
  const rowLines = rows.map((row) =>
    columns.map((col) => escapeCsv(row[col])).join(',')
  );

  return [headerLine, ...rowLines].join('\n');
}

/**
 * Menyimpan data ke file CSV dan memicu download di browser
 */
export function downloadCsv(filename: string, rows: Record<string, unknown>[], columns: string[]) {
  const csvContent = generateCsv(rows, columns);
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', filename.endsWith('.csv') ? filename : `${filename}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Menyimpan data ke file Excel (.xlsx) menggunakan package xlsx
 */
export function downloadExcel(
  filename: string,
  sheetName: string,
  rows: Record<string, unknown>[],
  columns: string[]
) {
  // Buat data array of objects yang hanya memuat kolom yang dipilih
  const exportData = rows.map((row) => {
    const item: Record<string, unknown> = {};
    columns.forEach((col) => {
      const val = row[col];
      item[col] = val !== null && typeof val === 'object' ? JSON.stringify(val) : val;
    });
    return item;
  });

  const worksheet = XLSX.utils.json_to_sheet(exportData, { header: columns });
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, sheetName.slice(0, 31) || 'Sheet1');

  const excelFilename = filename.endsWith('.xlsx') ? filename : `${filename}.xlsx`;
  XLSX.writeFile(workbook, excelFilename);
}
