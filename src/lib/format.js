export function formatRupiah(n) {
  return 'Rp ' + Number(n).toLocaleString('id-ID');
}

export function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

export function todayString() {
  const d = new Date();
  return d.toLocaleDateString('id-ID', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
}

export function timeString(iso) {
  return new Date(iso).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
}

export function fullDateTimeString(iso) {
  return new Date(iso).toLocaleString('id-ID', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });
}
