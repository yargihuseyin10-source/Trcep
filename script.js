/* Basic app script: products, cart, UI interactions */

/* Safe storage */
const inMemory = {};
function safeSet(k,v){ try{ localStorage.setItem(k, JSON.stringify(v)); }catch(e){ inMemory[k]=v; } }
function safeGet(k, fallback){ try{ const v=localStorage.getItem(k); return v?JSON.parse(v):fallback;}catch(e){ return inMemory[k] ?? fallback } }

/* Demo data */
let PRODUCTS = safeGet('demo_products_v3', null);
if(!PRODUCTS){
  PRODUCTS = [
    {id:1,name:"iPhone 12 - 64GB",brand:"iPhone",price:8500,desc:"Garantili, temiz ikinci el.",new:true,stock:3},
    {id:2,name:"Samsung S21 - 128GB",brand:"Samsung",price:7200,desc:"Performant Samsung S21.",new:false,stock:5},
    {id:3,name:"Xiaomi Mi 11 - 128GB",brand:"Xiaomi",price:6000,desc:"Uygun fiyat performans",new:false,stock:2},
    {id:4,name:"iPhone 11 - 64GB",brand:"iPhone",price:6500,desc:"Bakımlı iPhone 11.",new:false,stock:4},
    {id:5,name:"Samsung A52 - 128GB",brand:"Samsung",price:4200,desc:"Günlük kullanım için ideal.",new:false,stock:6},
    {id:6,name:"Huawei P40 - 128GB",brand:"Huawei",price:5200,desc:"İyi durumda, test edildi.",new:false,stock:3},
    {id:7,name:"OnePlus 9 - 128GB",brand:"OnePlus",price:8200,desc:"Hızlı performans, temiz.",new:true,stock:2},
    {id:8,name:"Google Pixel 5 - 128GB",brand:"Google",price:7600,desc:"Temiz, garantili.",new:false,stock:4}
  ];
  safeSet('demo_products_v3', PRODUCTS);
}

/* Reviews, posts, faq */
let REVIEWS = safeGet('demo_reviews_v3', [
  {id:1,name:"Ahmet Y",text:"Çok hızlı servis, memnun kaldım.",rating:5},
  {id:2,name:"Elif K",text:"Profesyonel ekip, orijinal parçalar.",rating:5},
  {id:3,name:"Murat D",text:"Uygun fiyatlı ve güvenli.",rating:4}
]);
let POSTS = safeGet('demo_posts_v3', [
  {id:1,title:"Batarya Ömrünü Uzatma",excerpt:"Batarya ömrünüzü artıracak pratik ipuçları."},
  {id:2,title:"Ekran Koruma Rehberi",excerpt:"Hangi koruyucu cam daha iyi?"}
]);
let FAQS = safeGet('demo_faqs_v3', [
  {q:"Tamir süresi ne kadar?", a:"Çoğu işlem 1 iş günü içinde tamamlanır."},
  {q:"Garanti veriyor musunuz?", a:"Evet, yapılan işleme göre 3-12 ay garanti sağlıyoruz."},
  {q:"Ödeme seçenekleri nelerdir?", a:"Nakit, kredi kartı ve online ödeme (demo) kabul ediliyor."}
]);

/* App state */
let CART = safeGet('demo_cart_v3', []);
let lang = safeGet('demo_lang_v3','tr');
let themeLight = safeGet('demo_theme_v3', false);
let productsPage = 1, pageSize = 8;

/* Utils */
const $ = id=>document.getElementById(id);
function toast(msg,ms=2200){ const t=$('toast'); t.innerText=msg; t.style.display='block'; setTimeout(()=>t.style.display='none',ms); }
function escapeHtml(s){ return String(s).replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m])); }
function currency(n){ const parts=Number(n).toFixed(2).split('.'); let int=parts[0], dec=parts[1]; let out=''; for(let i=int.length-1,c=0;i>=0;i--){ out=int[i]+out; c++; if(c===3 && i!==0){ out='.'+out; c=0; } } return out+','+dec+' ₺'; }

