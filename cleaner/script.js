const rp = n => 'Rp ' + n.toLocaleString('id-ID');
const $ = id => document.getElementById(id);
const PER = 10; // maksimal pelanggan per halaman

const names = ['Anas','Lisa','Banyu','Anto','Vano','Soul','Tommiyan','Rina','Dewi','Budi','Citra','Fajar','Gita','Hadi','Indah'];
const svc = [['Cuci Sofa',480000],['Cuci Karpet',140000],['Cuci Kursi',95000],['Cuci Boneka',45000],['Cuci Sofa, Cuci Kursi',575000],['Cuci Karpet, Cuci Boneka',185000]];

let jobs = [], nid = 1, view = 'dashboard';
let pages = { jadwal: 1, riwayat: 1 };
let prof = { n:'Petugas Cleaner', h:'0812-0000-0000', e:'petugas@bettercall.id', a:'Kota Anda' };

const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x.toISOString().slice(0,10); };

function mk(date, st) {
  const s = svc[Math.floor(Math.random() * svc.length)];
  jobs.push({ id: nid++, name: names[Math.floor(Math.random() * names.length)], svc: s[0], total: s[1], date, st });
}

// Data contoh: 4 selesai + 12 menunggu (ganti dengan data dari database/API)
for (let i = 0; i < 4; i++)  mk(addDays('2026-12-01', i * 2), 'Selesai');
for (let i = 0; i < 12; i++) mk(addDays('2026-12-17', i), 'Menunggu');

const titles = {
  dashboard: ['Dashboard', 'Ringkasan pekerjaan Anda.'],
  jadwal:    ['Jadwal Saya', 'Daftar pelanggan yang harus Anda kerjakan.'],
  riwayat:   ['Riwayat Pekerjaan', 'Pekerjaan yang sudah Anda selesaikan.'],
  profil:    ['Profil Saya', 'Kelola data diri Anda.']
};
const menu = [['dashboard','▦ Dashboard'],['jadwal','📅 Jadwal Saya'],['riwayat','🕘 Riwayat Pekerjaan'],['profil','👤 Profil Saya']];

function toast(t) {
  const e = $('toast'); e.textContent = t; e.classList.add('show');
  setTimeout(() => e.classList.remove('show'), 2000);
}
function go(v) { view = v; render(); }

// Paginasi: maks 10 per halaman
function pager(key, total) {
  const n = Math.max(1, Math.ceil(total / PER));
  if (pages[key] > n) pages[key] = n;
  const p = pages[key], a = total ? (p - 1) * PER + 1 : 0, b = Math.min(p * PER, total);
  let h = `<span>Menampilkan ${a}–${b} dari ${total}</span><div class="pb"><button ${p==1?'disabled':''} data-p="${p-1}">‹</button>`;
  for (let i = 1; i <= n; i++) h += `<button class="${i==p?'on':''}" data-p="${i}">${i}</button>`;
  h += `<button ${p==n?'disabled':''} data-p="${p+1}">›</button></div>`;
  const el = $('pg-' + key);
  el.innerHTML = h;
  el.querySelectorAll('button:not(:disabled)').forEach(b => b.onclick = () => { pages[key] = +b.dataset.p; render(); });
}

function rows(key, list) {
  const p = pages[key];
  const sl = list.slice((p - 1) * PER, p * PER);
  $('tb-' + key).innerHTML = sl.map(j =>
    `<tr><td><b>#${j.id}</b></td><td>${j.name}</td><td>${j.svc}</td><td>${j.date}</td><td>${rp(j.total)}</td><td><span class="chip ${j.st}">${j.st}</span></td><td><button class="btn" data-id="${j.id}">Detail</button></td></tr>`
  ).join('') || '<tr><td colspan="7" style="text-align:center;color:var(--mu)">Belum ada data.</td></tr>';
  $('tb-' + key).querySelectorAll('button').forEach(b => b.onclick = () => detail(+b.dataset.id));
  pager(key, list.length);
}

