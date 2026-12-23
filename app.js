
const KEY='spakar_hp';
const G=['HP tidak bisa menyala','Baterai cepat habis','HP cepat panas','Baterai atau casing belakang menggembung','Tidak bisa mengisi daya','Konektor charger longgar','Layar bergaris atau berbercak','Sentuhan tidak merespons','Layar gelap tetapi ada suara/getar','Sering restart atau bootloop','Aplikasi sering tertutup sendiri','HP lambat atau hang','Tidak ada sinyal','Kartu SIM tidak terbaca','Suara tidak keluar atau pecah','Lawan bicara tidak mendengar suara'];
const K=[
['Baterai rusak','Ganti baterai di teknisi. Jika menggembung, segera matikan HP, jangan diisi daya atau ditekan, dan jauhkan dari benda mudah terbakar.',{G01:.4,G02:.8,G03:.5,G04:1}],
['Port pengisian rusak','Coba kabel dan adaptor lain. Jika tetap gagal, bersihkan atau ganti port di teknisi.',{G05:.8,G06:.9,G01:.3}],
['LCD atau layar sentuh rusak','Cadangkan data, lalu ganti modul layar.',{G07:.9,G08:.7,G09:.8}],
['Sistem operasi bermasalah','Cadangkan data, perbarui sistem, coba safe mode. Reset pabrik sebagai langkah terakhir.',{G10:.8,G11:.7,G12:.5,G01:.3}],
['Memori penuh','Hapus file dan aplikasi yang tidak dipakai, lalu mulai ulang HP.',{G11:.5,G12:.8}],
['Gangguan sinyal atau slot SIM','Coba SIM lain, periksa mode pesawat dan pengaturan jaringan. Jika tetap, bawa ke teknisi.',{G13:.8,G14:.8}],
['Speaker atau mikrofon rusak','Periksa volume dan lubang speaker/mikrofon, lalu ganti komponen bila perlu.',{G15:.8,G16:.8}]];
const id=(p,n)=>p+String(n).padStart(2,'0');
let db={users:[{u:'admin',p:'admin123',r:'admin'},{u:'user',p:'user123',r:'user'}],
gejala:G.map((n,i)=>({id:id('G',i+1),n})),
rusak:K.map((k,i)=>({id:id('K',i+1),n:k[0],s:k[1],a:k[2]})),riwayat:[]};
try{db=JSON.parse(localStorage.getItem(KEY))||db}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(db))}catch(e){}};
let me=null,page='Diagnosa',edit=null,hasil=null;
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const msg=t=>$('#msg').textContent=t;
const next=(p,l)=>id(p,Math.max(0,...l.map(x=>+x.id.slice(1)))+1);
const btn=(a,v,t,c='')=>`<button class="${c}" data-a="${a}" data-v="${esc(v)}">${t}</button>`;
const crud=(a,v)=>`<div>${btn('edit',v,'Ubah')} ${btn(a,v,'Hapus','del')}</div>`;
const card=h=>`<div class="box"><p><b>${esc(h.u)}</b>, ${esc(h.t)}</p><p>Gejala: ${h.g.map(esc).join(', ')}</p>${h.r.map(r=>`<p><b>${esc(r.n)}: ${r.c}%</b><meter max="100" value="${r.c}"></meter>${esc(r.s)}</p>`).join('')||'<p>Tidak ada kerusakan yang cocok. Periksakan ke teknisi.</p>'}</div>`;
const views={
_b:()=>`<h2>Halo, ${esc(me.u)}</h2><div class="box">${db.gejala.length} gejala, ${db.rusak.length} jenis kerusakan, ${mine().length} riwayat diagnosa.</div>${btn('go','Diagnosa','Mulai diagnosa','p')}`,
Diagnosa:()=>`<h2>Gejala apa yang dialami HP Anda?</h2>${db.gejala.map(g=>`<div class="row"><span>${esc(g.n)}</span><select data-g="${g.id}" aria-label="${esc(g.n)}"><option value="0">Tidak</option><option value="0.4">Mungkin</option><option value="0.8">Yakin</option><option value="1">Sangat yakin</option></select></div>`).join('')}<p id="msg"></p>${btn('diag','','Lihat hasil','p')}<div>${hasil?card(hasil):''}</div>`,
Riwayat:()=>`<h2>Riwayat diagnosa</h2>${mine().map(card).reverse().join('')||'<p>Belum ada riwayat. Buka menu Diagnosa.</p>'}`,
_g:()=>{const e=db.gejala.find(x=>x.id===edit);return`<h2>Data gejala</h2><input id="ng" placeholder="Nama gejala" value="${e?esc(e.n):''}">${btn('saveG','',e?'Simpan perubahan':'Tambah gejala','p')}${db.gejala.map(g=>`<div class="row"><span>${g.id} ${esc(g.n)}</span>${crud('delG',g.id)}</div>`).join('')}`},
_k:()=>{const e=db.rusak.find(x=>x.id===edit)||{n:'',s:'',a:{}};return`<h2>Kerusakan dan aturan</h2>${db.rusak.map(k=>`<div class="row"><span>${k.id} ${esc(k.n)}<br><small>${Object.entries(k.a).map(([g,c])=>g+' ('+c+')').join(', ')}</small></span>${crud('delK',k.id)}</div>`).join('')}<div class="box"><h3>${edit?'Ubah':'Tambah'} kerusakan</h3><input id="n" placeholder="Nama kerusakan" value="${esc(e.n)}"><textarea id="s" placeholder="Solusi">${esc(e.s)}</textarea><p>Isi bobot pakar 0,1 sampai 1 pada gejala terkait.</p>${db.gejala.map(g=>`<div class="row"><span>${esc(g.n)}</span><input type="number" min="0" max="1" step="0.1" data-w="${g.id}" aria-label="${esc(g.n)}" value="${e.a[g.id]||''}"></div>`).join('')}<p id="msg"></p>${btn('saveK','','Simpan kerusakan','p')}</div>`},
'Basis pengetahuan':()=>views._g()+views._k(),
'Otomatisasi n8n':()=>`<h2>Otomatisasi n8n</h2><p>Setiap diagnosa baru dikirim ke webhook ini. Kosongkan untuk menonaktifkan.</p><input id="url" placeholder="https://domain-n8n-anda/webhook/diagnosa-hp" value="${esc(db.webhook||'')}">${btn('saveN','','Simpan','p')}<p id="msg"></p>`,
_u:()=>`<h2>Data pengguna</h2>${db.users.map(u=>`<div class="row"><span>${esc(u.u)} (${u.r})</span>${u.u===me.u?'':btn('delU',u.u,'Hapus','del')}</div>`).join('')}`};
const mine=()=>db.riwayat.filter(h=>me.r==='admin'||h.u===me.u);
function render(){
if(!me){$('#app').innerHTML=`<h1>Sistem Pakar Diagnosa HP</h1><div class="box"><label>Nama pengguna<input id="u" autocomplete="username"></label><label>Kata sandi<input id="p" type="password"></label><p id="msg"></p>${btn('login','','Masuk','p full')}${btn('reg','','Daftar akun baru','full')}<p>Akun demo: admin / admin123 atau user / user123</p></div>`;return}
const menu=['Diagnosa','Riwayat',...(me.r==='admin'?['Basis pengetahuan','Otomatisasi n8n']:[])];
$('#app').innerHTML=`<nav>${menu.map(m=>btn('go',m,m,m===page?'on':'')).join('')}${btn('out','','Keluar')}</nav>${views[page]()}`}
document.addEventListener('click',ev=>{
const b=ev.target.closest('[data-a]');if(!b)return;const{a,v}=b.dataset;
if(a.startsWith('del')&&!b.dataset.ok){b.dataset.ok=1;b.textContent='Yakin hapus?';return}
if(a==='login'||a==='reg'){const u=$('#u').value.trim(),p=$('#p').value;let x=db.users.find(x=>x.u===u);
if(a==='reg'){if(!u||p.length<6)return msg('Isi nama dan kata sandi minimal 6 karakter.');if(x)return msg('Nama pengguna sudah dipakai.');db.users.push(x={u,p,r:'user'});save()}
else if(!x||x.p!==p)return msg('Nama pengguna atau kata sandi salah.');me=x;page='Diagnosa'}
if(a==='out'){me=null;hasil=null}
if(a==='go'){page=v;edit=null;hasil=null}
if(a==='edit')edit=v;
if(a==='diag'){const sel={};$$('[data-g]').forEach(s=>{if(+s.value)sel[s.dataset.g]=+s.value});
if(!Object.keys(sel).length)return msg('Pilih minimal satu gejala.');
const r=db.rusak.map(k=>{let c=0;for(const g in k.a)if(sel[g]){const x=k.a[g]*sel[g];c+=x*(1-c)}return{n:k.n,s:k.s,c:Math.round(c*100)}}).filter(x=>x.c).sort((a,b)=>b.c-a.c).slice(0,3);
hasil={u:me.u,t:new Date().toLocaleString('id-ID'),g:db.gejala.filter(g=>sel[g.id]).map(g=>g.n),r};db.riwayat.push(hasil);save();
if(db.webhook)fetch(db.webhook,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(hasil)}).then(x=>{if(!x.ok)throw 0}).catch(()=>msg('Hasil tersimpan, tetapi gagal dikirim ke n8n.'));
const old=$$('[data-g]').map(s=>s.value);render();$$('[data-g]').forEach((s,i)=>s.value=old[i]);$('#app').lastElementChild.scrollIntoView();return}
if(a==='saveN'){const u=$('#url').value.trim();if(u&&!u.startsWith('https://'))return msg('URL harus diawali https://');db.webhook=u;save();return msg('Tersimpan.')}
if(a==='saveG'){const n=$('#ng').value.trim();if(!n)return msg('Nama gejala belum diisi.');const e=db.gejala.find(x=>x.id===edit);e?e.n=n:db.gejala.push({id:next('G',db.gejala),n});edit=null;save()}
if(a==='saveK'){const n=$('#n').value.trim(),s=$('#s').value.trim(),w={};$$('[data-w]').forEach(i=>{const c=+i.value;if(c>0&&c<=1)w[i.dataset.w]=c});
if(!n||!s||!Object.keys(w).length)return msg('Isi nama, solusi, dan minimal satu bobot.');const e=db.rusak.find(x=>x.id===edit);e?Object.assign(e,{n,s,a:w}):db.rusak.push({id:next('K',db.rusak),n,s,a:w});edit=null;save()}
if(a==='delG'){db.gejala=db.gejala.filter(x=>x.id!==v);db.rusak.forEach(k=>delete k.a[v]);edit=null;save()}
if(a==='delK'){db.rusak=db.rusak.filter(x=>x.id!==v);edit=null;save()}
if(a==='delU'){db.users=db.users.filter(x=>x.u!==v);save()}
render()});
render();
