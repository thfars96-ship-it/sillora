const products = [
  {id:5,name:"IBRAQ Diamond Collection",category:"women",categoryName:"نسائي",description:"عطر نسائي أنيق يضيف لمسة مميزة لإطلالتك.",notes:"7 Bottles",price:250,image:"ibraq-diamond.jpg"},
  {id:6,name:"IBRAQ Musk Collection",category:"women",categoryName:"نسائي",description:"عطر نسائي أنيق يضيف لمسة مميزة لإطلالتك.",notes:"5 Bottles",price:250,image:"ibraq-musk.jpg"},
  {id:7,name:"ASSAF Miss Sakura",category:"women",categoryName:"نسائي",description:"عطر نسائي أنيق يضيف لمسة مميزة لإطلالتك.",notes:"Eau de Parfum",price:250,image:"miss-sakura.jpg"},
  {id:8,name:"ASSAF Frankel Aventus",category:"men",categoryName:"رجالي",description:"عطر رجالي بحضور مميز.",notes:"Eau de Parfum • 30 ml",price:250,image:"frankel.jpg"},
  {id:9,name:"ASSAF Wanted Lady",category:"women",categoryName:"نسائي",description:"عطر نسائي أنيق يضيف لمسة مميزة لإطلالتك.",notes:"Extrait de Parfum • 30 ml",price:250,image:"wanted-lady.jpg"},
  {id:10,name:"Jean Paul Gaultier La Belle",category:"women",categoryName:"نسائي",description:"عطر نسائي أنيق يضيف لمسة مميزة لإطلالتك.",notes:"Perfume",price:250,image:"la-belle.jpg"},
  {id:11,name:"ASSAF Lip Stick",category:"women",categoryName:"نسائي",description:"عطر نسائي أنيق يضيف لمسة مميزة لإطلالتك.",notes:"Arrogate Collection",price:250,image:"lip-stick.jpg"},
  {id:12,name:"ASSAF Wild Colt",category:"unisex",categoryName:"مشترك",description:"عطر مميز يناسب الرجال والنساء.",notes:"30 ml",price:250,image:"wild-colt.jpg"}
];

const WHATSAPP_NUMBER = "201275001721";
const money = value => `${Number(value).toLocaleString("en-US")} EGP`;
const safeReadCart = () => {
  try {
    const saved = JSON.parse(localStorage.getItem("silloraCart")) || [];
    if (!Array.isArray(saved)) return [];
    return saved.map(item => ({id:Number(item.id),quantity:Math.max(1,Math.floor(Number(item.quantity)||1))}))
      .filter(item => products.some(product => product.id === item.id));
  } catch { return []; }
};
let cart = safeReadCart();
let selectedProductId = null;

const $ = id => document.getElementById(id);
const productsGrid = $("productsGrid");
const cartPanel = $("cartPanel");
const overlay = $("overlay");
const cartItems = $("cartItems");
const checkoutModal = $("checkoutModal");
const detailsModal = $("detailsModal");
const menuToggle = $("menuToggle");
const mainNav = $("mainNav");

function renderProducts(filter = "all") {
  const filtered = filter === "all" ? products : products.filter(product => product.category === filter);
  productsGrid.innerHTML = filtered.map(product => `
    <article class="product-card">
      <div class="product-image"><img src="${product.image}" alt="${product.name}" loading="lazy"></div>
      <div class="product-info">
        <span class="product-category">${product.categoryName}</span>
        <h3>${product.name}</h3>
        <p>${product.notes}</p>
        <div class="product-bottom">
          <span class="product-price">${money(product.price)}</span>
          <button class="details-button" type="button" data-details="${product.id}">تفاصيل العطر</button>
          <button class="add-button" type="button" data-add="${product.id}">＋ أضف للسلة</button>
        </div>
      </div>
    </article>`).join("");
}

function setModalState(element, open) {
  element.classList.toggle("active", open);
  element.setAttribute("aria-hidden", String(!open));
  document.body.classList.toggle("modal-open", open || cartPanel.classList.contains("active"));
}
function openDetails(id) {
  const product = products.find(item => item.id === id);
  if (!product) return;
  selectedProductId = id;
  $("detailsCategory").textContent = product.categoryName;
  $("detailsName").textContent = product.name;
  $("detailsDescription").textContent = product.description;
  $("detailsNotes").textContent = product.notes;
  $("detailsPrice").textContent = money(product.price);
  $("detailsImage").src = product.image;
  $("detailsImage").alt = product.name;
  setModalState(detailsModal, true);
}
function closeDetails() { setModalState(detailsModal, false); selectedProductId = null; }
$("closeDetails").addEventListener("click", closeDetails);
$("detailsAddButton").addEventListener("click", () => { if (selectedProductId !== null) { const id = selectedProductId; closeDetails(); addToCart(id); } });