const active = () => jobs.filter(j => j.st != 'Selesai').sort((a,b) => a.date.localeCompare(b.date) || a.id - b.id);
const done   = () => jobs.filter(j => j.st == 'Selesai').sort((a,b) => b.date.localeCompare(a.date));

function render() {
  $('nav').innerHTML = menu.map(m => `<button class="${m[0]==view?'on':''}" data-v="${m[0]}">${m[1]}</button>`).join('')
    + '<button class="mlo" id="lo2">⎋ Logout</button>';
  $('lo2').onclick = () => $('out').classList.add('show');
  $('nav').querySelectorAll('[data-v]').forEach(b => b.onclick = () => go(b.dataset.v));
  $('ttl').textContent = titles[view][0];
  $('sb').textContent = titles[view][1];
  ['dashboard','jadwal','riwayat','profil'].forEach(v => $('v-' + v).hidden = v != view);

  if (view == 'dashboard') {
    const a = active(), d = done();
    $('stats').innerHTML = [
      ['Jadwal Aktif', a.length],
      ['Selesai', d.length],
      ['Pendapatan Selesai', rp(d.reduce((s,j) => s + j.total, 0))],
      ['Sedang Dikerjakan', a.filter(j => j.st == 'Dikerjakan').length]
    ].map(s => `<div class="card st"><span>${s[0]}</span><b>${s[1]}</b></div>`).join('');
    $('near').innerHTML = a.slice(0,3).map(j =>
      `<tr><td>${j.name}</td><td>${j.svc}</td><td>${j.date}</td><td><span class="chip ${j.st}">${j.st}</span></td></tr>`
    ).join('') || '<tr><td colspan="4" style="text-align:center;color:var(--mu)">Tidak ada jadwal.</td></tr>';
  }
  if (view == 'jadwal')  rows('jadwal', active());
  if (view == 'riwayat') rows('riwayat', done());
  if (view == 'profil') {
    $('p-n').value = prof.n; $('p-h').value = prof.h; $('p-e').value = prof.e; $('p-a').value = prof.a;
  }
}

function detail(id) {
  const j = jobs.find(x => x.id == id);
  $('md').innerHTML = `<h3>Pesanan #${j.id}</h3>
  <dl><dt>Pelanggan</dt><dd>${j.name}</dd><dt>Layanan</dt><dd>${j.svc}</dd><dt>Tanggal</dt><dd>${j.date}</dd><dt>Total</dt><dd>${rp(j.total)}</dd><dt>Status</dt><dd><span class="chip ${j.st}">${j.st}</span></dd></dl>
  <div class="acts">
    ${j.st=='Menunggu' ? '<button class="btn p" id="a1">Mulai Kerjakan</button>' : ''}
    ${j.st=='Dikerjakan' ? '<button class="btn p" id="a2">Tandai Selesai</button>' : ''}
    <button class="btn g" id="a0">Tutup</button>
  </div>`;
  $('ov').classList.add('show');
  $('a0').onclick = () => $('ov').classList.remove('show');
  if ($('a1')) $('a1').onclick = () => { j.st = 'Dikerjakan'; $('ov').classList.remove('show'); toast('Pekerjaan dimulai'); render(); };
  if ($('a2')) $('a2').onclick = () => { j.st = 'Selesai'; $('ov').classList.remove('show'); toast('Dipindah ke Riwayat Pekerjaan'); render(); };
}

// Simulasi pelanggan baru: tambah 1, kalau sudah lebih dari 10 masuk halaman berikutnya
$('add').onclick = () => {
  const last = active().slice(-1)[0];
  mk(addDays(last ? last.date : '2026-12-16', 1), 'Menunggu');
  toast('Pelanggan baru ditambahkan');
  render();
};
$('ov').onclick = e => { if (e.target == $('ov')) $('ov').classList.remove('show'); };
$('p-s').onclick = () => {
  prof = { n: $('p-n').value, h: $('p-h').value, e: $('p-e').value, a: $('p-a').value };
  toast('Profil disimpan');
};
$('lo').onclick = () => $('out').classList.add('show');
$('back').onclick = () => { $('out').classList.remove('show'); go('dashboard'); };

render();