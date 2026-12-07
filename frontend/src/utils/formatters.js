export const formatINR = (val) => {
  if (val === undefined || val === null || val === '' || typeof val === 'boolean') return '₹0';
  const num = Number(val);
  if (!Number.isFinite(num)) return '₹0';

  const sign = num < 0 ? '-' : '';
  const abs = Math.abs(num);
  if (abs >= 10000000) {
    return `${sign}₹${(abs / 10000000).toFixed(2)} Cr`;
  }
  if (abs >= 100000) {
    return `${sign}₹${(abs / 100000).toFixed(2)} Lakh`;
  }
  return `${sign}₹${abs.toLocaleString('en-IN')}`;
};

export const formatDate = (dateStr) => {
  if (!dateStr) return '—';
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
};

export const formatDateTime = (dateStr) => {
  if (!dateStr) return '—';
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return '—';
  return `${d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}, ${d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}`;
};

export const getStatusBadgeClass = (status) => {
  switch (status) {
    case 'Available':
    case 'Closed Won':
    case 'Paid':
    case 'Completed':
    case 'Active':
    case 'Converted':
    case 'Confirmed':
    case 'Verified':
      return 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-400 dark:border-emerald-800';

    case 'Under Negotiation':
    case 'Negotiation':
    case 'Negotiating':
    case 'In Progress':
    case 'Pending':
    case 'Site Visit':
    case 'Contacted':
    case 'Qualified':
      return 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/40 dark:text-blue-400 dark:border-blue-800';

    case 'Scheduled':
    case 'Property Shortlisted':
    case 'Agreement':
    case 'Payment':
    case 'Reserved':
    case 'Medium':
      return 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-400 dark:border-amber-800';

    case 'High':
    case 'Urgent':
    case 'Sold':
    case 'Lost':
    case 'Closed Lost':
    case 'Failed':
    case 'Cancelled':
    case 'Rejected':
    case 'Overdue':
      return 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/40 dark:text-rose-400 dark:border-rose-800';

    default:
      return 'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700';
  }
};

export const sanitizeCsvCell = (rawValue) => {
  if (rawValue === null || rawValue === undefined) return '';
  let str;
  if (rawValue instanceof Date) {
    str = Number.isNaN(rawValue.getTime()) ? '' : rawValue.toISOString();
  } else if (typeof rawValue === 'object') {
    str = JSON.stringify(rawValue);
  } else {
    str = String(rawValue);
  }

  // Guard against CSV formula injection in Excel / Google Sheets
  if (/^[=+\-@\t\r]/.test(str)) {
    str = `'${str}`;
  }

  const escaped = str.replace(/"/g, '""');
  return str.search(/("|,|\n|\r)/) >= 0 ? `"${escaped}"` : escaped;
};

export const buildCsvContent = (rows) => {
  if (!Array.isArray(rows) || !rows.length) return '';
  const keys = Object.keys(rows[0]);
  const header = keys.map((k) => sanitizeCsvCell(k)).join(',');
  const body = rows.map((row) => keys.map((k) => sanitizeCsvCell(row[k])).join(',')).join('\n');
  return `${header}\n${body}`;
};

export const exportToCSV = (filename, rows) => {
  const csvContent = buildCsvContent(rows);
  if (!csvContent) return;

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  if (link.download !== undefined) {
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `${filename}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }
};