function saveCart() { try { localStorage.setItem("silloraCart", JSON.stringify(cart)); } catch (error) { console.warn("Could not save cart", error); } }
function addToCart(id) {
  if (!products.some(product => product.id === id)) return;
  const existing = cart.find(item => item.id === id);
  if (existing) existing.quantity += 1; else cart.push({id,quantity:1});
  saveCart(); renderCart(); openCart();
}
function changeQuantity(id, amount) {
  const item = cart.find(product => product.id === id);
  if (!item) return;
  item.quantity += amount;
  if (item.quantity <= 0) cart = cart.filter(product => product.id !== id);
  saveCart(); renderCart();
}
function getTotal() {
  return cart.reduce((sum,item) => {
    const product = products.find(entry => entry.id === item.id);
    return sum + (product ? product.price * item.quantity : 0);
  },0);
}
function renderCart() {
  const count = cart.reduce((sum,item) => sum + item.quantity,0);
  $("cartCount").textContent = count;
  $("cartHeadingCount").textContent = `(${count})`;
  $("cartTotal").textContent = money(getTotal());
  $("checkoutTotal").textContent = money(getTotal());
  if (!cart.length) { cartItems.innerHTML = '<p class="empty-message">سلتك لسه فاضية.</p>'; return; }
  cartItems.innerHTML = cart.map(item => {
    const product = products.find(entry => entry.id === item.id);
    if (!product) return "";
    return `<div class="cart-item">
      <img src="${product.image}" alt="${product.name}" loading="lazy">
      <div class="cart-item-info"><h4>${product.name}</h4><p>${money(product.price)}</p>
        <div class="quantity-controls"><button type="button" data-minus="${item.id}" aria-label="تقليل الكمية">−</button><span>${item.quantity}</span><button type="button" data-plus="${item.id}" aria-label="زيادة الكمية">＋</button></div>
        <button class="remove-button" type="button" data-remove="${item.id}">حذف المنتج</button>
      </div></div>`;
  }).join("");
}
function openCart() { cartPanel.classList.add("active");cartPanel.setAttribute("aria-hidden","false");overlay.classList.add("active");document.body.classList.add("modal-open"); }
function closeCart() { cartPanel.classList.remove("active");cartPanel.setAttribute("aria-hidden","true");overlay.classList.remove("active");document.body.classList.toggle("modal-open",checkoutModal.classList.contains("active")||detailsModal.classList.contains("active")); }
$("openCart").addEventListener("click",openCart);
$("closeCart").addEventListener("click",closeCart);
overlay.addEventListener("click",closeCart);

document.addEventListener("click",event => {
  const details = event.target.closest("[data-details]");
  const add = event.target.closest("[data-add]");
  const plus = event.target.closest("[data-plus]");
  const minus = event.target.closest("[data-minus]");
  const remove = event.target.closest("[data-remove]");
  if (details) openDetails(Number(details.dataset.details));
  if (add) addToCart(Number(add.dataset.add));
  if (plus) changeQuantity(Number(plus.dataset.plus),1);
  if (minus) changeQuantity(Number(minus.dataset.minus),-1);
  if (remove) { cart = cart.filter(item => item.id !== Number(remove.dataset.remove));saveCart();renderCart(); }
});

document.querySelectorAll(".filter").forEach(button => button.addEventListener("click",() => {
  document.querySelectorAll(".filter").forEach(item => item.classList.remove("active"));
  button.classList.add("active");renderProducts(button.dataset.filter);
}));

$("checkoutButton").addEventListener("click",() => {
  if (!cart.length) { alert("السلة فارغة! أضف عطراً أولاً.");return; }
  closeCart();setModalState(checkoutModal,true);
});
$("closeCheckout").addEventListener("click",() => setModalState(checkoutModal,false));

$("checkoutForm").addEventListener("submit",event => {
  event.preventDefault();
  if (!cart.length) { alert("السلة فارغة، أضف عطراً أولاً.");return; }
  const name = $("customerName").value.trim();
  const phone = $("customerPhone").value.trim();
  const area = $("customerArea").value.trim();
  const address = $("customerAddress").value.trim();
  const payment = $("paymentMethod").value;
  if (!name || !phone || !area || !address) { alert("من فضلك أكمل جميع البيانات.");return; }
  const normalizedPhone = phone.replace(/[٠-٩]/g,d => "٠١٢٣٤٥٦٧٨٩".indexOf(d));
  if (!/^[0-9+ ]{10,16}$/.test(normalizedPhone)) { alert("من فضلك أدخل رقم هاتف صحيح.");return; }
  const lines = cart.map(item => {
    const product = products.find(entry => entry.id === item.id);
    return product ? `${product.name}\nالكمية: ${item.quantity}\nالسعر: ${product.price} جنيه\nالإجمالي: ${product.price * item.quantity} جنيه` : "";
  }).filter(Boolean).join("\n\n");
  const message = `طلب جديد من SILLORA\n\nبيانات العميل:\nالاسم: ${name}\nالهاتف: ${phone}\nالمنطقة: ${area}\nالعنوان: ${address}\n\nتفاصيل الطلب:\n${lines}\n\nالإجمالي النهائي: ${getTotal()} جنيه\nالتوصيل: الإسماعيلية\nالدفع: ${payment}\n\nشكراً لاختيار SILLORA`;
  const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
  window.open(url,"_blank");
  $("orderMessage").textContent = "تم تجهيز طلبك. أكمل الإرسال من WhatsApp.";
});

menuToggle.addEventListener("click",() => {
  const open = mainNav.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded",String(open));
  menuToggle.setAttribute("aria-label",open?"إغلاق القائمة":"فتح القائمة");
});
mainNav.querySelectorAll("a").forEach(link => link.addEventListener("click",() => {mainNav.classList.remove("open");menuToggle.setAttribute("aria-expanded","false");}));

document.addEventListener("keydown",event => {
  if (event.key !== "Escape") return;
  closeDetails();closeCart();setModalState(checkoutModal,false);
  mainNav.classList.remove("open");menuToggle.setAttribute("aria-expanded","false");
});

renderProducts();
renderCart();
