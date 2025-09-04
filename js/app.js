// Datos mock (cámbialos por los tuyos)
const PRODUCTS = [
    { id: 1, name: 'Sudadera Essential', price: 49, category: 'ropa', rating: 4.6, img: 'img/p1.jpg' },
    { id: 2, name: 'Tenis Urban',        price: 89, category: 'ropa', rating: 4.1, img: 'img/p2.jpg' },
    { id: 3, name: 'Mochila Daily',       price: 39, category: 'accesorios', rating: 4.3, img: 'img/p3.jpg' },
    { id: 4, name: 'Vaso térmico',        price: 25, category: 'hogar', rating: 4.9, img: 'img/p4.jpg' },
    { id: 5, name: 'Gorra Classic',       price: 29, category: 'accesorios', rating: 4.2, img: 'img/p5.jpg' },
    { id: 6, name: 'Camisa Oxford',       price: 59, category: 'ropa', rating: 4.5, img: 'img/p6.jpg' },
    { id: 7, name: 'Lámpara de mesa',     price: 45, category: 'hogar', rating: 4.0, img: 'img/p7.jpg' },
    { id: 8, name: 'Bufanda Merino',      price: 35, category: 'ropa', rating: 4.4, img: 'img/p8.jpg' },
];

const els = {
    grid: document.getElementById('grid'),
    search: document.getElementById('search'),
    searchForm: document.getElementById('searchForm'),
    category: document.getElementById('category'),
    price: document.getElementById('price'),
    priceLabel: document.getElementById('priceLabel'),
    sort: document.getElementById('sort'),
    openCart: document.getElementById('openCart'),
    closeCart: document.getElementById('closeCart'),
    cartDrawer: document.getElementById('cartDrawer'),
    cartBackdrop: document.getElementById('cartBackdrop'),
    cartItems: document.getElementById('cartItems'),
    cartTotal: document.getElementById('cartTotal'),
    cartCount: document.getElementById('cartCount'),
    themeToggle: document.getElementById('themeToggle')
};

const state = {
    q: '',
    category: 'all',
    maxPrice: 500,
    sort: 'popular',
    cart: []
};

// ---- Tema (simple toggle) ----
els.themeToggle?.addEventListener('click', () => {
    const light = document.documentElement.dataset.theme === 'light';
    document.documentElement.dataset.theme = light ? 'dark' : 'light';
});

// ---- Carrito (localStorage) ----
const CART_KEY = 'ui-cart-v1';

function loadCart(){
    try { state.cart = JSON.parse(localStorage.getItem(CART_KEY)) ?? []; }
    catch { state.cart = []; }
    updateCartBadge();
}
function saveCart(){
    localStorage.setItem(CART_KEY, JSON.stringify(state.cart));
    updateCartBadge();
}
function updateCartBadge(){
    const count = state.cart.reduce((n,i)=>n+i.qty,0);
    els.cartCount.textContent = String(count);
}
function addToCart(productId){
    const found = state.cart.find(i=>i.id===productId);
    if(found) found.qty += 1;
    else state.cart.push({ id: productId, qty: 1 });
    saveCart();
    openCart();
    renderCart();
}
function removeFromCart(productId){
    state.cart = state.cart.filter(i=>i.id!==productId);
    saveCart(); renderCart();
}
function changeQty(productId, qty){
    const item = state.cart.find(i=>i.id===productId);
    if(!item) return;
    item.qty = Math.max(1, qty);
    saveCart(); renderCart();
}
function openCart(){ els.cartDrawer.classList.add('open'); }
function closeCart(){ els.cartDrawer.classList.remove('open'); }
els.openCart.addEventListener('click', openCart);
els.closeCart.addEventListener('click', closeCart);
els.cartBackdrop.addEventListener('click', closeCart);