/* Render helpers */
function populateFilters(){
  const brands = Array.from(new Set(PRODUCTS.map(p=>p.brand)));
  const sel = $('filterBrand'); sel.innerHTML = '<option value=\"\">Tümü</option>'; brands.forEach(b=>{ const o=document.createElement('option'); o.value=b; o.textContent=b; sel.appendChild(o); });
}

function renderServices(){
  const container = document.getElementById('servicesGrid');
  const items = [
    {icon:'📺',title:'Ekran Değişimi',desc:'Orijinal cam veya yüksek kaliteli muadil.'},
    {icon:'🔋',title:'Batarya Değişimi',desc:'Test edilmiş, uzun ömürlü bataryalar.'},
    {icon:'🔧',title:'Anakart Onarımı',desc:'Yonga seviyesi onarım ve parça değişimi.'},
    {icon:'💾',title:'Yazılım & Veri',desc:'Yedekleme, veri kurtarma, yazılım güncelleme.'}
  ];
  container.innerHTML='';
  items.forEach(s=>{ const d=document.createElement('div'); d.className='service'; d.innerHTML=`<div class='icon'>${s.icon}</div><h4>${s.title}</h4><div class='muted'>${s.desc}</div>`; container.appendChild(d); });
}

function renderProducts(page=1){
  const grid = $('productsGrid'); grid.innerHTML='';
  let list = PRODUCTS.slice(0, page*pageSize);
  const q = $('filterSearch').value.trim().toLowerCase();
  const brand = $('filterBrand').value;
  const sort = $('sortBy').value;
  if(q) list = list.filter(p=> (p.name+' '+p.brand+' '+p.desc).toLowerCase().includes(q));
  if(brand) list = list.filter(p=>p.brand===brand);
  if(sort==='price-asc') list.sort((a,b)=>a.price-b.price);
  if(sort==='price-desc') list.sort((a,b)=>b.price-a.price);
  if(sort==='new') list.sort((a,b)=> (b.new?1:0)-(a.new?1:0) );
  list.forEach(p=>{
    const el=document.createElement('div'); el.className='product';
    el.innerHTML=`
      <div class="product-media" aria-hidden="true"><svg viewBox="0 0 24 24" width="90" height="90"><rect x="6" y="3" width="12" height="18" rx="2" stroke="#fff" stroke-opacity=".12" stroke-width="0.9" fill="rgba(255,255,255,0.02)"/></svg></div>
      <div class="product-body">
        <div style="display:flex;justify-content:space-between;align-items:start">
          <div><div class="product-title">${escapeHtml(p.name)}</div><div class="muted">${escapeHtml(p.brand)} · ${escapeHtml(p.desc)}</div></div>
          <div style="text-align:right"><div class="price">${currency(p.price)}</div>${p.new?'<div style=\"margin-top:6px\"><span class=\"badge-new\">YENİ</span></div>':''}</div>
        </div>
        <div class="product-actions"><button class="btn btn-ghost" onclick="openProduct(${p.id})">Detay</button><button class="btn btn-primary" onclick="addToCart(${p.id})">Sepete Ekle</button></div>
      </div>
    `; grid.appendChild(el);
  });
  $('loadMoreBtn').style.display = PRODUCTS.length > page*pageSize ? 'inline-block':'none';
}

/* pagination */
function loadMore(){ productsPage++; renderProducts(productsPage); }

/* Product modal */
function openProduct(id){
  const p = PRODUCTS.find(x=>x.id===id); if(!p) return;
  const html = `<h3>${escapeHtml(p.name)}</h3><p class="muted">${escapeHtml(p.desc)}</p><p style="color:var(--accent)">${currency(p.price)}</p><div style="margin-top:10px"><button class="btn btn-primary" onclick="addToCart(${p.id})">Sepete Ekle</button></div>`;
  showModal(html);
}

