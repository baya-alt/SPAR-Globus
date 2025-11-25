const all = document.querySelector('.pro');

function createCourse(el, idx) {
  return `
    <div class="pro-card" data-index="${idx}">
      <img src="${el.img}" class="pro-img" alt="${el.title}" />
      <p class="pro-title">${el.title}</p>
      <span class="pro-price">${el.price} сом</span>
      <span class="pro-gramm">${el.gramm} гр</span>
      <div class="pro-controls">
        <button class="pro-btn" data-id="${idx}">В корзину</button>
        <button class="fav-btn" data-id="${idx}">
          <img src="./img/heart.png" class="iz-img" />
        </button>
      </div>
    </div>
  `;
}

function renderCourse(pro) {
  if (!all) return;
  all.innerHTML = pro.map((el, idx) => createCourse(el, idx)).join('');
}

let cart = JSON.parse(localStorage.getItem('cart')) || [];
let favorites = JSON.parse(localStorage.getItem('favorites')) || [];

function saveCart() {
  localStorage.setItem('cart', JSON.stringify(cart));
}
function saveFavs() {
  localStorage.setItem('favorites', JSON.stringify(favorites));
}

const cartModal = document.getElementById('cartModal');
const cartBtnImg = document.getElementById('cartBtn');
const favoritesTop = document.getElementById('favoritesTop');

const cartItemsList = document.getElementById('cartItems');
const cartTotalEl = document.getElementById('cartTotal');

const favModal = document.getElementById('favModal');
const favItemsList = document.getElementById('favItems');
const closeCart = document.getElementById('closeCart');
const closeFav = document.getElementById('closeFav');

function ensureBadges() {
  let favBadge = document.getElementById('favCount');
  if (!favBadge && favoritesTop) {
    favBadge = document.createElement('span');
    favBadge.id = 'favCount';
    favBadge.className = 'badge';
    favBadge.style.display = 'none';
    favoritesTop.style.position = 'relative';
    favoritesTop.appendChild(favBadge);
  }

  let cartBadge = document.getElementById('cartCount');
  if (!cartBadge && cartBtnImg) {
    const parent = cartBtnImg.closest('.menu-item') || cartBtnImg.parentElement;
    cartBadge = document.createElement('span');
    cartBadge.id = 'cartCount';
    cartBadge.className = 'badge';
    cartBadge.style.display = 'none';
    parent.style.position = 'relative';
    parent.appendChild(cartBadge);
  }
}
ensureBadges();

function getProductByIndex(idx) {
  return (idx >= 0 && idx < myProduct.length) ? myProduct[idx] : undefined;
}

function addToCart(idx) {
  const prod = getProductByIndex(idx);
  if (!prod) return;
  const exist = cart.find((c) => c.idx === idx);
  if (exist) {
    exist.qty += 1;
  } else {
    cart.push({ idx, title: prod.title, price: prod.price, qty: 1, img: prod.img });
  }
  saveCart();
  renderCart();
  updateButtonsState();
  updateBadges();
}

function removeFromCart(idx) {
  cart = cart.filter(c => c.idx !== idx);
  saveCart();
  renderCart();
  updateButtonsState();
  updateBadges();
}

function changeQty(idx, delta) {
  const item = cart.find(c => c.idx === idx);
  if (!item) return;
  item.qty = Math.max(1, item.qty + delta);
  saveCart();
  renderCart();
  updateBadges();
}

function toggleFavorite(idx) {
  const pos = favorites.indexOf(idx);
  if (pos === -1) {
    favorites.push(idx);
  } else {
    favorites.splice(pos, 1);
  }
  saveFavs();
  renderFavs();
  updateButtonsState();
  updateBadges();
}

function renderCart() {
  if (!cartItemsList) return;
  if (cart.length === 0) {
    cartItemsList.innerHTML = '<li>В корзине пока ничего нет.</li>';
    cartTotalEl.textContent = 'Итого: 0 сом';
    return;
  }
  let html = '';
  let total = 0;
  cart.forEach(c => {
    const subtotal = c.price * c.qty;
    total += subtotal;
    html += `
      <li class="cart-item" data-id="${c.idx}">
        <img src="${c.img}" style="width:48px;height:48px;margin-right:8px;">
        <div style="flex:1;">
          <strong>${c.title}</strong>
          <div>Цена: ${c.price} сом</div>
          <div>
            <button class="cart-decrease" data-id="${c.idx}">-</button>
            <span>${c.qty}</span>
            <button class="cart-increase" data-id="${c.idx}">+</button>
            <button class="cart-remove" data-id="${c.idx}">Удалить</button>
          </div>
        </div>
        <div>${subtotal} сом</div>
      </li>
    `;
  });
  cartItemsList.innerHTML = html;
  cartTotalEl.textContent = `Итого: ${total} сом`;
}