function renderCart(){
    els.cartItems.innerHTML = '';
    let total = 0;

    if(state.cart.length===0){
        els.cartItems.innerHTML = `<p class="muted">Tu carrito está vacío.</p>`;
    }else{
        for(const item of state.cart){
        const p = PRODUCTS.find(x=>x.id===item.id);
        if(!p) continue;
        const line = p.price * item.qty;
        total += line;

        const div = document.createElement('div');
        div.className = 'cart-item';
        div.innerHTML = `
            <img src="${p.img}" alt="${p.name}">
            <div>
            <div class="title">${p.name}</div>
            <div class="meta">$${p.price.toFixed(2)} • ${p.category}</div>
            <div style="margin-top:.4rem;display:flex;gap:.4rem;align-items:center">
                <button class="icon-btn" data-dec="${p.id}">−</button>
                <span>${item.qty}</span>
                <button class="icon-btn" data-inc="${p.id}">+</button>
                <button class="icon-btn" data-del="${p.id}" title="Quitar">🗑</button>
            </div>
            </div>
            <strong>$${line.toFixed(2)}</strong>
        `;
        els.cartItems.append(div);
        }
    }

    els.cartItems.addEventListener('click', e=>{
        const dec = e.target.closest('[data-dec]'); if(dec){ changeQty(+dec.dataset.dec, qtyOf(+dec.dataset.dec)-1); }
        const inc = e.target.closest('[data-inc]'); if(inc){ changeQty(+inc.dataset.inc, qtyOf(+inc.dataset.inc)+1); }
        const del = e.target.closest('[data-del]'); if(del){ removeFromCart(+del.dataset.del); }
    }, { once:true });

    els.cartTotal.textContent = `$${total.toFixed(2)}`;

    function qtyOf(id){ return state.cart.find(i=>i.id===id)?.qty ?? 1; }
}

// ---- Catálogo (render + filtros) ----
function renderProducts(list){
    els.grid.innerHTML = '';
    if(list.length===0){
        els.grid.innerHTML = `<p class="muted">No hay productos que coincidan.</p>`;
        return;
    }
    for(const p of list){
        const card = document.createElement('article');
        card.className = 'card';
        card.innerHTML = `
        <img class="thumb" src="${p.img}" alt="${p.name}">
        <div class="info">
            <div class="name">${p.name}</div>
            <div class="muted">★ ${p.rating.toFixed(1)} • ${p.category}</div>
            <div class="price">$${p.price.toFixed(2)}</div>
            <div class="actions">
            <button class="btn" data-view="${p.id}">Ver</button>
            <button class="btn btn-primary" data-add="${p.id}">Añadir</button>
            </div>
        </div>`;
        els.grid.append(card);
    }

    els.grid.addEventListener('click', e=>{
        const add = e.target.closest('[data-add]');
        if(add){ addToCart(+add.dataset.add); }
    }, { once:true });
}

function applyFilters(){
    const q = state.q.toLowerCase();
    let list = PRODUCTS.filter(p =>
        (state.category==='all' || p.category===state.category) &&
        p.price <= state.maxPrice &&
        (p.name.toLowerCase().includes(q))
    );

    switch(state.sort){
        case 'price-asc':  list.sort((a,b)=>a.price-b.price); break;
        case 'price-desc': list.sort((a,b)=>b.price-a.price); break;
        case 'name-asc':   list.sort((a,b)=>a.name.localeCompare(b.name)); break;
        default: /* popular */ list.sort((a,b)=>b.rating-a.rating);
    }

    renderProducts(list);
}

// ---- Eventos filtros / búsqueda ----
els.searchForm.addEventListener('submit', e=>e.preventDefault());
els.search.addEventListener('input', e=>{ state.q = e.target.value; applyFilters(); });

els.category.addEventListener('change', e=>{ state.category = e.target.value; applyFilters(); });

els.price.addEventListener('input', e=>{
    state.maxPrice = +e.target.value;
    document.getElementById('priceLabel').textContent = `$${state.maxPrice}`;
    applyFilters();
});

els.sort.addEventListener('change', e=>{ state.sort = e.target.value; applyFilters(); });

// Init
loadCart();
renderCart();
applyFilters();