/* CART */
function saveCart(){ safeSet('demo_cart_v3', CART); renderCartPanel(); updateCartCount(); }
function updateCartCount(){ $('cartCount').innerText = CART.reduce((s,i)=>s+i.qty,0); $('cartBtn') && ($('cartBtn').innerText = '🛒 ' + $('cartCount').innerText); }
function addToCart(id){
  const p = PRODUCTS.find(x=>x.id===id); if(!p){ toast('Ürün bulunamadı'); return; }
  const ex = CART.find(c=>c.id===id); if(ex) ex.qty++; else CART.push({id:p.id,name:p.name,price:p.price,qty:1});
  saveCart(); toast(p.name + ' sepete eklendi'); openCartPanel();
}
function changeQty(i,delta){ if(!CART[i]) return; CART[i].qty = Math.max(1, CART[i].qty + delta); saveCart(); }
function removeCart(i){ CART.splice(i,1); saveCart(); }
function cartTotal(){ return CART.reduce((s,it)=>s + it.price*it.qty, 0); }

/* render cart panel */
function renderCartPanel(){
  const p = $('cartPanel'); p.innerHTML=''; const h = document.createElement('h4'); h.innerText = 'Sepetiniz ('+CART.length+')'; p.appendChild(h);
  if(CART.length===0){ p.innerHTML += '<div class=\"muted\">Sepetiniz boş</div>'; p.innerHTML += '<div style=\"margin-top:12px\"><button class=\"btn btn-primary\" onclick=\"closeCartPanel()\">Kapat</button></div>'; return; }
  CART.forEach((it,idx)=>{
    const row = document.createElement('div'); row.className='cart-item';
    row.innerHTML = `<div style="flex:1"><strong>${escapeHtml(it.name)}</strong><div class="muted">${currency(it.price)} x ${it.qty} = ${currency(it.price*it.qty)}</div></div>
      <div style="display:flex;flex-direction:column;gap:6px;align-items:flex-end"><div class="qty"><button class="btn btn-ghost" onclick="changeQty(${idx},-1)">-</button><div style="padding:6px 8px;background:rgba(255,255,255,0.02);border-radius:6px">${it.qty}</div><button class="btn btn-ghost" onclick="changeQty(${idx},1)">+</button></div><button class="btn btn-ghost" style="color:var(--danger)" onclick="removeCart(${idx})">Sil</button></div>`;
    p.appendChild(row);
  });
  const foot = document.createElement('div'); foot.style.marginTop='12px'; foot.innerHTML = `<div style="display:flex;justify-content:space-between"><div class="muted">Toplam</div><div style="color:var(--accent);font-weight:800">${currency(cartTotal())}</div></div><div style="margin-top:12px;display:flex;gap:8px"><button class="btn btn-primary" onclick="openPaymentDemo()">Ödeme (Demo)</button><button class="btn btn-ghost" onclick="closeCartPanel()">Kapat</button></div>`;
  p.appendChild(foot);
}

function openCartPanel(){ $('cartPanel').style.display='block'; }
function closeCartPanel(){ $('cartPanel').style.display='none'; }
function toggleCartPanel(){ const p = $('cartPanel'); if(p.style.display==='block') closeCartPanel(); else openCartPanel(); }

/* modal & toast */
function showModal(html){ $('modalContent').innerHTML = html; $('modal').style.display='flex'; }
function closeModal(){ $('modal').style.display='none'; }
function toast(msg){ const t=$('toast'); t.innerText=msg; t.style.display='block'; setTimeout(()=>t.style.display='none',2200); }

/* payment demo */
function openPaymentDemo(){ if(CART.length===0){ toast('Sepet boş'); return;} $('demoTotal').innerText = currency(cartTotal()); $('paymentDemo').style.display='flex'; }
function closePaymentDemo(){ $('paymentDemo').style.display='none'; }
function simulateCheckout(){ toast('Demo ödeme başarılı'); CART = []; saveCart(); closePaymentDemo(); closeCartPanel(); }

