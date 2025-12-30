import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'
import * as XLSX from 'xlsx'
import { saveAs } from 'file-saver'

export interface ExportColumn {
  header: string
  key: string
  width?: number
}

export interface ExportOptions {
  filename: string
  title: string
  columns: ExportColumn[]
  data: Record<string, unknown>[]
}

// Export to PDF
export function exportToPDF({ filename, title, columns, data }: ExportOptions): void {
  const doc = new jsPDF()
  
  // Add title
  doc.setFontSize(18)
  doc.setTextColor(37, 99, 235) // Primary blue
  doc.text(title, 14, 22)
  
  // Add date
  doc.setFontSize(10)
  doc.setTextColor(100, 116, 139)
  doc.text(`Généré le ${new Date().toLocaleDateString('fr-FR', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })}`, 14, 30)
  
  // Add table
  autoTable(doc, {
    startY: 40,
    head: [columns.map(col => col.header)],
    body: data.map(row => columns.map(col => String(row[col.key] ?? ''))),
    headStyles: {
      fillColor: [37, 99, 235],
      textColor: 255,
      fontStyle: 'bold',
      fontSize: 10,
    },
    bodyStyles: {
      fontSize: 9,
      textColor: [30, 41, 59],
    },
    alternateRowStyles: {
      fillColor: [248, 250, 252],
    },
    styles: {
      cellPadding: 4,
      lineColor: [226, 232, 240],
      lineWidth: 0.1,
    },
    columnStyles: columns.reduce((acc, col, index) => {
      if (col.width) {
        acc[index] = { cellWidth: col.width }
      }
      return acc
    }, {} as Record<number, { cellWidth: number }>),
  })
  
  // Add footer
  const pageCount = doc.getNumberOfPages()
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i)
    doc.setFontSize(8)
    doc.setTextColor(148, 163, 184)
    doc.text(
      `Page ${i} sur ${pageCount}`,
      doc.internal.pageSize.width / 2,
      doc.internal.pageSize.height - 10,
      { align: 'center' }
    )
    doc.text(
      'SAV Manager - Système de gestion après-vente',
      14,
      doc.internal.pageSize.height - 10
    )
  }
  
  doc.save(`${filename}.pdf`)
}

// Export to Excel
export function exportToExcel({ filename, title, columns, data }: ExportOptions): void {
  // Create worksheet data
  const wsData = [
    [title],
    [`Généré le ${new Date().toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })}`],
    [], // Empty row
    columns.map(col => col.header), // Headers
    ...data.map(row => columns.map(col => row[col.key] ?? '')), // Data rows
  ]
  
  // Create workbook and worksheet
  const wb = XLSX.utils.book_new()
  const ws = XLSX.utils.aoa_to_sheet(wsData)
  
  // Set column widths
  ws['!cols'] = columns.map(col => ({ wch: col.width || 15 }))
  
  // Merge title cell
  ws['!merges'] = [
    { s: { r: 0, c: 0 }, e: { r: 0, c: columns.length - 1 } },
    { s: { r: 1, c: 0 }, e: { r: 1, c: columns.length - 1 } },
  ]
  
  XLSX.utils.book_append_sheet(wb, ws, 'Données')
  
  // Generate buffer
  const wbout = XLSX.write(wb, { bookType: 'xlsx', type: 'array' })
  
  // Save file
  const blob = new Blob([wbout], { type: 'application/octet-stream' })
  saveAs(blob, `${filename}.xlsx`)
}

// Export to CSV
export function exportToCSV({ filename, columns, data }: ExportOptions): void {
  // Create CSV content
  const headers = columns.map(col => `"${col.header}"`).join(',')
  const rows = data.map(row => 
    columns.map(col => {
      const value = row[col.key]
      if (value === null || value === undefined) return ''
      if (typeof value === 'string' && (value.includes(',') || value.includes('"'))) {
        return `"${value.replace(/"/g, '""')}"`
      }
      return String(value)
    }).join(',')
  ).join('\n')
  
  const csvContent = `${headers}\n${rows}`
  
  // Create blob and download
  const blob = new Blob(['\ufeff' + csvContent], { type: 'text/csv;charset=utf-8' })
  saveAs(blob, `${filename}.csv`)
}

// Helper function to format dates for export
export function formatDateForExport(dateString: string | null | undefined): string {
  if (!dateString) return ''
  return new Date(dateString).toLocaleDateString('fr-FR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
  })
}

// Helper function to format currency for export
export function formatCurrencyForExport(amount: number | null | undefined): string {
  if (amount === null || amount === undefined) return ''
  return `${amount.toFixed(2)} €`
}