function renderFavs() {
  if (!favItemsList) return;
  if (favorites.length === 0) {
    favItemsList.innerHTML = '<li>Здесь пока нет избранных товаров.</li>';
    return;
  }
  let html = '';
  favorites.forEach(idx => {
    const p = getProductByIndex(idx);
    if (!p) return;
    html += `
      <li class="fav-item" data-id="${idx}">
        <img src="${p.img}" style="width:48px;height:48px;margin-right:8px;">
        <div style="flex:1;">
          <strong>${p.title}</strong>
          <div>Цена: ${p.price} сом</div>
          <div>
            <button class="fav-to-cart" data-id="${idx}">В корзину</button>
            <button class="fav-remove" data-id="${idx}">Удалить</button>
          </div>
        </div>
      </li>
    `;
  });
  favItemsList.innerHTML = html;
}

function updateButtonsState() {
  document.querySelectorAll('.pro-btn').forEach(btn => {
    const idx = Number(btn.dataset.id);
    const inCart = cart.some(c => c.idx === idx);
    btn.textContent = inCart ? 'В корзине ✓' : 'В корзину';
  });

  document.querySelectorAll('.fav-btn').forEach(btn => {
    const idx = Number(btn.dataset.id);
    const isFav = favorites.includes(idx);
    btn.innerHTML = `<img src="${isFav ? './img/heart-red.png' : './img/heart.png'}" class="iz-img">`;
  });


}

function updateBadges() {
  const favBadge = document.getElementById('favCount');
  const cartBadge = document.getElementById('cartCount');

  const favCount = favorites.length;
  const cartCount = cart.reduce((s, i) => s + i.qty, 0);

  if (favBadge) {
    favBadge.textContent = favCount;
    favBadge.style.display = favCount ? 'flex' : 'none';
  }
  if (cartBadge) {
    cartBadge.textContent = cartCount;
    cartBadge.style.display = cartCount ? 'flex' : 'none';
  }
}

document.addEventListener('click', e => {
  const t = e.target;

  const addBtn = t.closest('.pro-btn');
  if (addBtn) addToCart(Number(addBtn.dataset.id));

  const favBtn = t.closest('.fav-btn');
  if (favBtn) toggleFavorite(Number(favBtn.dataset.id));

  if (t.closest('.cart-remove')) removeFromCart(Number(t.dataset.id));
  if (t.closest('.cart-decrease')) changeQty(Number(t.dataset.id), -1);
  if (t.closest('.cart-increase')) changeQty(Number(t.dataset.id), 1);

  if (t.closest('.fav-remove')) {
    const idx = Number(t.dataset.id);
    favorites = favorites.filter(f => f !== idx);
    saveFavs();
    renderFavs();
    updateButtonsState();
    updateBadges();
  }

  if (t.closest('.fav-to-cart')) addToCart(Number(t.dataset.id));
});

cartBtnImg?.addEventListener('click', () => {
  renderCart();
  cartModal.style.display = 'flex';
});
favoritesTop?.addEventListener('click', () => {
  renderFavs();
  favModal.style.display = 'flex';
});
closeCart?.addEventListener('click', () => cartModal.style.display = 'none');
closeFav?.addEventListener('click', () => favModal.style.display = 'none');
window.addEventListener('click', e => {
  if (e.target === cartModal) cartModal.style.display = 'none';
  if (e.target === favModal) favModal.style.display = 'none';
});


// katalog👇
const btn = document.getElementById('catalogToggle');
const menu = document.getElementById('catalogMenu');

btn.addEventListener('click', () => {
  menu.classList.toggle('hidden');
});

menu.addEventListener('click', (e) => {
  if (e.target.tagName === 'LI') {
    const cat = e.target.dataset.cat;
    filterProducts(cat);
    menu.classList.add('hidden');
  }
});

function filterProducts(category) {
  // ✅ Если выбрали "Все" → показываем весь список
  if (category === 'all') {
    renderCourse(myProduct);
  } else {
    const filtered = myProduct.filter(p => p.category === category);
    renderCourse(filtered);
  }
}



renderCourse(myProduct);
renderCart();
renderFavs();
updateButtonsState();
updateBadges();