/* reviews, blog, gallery render */
function renderReviews(){ const wrap=$('reviewsWrap'); wrap.innerHTML=''; REVIEWS.forEach(r=>{ const d=document.createElement('div'); d.className='card'; d.innerHTML=`<p>\"${escapeHtml(r.text)}\"</p><div style=\"font-weight:800\">${escapeHtml(r.name)}</div><div class=\"rating\">${'★'.repeat(r.rating)}</div>`; wrap.appendChild(d); }); }
function renderBlog(){ const b=$('blogGrid'); if(!b) return; b.innerHTML=''; POSTS.forEach(p=>{ const d=document.createElement('div'); d.className='card'; d.innerHTML=`<h4>${escapeHtml(p.title)}</h4><p class=\"muted\">${escapeHtml(p.excerpt)}</p>`; b.appendChild(d); }); }
function renderGallery(){ const g=$('galleryGrid'); g.innerHTML=''; for(let i=0;i<8;i++){ const t=document.createElement('div'); t.className='card'; t.style.height='100px'; t.style.background='linear-gradient(135deg,#0d2a3a,#092033)'; t.addEventListener('click',()=>openLightbox('')); g.appendChild(t); } }

/* FAQ */
function renderFaq(){ const f=$('faqWrap'); f.innerHTML=''; FAQS.forEach(q=>{ const it=document.createElement('div'); it.className='item'; it.innerHTML=`<div class=\"q\" onclick=\"toggleAnswer(this)\">${escapeHtml(q.q)}</div><div class=\"a\">${escapeHtml(q.a)}</div>`; f.appendChild(it); }); }
function toggleAnswer(el){ const a = el.nextElementSibling; a.style.display = a.style.display==='block'?'none':'block'; }

/* quick form */
function submitQuick(){ const model = $('quickModel').value || 'Belirtilmedi'; const svc = $('quickService').value || 'Belirtilmedi'; toast(`${svc} talebiniz alındı: ${model}`); $('quickModel').value=''; }

/* countdown */
function initCountdown(end){ function update(){ const now=Date.now(); const diff=end-now; if(diff<=0){ $('countdown').innerHTML='<div class=\"muted\">Kampanya sona erdi</div>'; return; } const days=Math.floor(diff/(1000*60*60*24)); const hours=Math.floor((diff%(1000*60*60*24))/(1000*60*60)); const mins=Math.floor((diff%(1000*60*60))/(1000*60)); const secs=Math.floor((diff%(1000*60))/1000); $('cdDays').innerText=days; $('cdHours').innerText=hours; $('cdMins').innerText=mins; $('cdSecs').innerText=secs; } update(); setInterval(update,1000); }

/* theme/lang/menu */
function applyTheme(){ if(themeLight) document.body.classList.add('light'); else document.body.classList.remove('light'); safeSet('demo_theme_v3', themeLight); }
$('themeBtn').addEventListener('click', ()=>{ themeLight=!themeLight; applyTheme(); toast(themeLight?'Aydınlık tema':'Karanlık tema'); });
$('langBtn').addEventListener('click', ()=>{ lang = lang==='tr'?'en':'tr'; safeSet('demo_lang_v3', lang); toast(lang==='tr'?'Türkçe':'English'); });

/* init */
function init(){
  populateFilters(); renderServices(); renderProducts(productsPage); renderReviews(); renderBlog(); renderGallery(); renderFaq();
  renderCartPanel(); updateCartCount(); applyTheme();
  // countdown 3 days
  const end = Date.now() + 3*24*60*60*1000;
  initCountdown(end);
  // hooks
  $('filterSearch').addEventListener('input', ()=> renderProducts(productsPage));
  $('filterBrand').addEventListener('change', ()=> renderProducts(productsPage));
  $('sortBy').addEventListener('change', ()=> renderProducts(productsPage));
  $('globalSearch').addEventListener('input', (e)=>{ $('filterSearch').value = e.target.value; renderProducts(productsPage); });
  document.getElementById('menuToggle').addEventListener('click', ()=> document.querySelector('.main-nav').classList.toggle('open'));
  document.getElementById('contactForm').addEventListener('submit', (e)=>{ e.preventDefault(); toast('Mesaj alındı'); e.target.reset(); });
}

init();
