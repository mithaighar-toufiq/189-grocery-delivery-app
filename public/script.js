"use strict";
(function () {
  var STORE_KEY = "gharbasket189-v1";
  var CATEGORIES = ["Vegetables", "Fruits", "Dairy and Eggs", "Staples", "Snacks", "Beverages", "Meat and Seafood"];
  var CAT_STYLE = {
    "Vegetables": { bg: "#e7f4e0", fg: "#2e7d32" },
    "Fruits": { bg: "#fdeeda", fg: "#d97706" },
    "Dairy and Eggs": { bg: "#e8f0fe", fg: "#3367b3" },
    "Staples": { bg: "#f3ead8", fg: "#8a6d2f" },
    "Snacks": { bg: "#fbe7e4", fg: "#b3261e" },
    "Beverages": { bg: "#e2f2f1", fg: "#147d74" },
    "Meat and Seafood": { bg: "#f7e3e3", fg: "#8e2f32" }
  };
  /* Sample catalog. Prices are demo INR values, not a real store's prices. */
  var SEED = [
    ["p01", "Fresh Tomato (Desi)", "Vegetables", true, 60, 4.3, [["500 g", 32, 45], ["1 kg", 59, 85]]],
    ["p02", "Onion (Rose)", "Vegetables", true, 80, 4.2, [["1 kg", 44, 60], ["2 kg", 82, 115]]],
    ["p03", "Potato (Jyoti)", "Vegetables", true, 75, 4.4, [["1 kg", 38, 52], ["3 kg", 105, 150]]],
    ["p04", "Green Chilli", "Vegetables", true, 40, 4.1, [["100 g", 18, 25], ["250 g", 39, 55]]],
    ["p05", "Coriander Leaves Bunch", "Vegetables", true, 0, 4.0, [["1 bunch", 15, 20]]],
    ["p06", "Alphonso Mango", "Fruits", true, 30, 4.8, [["500 g", 249, 320], ["1 kg", 479, 620]]],
    ["p07", "Banana Robusta", "Fruits", true, 50, 4.5, [["6 pcs", 54, 72], ["12 pcs", 99, 140]]],
    ["p08", "Pomegranate", "Fruits", true, 35, 4.6, [["500 g", 129, 170], ["1 kg", 244, 330]]],
    ["p09", "Toned Milk", "Dairy and Eggs", true, 90, 4.6, [["500 ml", 28, 30], ["1 L", 54, 60]]],
    ["p10", "Curd Cup", "Dairy and Eggs", true, 45, 4.4, [["400 g", 38, 45], ["1 kg", 88, 105]]],
    ["p11", "Farm Eggs", "Dairy and Eggs", false, 40, 4.5, [["6 pcs", 49, 60], ["12 pcs", 92, 115], ["30 pcs tray", 215, 270]]],
    ["p12", "Paneer Fresh", "Dairy and Eggs", true, 25, 4.7, [["200 g", 95, 120], ["500 g", 229, 285]]],
    ["p13", "Whole Wheat Atta", "Staples", true, 55, 4.6, [["5 kg", 219, 275], ["10 kg", 415, 530]]],
    ["p14", "Sona Masoori Rice", "Staples", true, 48, 4.5, [["5 kg", 329, 410], ["10 kg", 629, 790]]],
    ["p15", "Toor Dal", "Staples", true, 38, 4.4, [["500 g", 84, 105], ["1 kg", 159, 199]]],
    ["p16", "Cold Pressed Groundnut Oil", "Staples", true, 22, 4.7, [["1 L", 289, 360], ["5 L", 1349, 1650]]],
    ["p17", "Masala Potato Chips", "Snacks", true, 70, 4.2, [["90 g", 35, 45], ["200 g", 75, 99]]],
    ["p18", "Roasted Makhana", "Snacks", true, 33, 4.5, [["100 g", 119, 150], ["250 g", 269, 340]]],
    ["p19", "Choco Chip Cookies", "Snacks", true, 44, 4.3, [["200 g", 69, 85], ["400 g", 129, 160]]],
    ["p20", "Filter Coffee Powder", "Beverages", true, 28, 4.8, [["250 g", 189, 240], ["500 g", 359, 460]]],
    ["p21", "Assam Tea Leaves", "Beverages", true, 36, 4.6, [["250 g", 145, 180], ["500 g", 275, 345]]],
    ["p22", "Tender Coconut Water", "Beverages", true, 26, 4.4, [["200 ml", 45, 60], ["Pack of 4 x 200 ml", 165, 220]]],
    ["p23", "Chicken Curry Cut", "Meat and Seafood", false, 18, 4.3, [["500 g", 179, 220], ["1 kg", 339, 420]]],
    ["p24", "Jaggery Powder", "Staples", true, 29, 4.5, [["500 g", 65, 80], ["1 kg", 119, 150]]]
  ].map(function (r) {
    return {
      id: r[0], name: r[1], cat: r[2], veg: r[3], stock: r[4], rating: r[5], custom: false,
      variants: r[6].map(function (v) { return { label: v[0], price: v[1], mrp: v[2] }; })
    };
  });

  var COUPONS = {
    "FRESH10": { type: "percent", value: 10, cap: 150, min: 299, desc: "10% off up to Rs.150" },
    "FIRST50": { type: "flat", value: 50, cap: 50, min: 499, desc: "Flat Rs.50 off" },
    "FREEDEL": { type: "freedel", value: 0, cap: 0, min: 199, desc: "Free delivery" }
  };
  var SLOT_TIMES = ["7-9 AM", "9-11 AM", "12-2 PM", "4-6 PM", "6-8 PM", "8-10 PM"];
  var GST_RATE = 0.05, DELIVERY_FEE = 40, FREE_ABOVE = 499;

  var state = { custom: [], cart: {}, coupon: null, orders: [] };
  var ui = { cat: "All", search: "", sort: "popular", vegOnly: false, stockOnly: false, slotDay: 0, slotTime: null, cardQty: {}, cardVar: {} };

  function $(id) { return document.getElementById(id); }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function rs(n) { return "Rs." + Math.round(n).toLocaleString("en-IN"); }
  function save() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch (e) { /* file:// or private mode: keep running in memory */ }
  }
  function load() {
    try {
      var raw = localStorage.getItem(STORE_KEY);
      if (!raw) return;
      var d = JSON.parse(raw);
      if (!d || typeof d !== "object") return;
      if (Array.isArray(d.custom)) state.custom = d.custom.filter(validProduct);
      if (d.cart && typeof d.cart === "object") {
        Object.keys(d.cart).forEach(function (k) {
          var q = parseInt(d.cart[k], 10);
          if (q > 0) state.cart[k] = Math.min(q, 99);
        });
      }
      if (typeof d.coupon === "string" && COUPONS[d.coupon]) state.coupon = d.coupon;
      if (Array.isArray(d.orders)) state.orders = d.orders.filter(function (o) { return o && o.id && Array.isArray(o.items); });
    } catch (e) { /* corrupted storage: start fresh */ }
  }
  function validProduct(p) {
    return p && typeof p.id === "string" && typeof p.name === "string" && CATEGORIES.indexOf(p.cat) >= 0 &&
      Array.isArray(p.variants) && p.variants.length > 0 &&
      p.variants.every(function (v) { return v && v.price > 0 && v.mrp >= v.price; });
  }
  function catalog() { return SEED.concat(state.custom); }
  function findProduct(id) {
    var all = catalog();
    for (var i = 0; i < all.length; i++) if (all[i].id === id) return all[i];
    return null;
  }
  function cartKey(id, varIdx) { return id + "|" + varIdx; }
  function cartLines() {
    var lines = [];
    Object.keys(state.cart).forEach(function (k) {
      var parts = k.split("|"), p = findProduct(parts[0]), vi = parseInt(parts[1], 10);
      if (!p || !p.variants[vi]) return;
      lines.push({ key: k, product: p, varIdx: vi, variant: p.variants[vi], qty: state.cart[k] });
    });
    lines.sort(function (a, b) { return a.product.name.localeCompare(b.product.name); });
    return lines;
  }
  function computeBill(lines, couponCode) {
    var mrp = 0, subtotal = 0, items = 0;
    lines.forEach(function (l) {
      mrp += l.variant.mrp * l.qty;
      subtotal += l.variant.price * l.qty;
      items += l.qty;
    });
    var couponDisc = 0, couponValid = false, freeDel = false;
    var c = couponCode ? COUPONS[couponCode] : null;
    if (c && subtotal >= c.min) {
      couponValid = true;
      if (c.type === "percent") couponDisc = Math.min(Math.round(subtotal * c.value / 100), c.cap);
      else if (c.type === "flat") couponDisc = Math.min(c.value, subtotal);
      else if (c.type === "freedel") freeDel = true;
    }
    var taxable = Math.max(subtotal - couponDisc, 0);
    var gst = Math.round(taxable * GST_RATE);
    var delivery = 0;
    if (lines.length > 0 && subtotal < FREE_ABOVE && !freeDel) delivery = DELIVERY_FEE;
    return {
      items: items, mrp: mrp, subtotal: subtotal, productDisc: mrp - subtotal,
      couponDisc: couponDisc, couponValid: couponValid, gst: gst, delivery: delivery,
      total: taxable + gst + delivery, savings: (mrp - subtotal) + couponDisc
    };
  }
  function addToCart(id, varIdx, qty) {
    var p = findProduct(id);
    if (!p || !p.variants[varIdx]) return { ok: false, error: "Product not found." };
    if (p.stock <= 0) return { ok: false, error: "Out of stock." };
    qty = parseInt(qty, 10);
    if (!(qty > 0)) return { ok: false, error: "Quantity must be at least 1." };
    var k = cartKey(id, varIdx);
    var next = (state.cart[k] || 0) + qty;
    if (next > p.stock) return { ok: false, error: "Only " + p.stock + " in stock for this item." };
    state.cart[k] = next;
    save(); renderAll();
    return { ok: true };
  }
  function setCartQty(key, qty) {
    var parts = key.split("|"), p = findProduct(parts[0]);
    qty = parseInt(qty, 10);
    if (!(qty > 0)) { delete state.cart[key]; }
    else if (p && qty > p.stock) { state.cart[key] = p.stock; }
    else state.cart[key] = qty;
    save(); renderAll();
  }
  function validateCheckout(v) {
    var errors = {};
    if (!v.name || v.name.trim().length < 3) errors.coName = "Enter your full name (at least 3 characters).";
    if (!/^[6-9][0-9]{9}$/.test(v.mobile || "")) errors.coMobile = "Enter a valid 10-digit Indian mobile number starting with 6, 7, 8, or 9.";
    if (!v.city) errors.coCity = "Select your city.";
    if (!/^[1-9][0-9]{5}$/.test(v.pin || "")) errors.coPin = "Enter a valid 6-digit PIN code.";
    if (!v.address || v.address.trim().length < 10) errors.coAddress = "Enter your full address (at least 10 characters).";
    return errors;
  }
  function slotIsFull(dayOffset, timeIdx) { return (dayOffset * 3 + timeIdx * 2) % 5 === 0; }
  function slotDayLabel(offset) {
    var d = new Date(); d.setDate(d.getDate() + offset);
    var days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    var months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    var tag = offset === 0 ? "Today" : offset === 1 ? "Tomorrow" : days[d.getDay()];
    return tag + ", " + d.getDate() + " " + months[d.getMonth()];
  }

  /* ---------- rendering ---------- */
  function catArt(cat) {
    var st = CAT_STYLE[cat] || CAT_STYLE["Staples"];
    var paths = {
      "Vegetables": '<path d="M29 8c6 8 6 14 0 20-6-6-6-12 0-20Z"/><path d="M29 28c-8 2-14-1-17-8 8-2 14 1 17 8Z"/><path d="M29 28c8 2 14-1 17-8-8-2-14 1-17 8Z"/>',
      "Fruits": '<circle cx="29" cy="34" r="15"/><path d="M29 19c0-6 3-9 8-11 1 6-2 10-8 11Z"/>',
      "Dairy and Eggs": '<path d="M23 10h12l2 8v28a4 4 0 0 1-4 4h-8a4 4 0 0 1-4-4V18Z"/><path d="M21 30h16"/>',
      "Staples": '<path d="M18 14h22l3 36H15Z"/><path d="M18 24h22"/>',
      "Snacks": '<path d="M18 10h22l-2 40H20Z"/><path d="M19 22h20"/>',
      "Beverages": '<path d="M20 12h18l-2 38H22Z"/><path d="M29 12V5h8"/>',
      "Meat and Seafood": '<path d="M12 32c8-10 20-14 32-10-3 12-12 20-24 21Z"/><circle cx="38" cy="28" r="2.4"/>'
    };
    return '<svg viewBox="0 0 58 58" aria-hidden="true"><g fill="none" stroke="' + st.fg + '" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">' + (paths[cat] || paths["Staples"]) + "</g></svg>";
  }
  function visibleProducts() {
    var q = ui.search.trim().toLowerCase();
    var list = catalog().filter(function (p) {
      if (ui.cat !== "All" && p.cat !== ui.cat) return false;
      if (ui.vegOnly && !p.veg) return false;
      if (ui.stockOnly && p.stock <= 0) return false;
      if (q && (p.name + " " + p.cat).toLowerCase().indexOf(q) < 0) return false;
      return true;
    });
    var base = function (p) { return p.variants[0]; };
    list.sort(function (a, b) {
      if (ui.sort === "priceAsc") return base(a).price - base(b).price;
      if (ui.sort === "priceDesc") return base(b).price - base(a).price;
      if (ui.sort === "discount") {
        var da = (base(a).mrp - base(a).price) / base(a).mrp, db = (base(b).mrp - base(b).price) / base(b).mrp;
        return db - da;
      }
      if (ui.sort === "name") return a.name.localeCompare(b.name);
      return (b.rating || 0) - (a.rating || 0);
    });
    return list;
  }
  function renderChips() {
    var cats = ["All"].concat(CATEGORIES);
    $("catChips").innerHTML = cats.map(function (c) {
      return '<button type="button" class="chip' + (ui.cat === c ? " active" : "") + '" data-cat="' + esc(c) + '">' + esc(c) + "</button>";
    }).join("");
  }
  function renderGrid() {
    var list = visibleProducts();
    $("resultCount").textContent = "Showing " + list.length + " of " + catalog().length + " products (sample catalog).";
    $("gridEmpty").hidden = list.length > 0;
    $("grid").innerHTML = list.map(function (p) {
      var vi = ui.cardVar[p.id] || 0;
      if (!p.variants[vi]) vi = 0;
      var v = p.variants[vi];
      var off = v.mrp > v.price ? Math.round((v.mrp - v.price) * 100 / v.mrp) : 0;
      var qty = ui.cardQty[p.id] || 1;
      var st = CAT_STYLE[p.cat] || CAT_STYLE["Staples"];
      var opts = p.variants.map(function (vv, i) {
        return '<option value="' + i + '"' + (i === vi ? " selected" : "") + ">" + esc(vv.label) + " - " + rs(vv.price) + "</option>";
      }).join("");
      return '<article class="card" data-id="' + esc(p.id) + '">' +
        '<div class="art" style="background:' + st.bg + '">' + catArt(p.cat) + "</div>" +
        "<h3>" + esc(p.name) + "</h3>" +
        '<div class="meta"><span>' + esc(p.cat) + '</span>' +
        '<span class="vegtag ' + (p.veg ? "veg" : "nonveg") + '">' + (p.veg ? "Veg" : "Non-veg") + "</span>" +
        (p.rating ? "<span>Rating " + p.rating.toFixed(1) + " / 5</span>" : "<span>Your product</span>") +
        (off ? '<span class="offtag">' + off + "% off</span>" : "") + "</div>" +
        '<div class="meta"><span>' + (p.stock > 0 ? "In stock: " + p.stock : "Out of stock") + "</span></div>" +
        '<select class="varSel" aria-label="Pack size for ' + esc(p.name) + '">' + opts + "</select>" +
        '<div class="price-row"><span class="price">' + rs(v.price) + '</span><span class="mrp">' + rs(v.mrp) + "</span></div>" +
        '<div class="qty-row"><div class="stepper">' +
        '<button type="button" class="qMinus" aria-label="Decrease quantity">-</button><span class="qVal">' + qty + "</span>" +
        '<button type="button" class="qPlus" aria-label="Increase quantity">+</button></div>' +
        '<button type="button" class="btn primary addBtn"' + (p.stock <= 0 ? " disabled" : "") + ">" + (p.stock <= 0 ? "Out of Stock" : "Add to Cart") + "</button></div>" +
        "</article>";
    }).join("");
  }
  function renderCart() {
    var lines = cartLines();
    var bill = computeBill(lines, state.coupon);
    $("cartBadge").textContent = bill.items;
    $("cartEmpty").hidden = lines.length > 0;
    $("cartLines").innerHTML = lines.map(function (l) {
      return '<div class="cart-line" data-key="' + esc(l.key) + '">' +
        '<div class="info"><strong>' + esc(l.product.name) + "</strong>" +
        '<span class="muted small">' + esc(l.variant.label) + " at " + rs(l.variant.price) + " (MRP " + rs(l.variant.mrp) + ")</span></div>" +
        '<div class="stepper"><button type="button" class="cMinus" aria-label="Decrease">-</button><span>' + l.qty + '</span><button type="button" class="cPlus" aria-label="Increase">+</button></div>' +
        '<span class="line-total">' + rs(l.variant.price * l.qty) + "</span>" +
        '<button type="button" class="mini danger cRemove">Remove</button></div>';
    }).join("");
    $("billMrp").textContent = rs(bill.mrp);
    $("billProdDisc").textContent = "- " + rs(bill.productDisc);
    $("billSubtotal").textContent = rs(bill.subtotal);
    $("billCoupon").textContent = "- " + rs(bill.couponDisc);
    $("billGst").textContent = rs(bill.gst);
    $("billDelivery").textContent = bill.delivery === 0 && lines.length ? "FREE" : rs(bill.delivery);
    $("billTotal").textContent = rs(bill.total);
    $("btnCouponRemove").hidden = !state.coupon;
    if (state.coupon) {
      $("couponInput").value = state.coupon;
      var c = COUPONS[state.coupon];
      var msg = $("couponMsg");
      if (bill.couponValid) { msg.textContent = "Coupon " + state.coupon + " applied: " + c.desc + "."; msg.className = "msg ok"; }
      else { msg.textContent = "Coupon " + state.coupon + " needs a subtotal of at least " + rs(c.min) + ". Add " + rs(c.min - bill.subtotal) + " more."; msg.className = "msg bad"; }
    }
    return bill;
  }
  function renderSlots() {
    $("slotDays").innerHTML = [0, 1, 2, 3].map(function (d) {
      return '<button type="button" class="chip' + (ui.slotDay === d ? " active" : "") + '" data-day="' + d + '">' + slotDayLabel(d) + "</button>";
    }).join("");
    $("slotTimes").innerHTML = SLOT_TIMES.map(function (t, i) {
      var full = slotIsFull(ui.slotDay, i);
      return '<button type="button" class="chip' + (ui.slotTime === t ? " active" : "") + '" data-time="' + esc(t) + '"' + (full ? " disabled" : "") + ">" + esc(t) + (full ? " (Full)" : "") + "</button>";
    }).join("");
  }
  function renderOrders() {
    $("ordersEmpty").hidden = state.orders.length > 0;
    $("orderList").innerHTML = state.orders.map(function (o) {
      var items = o.items.map(function (it) {
        return "<li>" + esc(it.name) + " (" + esc(it.label) + ") x " + it.qty + " - " + rs(it.price * it.qty) + "</li>";
      }).join("");
      var cancelled = o.status.indexOf("Cancelled") === 0;
      return '<div class="order" data-oid="' + esc(o.id) + '">' +
        '<div class="order-head"><strong>Order ' + esc(o.id) + '</strong><span class="status' + (cancelled ? " cancelled" : "") + '">' + esc(o.status) + "</span></div>" +
        '<p class="muted small">Placed ' + esc(o.placedOn) + " | Slot: " + esc(o.slot) + " | Payment: " + esc(o.payment) +
        "<br>Deliver to: " + esc(o.customer.name) + ", " + esc(o.customer.address) + ", " + esc(o.customer.city) + " - " + esc(o.customer.pin) + " | Mobile " + esc(o.customer.mobile) + "</p>" +
        "<ul>" + items + "</ul>" +
        '<p><strong>Total (demo): ' + rs(o.bill.total) + "</strong> <span class=\"muted\">(subtotal " + rs(o.bill.subtotal) + ", GST " + rs(o.bill.gst) + ", delivery " + rs(o.bill.delivery) + ", saved " + rs(o.bill.savings) + ")</span></p>" +
        '<div class="actions"><button type="button" class="mini oReorder">Reorder</button>' +
        (cancelled ? "" : '<button type="button" class="mini danger oCancel">Cancel demo order</button>') +
        '<button type="button" class="mini danger oDelete">Delete from history</button></div></div>';
    }).join("");
  }
  function renderCustom() {
    $("customEmpty").hidden = state.custom.length > 0;
    $("customList").innerHTML = state.custom.map(function (p) {
      return '<div class="custom-row" data-id="' + esc(p.id) + '"><span><strong>' + esc(p.name) + "</strong> " +
        '<span class="muted small">' + esc(p.cat) + " | " + esc(p.variants[0].label) + " | " + rs(p.variants[0].price) + " | stock " + p.stock + "</span></span>" +
        '<button type="button" class="mini danger delCustom">Delete</button></div>';
    }).join("");
  }
  function renderStats() {
    var bill = computeBill(cartLines(), state.coupon);
    var savedTotal = state.orders.reduce(function (s, o) {
      return s + (o.status.indexOf("Cancelled") === 0 ? 0 : (o.bill.savings || 0));
    }, 0);
    $("statCatalog").textContent = catalog().length;
    $("statCart").textContent = rs(bill.total);
    $("statOrders").textContent = state.orders.length;
    $("statSaved").textContent = rs(savedTotal);
  }
  function renderAll() { renderChips(); renderGrid(); renderCart(); renderSlots(); renderOrders(); renderCustom(); renderStats(); }

  /* ---------- events ---------- */
  function switchTab(name) {
    document.querySelectorAll(".tab").forEach(function (t) { t.classList.toggle("active", t.dataset.tab === name); });
    document.querySelectorAll(".tabpane").forEach(function (p) { p.classList.toggle("active", p.id === "tab-" + name); });
  }
  document.querySelectorAll(".tab").forEach(function (t) {
    t.addEventListener("click", function () { switchTab(t.dataset.tab); });
  });
  $("search").addEventListener("input", function () { ui.search = this.value; renderGrid(); });
  $("sortSel").addEventListener("change", function () { ui.sort = this.value; renderGrid(); });
  $("vegOnly").addEventListener("change", function () { ui.vegOnly = this.checked; renderGrid(); });
  $("stockOnly").addEventListener("change", function () { ui.stockOnly = this.checked; renderGrid(); });
  $("catChips").addEventListener("click", function (e) {
    var b = e.target.closest("[data-cat]");
    if (!b) return;
    ui.cat = b.dataset.cat; renderChips(); renderGrid();
  });
  $("grid").addEventListener("change", function (e) {
    if (!e.target.classList.contains("varSel")) return;
    var card = e.target.closest(".card");
    ui.cardVar[card.dataset.id] = parseInt(e.target.value, 10);
    renderGrid();
  });
  $("grid").addEventListener("click", function (e) {
    var card = e.target.closest(".card");
    if (!card) return;
    var id = card.dataset.id;
    if (e.target.classList.contains("qPlus")) { ui.cardQty[id] = Math.min((ui.cardQty[id] || 1) + 1, 99); renderGrid(); }
    else if (e.target.classList.contains("qMinus")) { ui.cardQty[id] = Math.max((ui.cardQty[id] || 1) - 1, 1); renderGrid(); }
    else if (e.target.classList.contains("addBtn")) {
      var res = addToCart(id, ui.cardVar[id] || 0, ui.cardQty[id] || 1);
      if (!res.ok) { window.alert(res.error); }
      else { e.target.textContent = "Added"; setTimeout(renderGrid, 700); }
    }
  });
  $("cartLines").addEventListener("click", function (e) {
    var line = e.target.closest(".cart-line");
    if (!line) return;
    var key = line.dataset.key, qty = state.cart[key] || 0;
    if (e.target.classList.contains("cPlus")) setCartQty(key, qty + 1);
    else if (e.target.classList.contains("cMinus")) setCartQty(key, qty - 1);
    else if (e.target.classList.contains("cRemove")) setCartQty(key, 0);
  });
  $("btnClearCart").addEventListener("click", function () {
    state.cart = {}; state.coupon = null; $("couponInput").value = ""; $("couponMsg").textContent = "";
    save(); renderAll();
  });
  $("btnCoupon").addEventListener("click", function () {
    var code = $("couponInput").value.trim().toUpperCase();
    var msg = $("couponMsg");
    if (!code) { msg.textContent = "Enter a coupon code first."; msg.className = "msg bad"; return; }
    if (!COUPONS[code]) { msg.textContent = "Coupon " + code + " is not valid in this demo store."; msg.className = "msg bad"; return; }
    state.coupon = code; save(); renderCart(); renderStats();
  });
  $("btnCouponRemove").addEventListener("click", function () {
    state.coupon = null; $("couponInput").value = ""; $("couponMsg").textContent = "Coupon removed.";
    $("couponMsg").className = "msg"; save(); renderCart(); renderStats();
  });
  $("slotDays").addEventListener("click", function (e) {
    var b = e.target.closest("[data-day]");
    if (!b) return;
    ui.slotDay = parseInt(b.dataset.day, 10); ui.slotTime = null; renderSlots();
  });
  $("slotTimes").addEventListener("click", function (e) {
    var b = e.target.closest("[data-time]");
    if (!b || b.disabled) return;
    ui.slotTime = b.dataset.time; $("slotMsg").textContent = ""; renderSlots();
  });

  $("checkoutForm").addEventListener("submit", function (e) {
    e.preventDefault();
    var v = {
      name: $("coName").value, mobile: $("coMobile").value.trim(), city: $("coCity").value,
      pin: $("coPin").value.trim(), address: $("coAddress").value
    };
    var errors = validateCheckout(v);
    ["coName", "coMobile", "coCity", "coPin", "coAddress"].forEach(function (f) {
      $("err-" + f).textContent = errors[f] || "";
    });
    var msg = $("checkoutMsg");
    var lines = cartLines();
    if (lines.length === 0) { msg.textContent = "Your cart is empty. Add products before placing a demo order."; msg.className = "msg bad"; return; }
    if (!ui.slotTime) {
      $("slotMsg").textContent = "Please pick a delivery slot.";
      $("slotMsg").className = "msg bad";
      msg.textContent = "Please pick a delivery slot above."; msg.className = "msg bad"; return;
    }
    if (Object.keys(errors).length) { msg.textContent = "Please fix the highlighted fields."; msg.className = "msg bad"; return; }
    var bill = computeBill(lines, state.coupon);
    var pay = document.querySelector('input[name="pay"]:checked');
    var order = {
      id: "GB-DEMO-" + Date.now().toString(36).toUpperCase().slice(-6),
      placedOn: new Date().toLocaleString("en-IN"),
      slot: slotDayLabel(ui.slotDay) + ", " + ui.slotTime,
      payment: pay ? pay.value : "UPI (demo)",
      status: "Placed (demo)",
      customer: { name: v.name.trim(), mobile: v.mobile, city: v.city, pin: v.pin, address: v.address.trim() },
      items: lines.map(function (l) {
        return { productId: l.product.id, varIdx: l.varIdx, name: l.product.name, label: l.variant.label, price: l.variant.price, qty: l.qty };
      }),
      bill: bill
    };
    state.orders.unshift(order);
    state.cart = {}; state.coupon = null;
    $("couponInput").value = ""; $("couponMsg").textContent = "";
    msg.textContent = ""; ui.slotTime = null;
    save(); renderAll();
    var box = $("orderSuccess");
    box.hidden = false;
    box.innerHTML = "<strong>Demo order placed: " + esc(order.id) + "</strong><br>Slot: " + esc(order.slot) +
      " | Total (demo): " + rs(bill.total) + " | Payment: " + esc(order.payment) +
      "<br>Nothing was charged and nothing will be delivered. See the Order History tab to reorder or cancel.";
  });

  $("orderList").addEventListener("click", function (e) {
    var wrap = e.target.closest(".order");
    if (!wrap) return;
    var oid = wrap.dataset.oid;
    var order = state.orders.filter(function (o) { return o.id === oid; })[0];
    if (!order) return;
    if (e.target.classList.contains("oCancel")) { order.status = "Cancelled (demo)"; save(); renderAll(); }
    else if (e.target.classList.contains("oDelete")) {
      state.orders = state.orders.filter(function (o) { return o.id !== oid; }); save(); renderAll();
    } else if (e.target.classList.contains("oReorder")) {
      var added = 0, skipped = 0;
      order.items.forEach(function (it) {
        var res = addToCart(it.productId, it.varIdx, it.qty);
        if (res.ok) added++; else skipped++;
      });
      renderAll(); switchTab("checkout");
      var msg = $("checkoutMsg");
      msg.textContent = "Reorder: " + added + " item line(s) added to cart" + (skipped ? ", " + skipped + " skipped (out of stock or removed)" : "") + ".";
      msg.className = "msg " + (added ? "ok" : "bad");
    }
  });
  $("btnClearOrders").addEventListener("click", function () { state.orders = []; save(); renderAll(); });

  $("apCat").innerHTML = CATEGORIES.map(function (c) { return "<option>" + esc(c) + "</option>"; }).join("");
  $("addForm").addEventListener("submit", function (e) {
    e.preventDefault();
    var name = $("apName").value.trim(), cat = $("apCat").value, pack = $("apPack").value.trim();
    var stock = parseInt($("apStock").value, 10), price = parseFloat($("apPrice").value), mrp = parseFloat($("apMrp").value);
    var errors = {};
    if (name.length < 3) errors.apName = "Product name needs at least 3 characters.";
    if (CATEGORIES.indexOf(cat) < 0) errors.apCat = "Pick a category.";
    if (!pack) errors.apPack = "Enter a pack label, e.g. 500 g.";
    if (!(stock >= 0) || String(stock) !== $("apStock").value.trim()) errors.apStock = "Stock must be a whole number, 0 or more.";
    if (!(price > 0)) errors.apPrice = "Selling price must be above Rs.0.";
    if (!(mrp > 0)) errors.apMrp = "MRP must be above Rs.0.";
    else if (price > 0 && mrp < price) errors.apMrp = "MRP cannot be lower than the selling price.";
    ["apName", "apCat", "apPack", "apStock", "apPrice", "apMrp"].forEach(function (f) { $("err-" + f).textContent = errors[f] || ""; });
    var msg = $("addMsg");
    if (Object.keys(errors).length) { msg.textContent = "Please fix the highlighted fields."; msg.className = "msg bad"; return; }
    state.custom.push({
      id: "c" + Date.now().toString(36), name: name, cat: cat, veg: $("apVeg").checked,
      stock: stock, rating: 0, custom: true,
      variants: [{ label: pack, price: Math.round(price), mrp: Math.round(mrp) }]
    });
    save(); renderAll();
    msg.textContent = "Added \"" + name + "\" to the Shop tab."; msg.className = "msg ok";
    e.target.reset(); $("apVeg").checked = true;
  });
  $("customList").addEventListener("click", function (e) {
    if (!e.target.classList.contains("delCustom")) return;
    var id = e.target.closest(".custom-row").dataset.id;
    state.custom = state.custom.filter(function (p) { return p.id !== id; });
    Object.keys(state.cart).forEach(function (k) { if (k.split("|")[0] === id) delete state.cart[k]; });
    save(); renderAll();
  });

  load();
  renderAll();
  window.__app = {
    state: state, ui: ui, catalog: catalog, cartLines: cartLines, computeBill: computeBill,
    addToCart: addToCart, setCartQty: setCartQty, validateCheckout: validateCheckout,
    slotIsFull: slotIsFull, COUPONS: COUPONS, switchTab: switchTab
  };
})();
