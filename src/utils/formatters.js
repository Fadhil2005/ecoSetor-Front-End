export function formatRupiah(amount) {
  const num = Number(amount) || 0;
  return 'Rp' + Math.abs(num).toLocaleString('id-ID');
}

export function formatKg(weight) {
  const num = Number(weight) || 0;
  return num.toLocaleString('id-ID', { minimumFractionDigits: 0, maximumFractionDigits: 1 }) + ' kg';
}

export function getInitial(name = 'N') {
  const cleaned = name.replace(/^(Ibu|Bapak|Pak|Bu)\s+/i, '').trim();
  return (cleaned[0] || name[0] || 'N').toUpperCase();
}