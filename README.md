# #189 Grocery Delivery App - Advanced

**GharBasket** - a grocery delivery storefront in plain HTML, CSS, and JavaScript. Open `index.html` directly in a browser (file:// works). No server, no CDN, no external assets, fonts, images, or APIs. Product artwork is inline SVG drawn per category.

Built by MITHAIGHAR TOUFIQ

## Honesty note - demo store

This is a **demo store with sample products and sample prices in INR**. No real order is placed, no payment is taken, and nothing is delivered. Payment methods, coupons, delivery slots, GST, and order history are all simulated in the browser and labelled as demo in the UI. A banner at the top of the page and the footer repeat this.

## Features

- Sample catalog of 24 Indian grocery products across 7 categories (Vegetables, Fruits, Dairy and Eggs, Staples, Snacks, Beverages, Meat and Seafood), each with pack-size/weight variants, selling price, MRP, discount percent, veg/non-veg tag, rating, and stock
- Search, category chips, veg-only and in-stock-only filters, and sorting by popularity, price, discount, or name
- Quantity steppers and pack-size selection per product; out-of-stock products cannot be added; cart quantity is capped at available stock
- Cart with editable quantities, line removal, and clear-cart
- Bill math in INR: MRP total, product discount, subtotal, coupon discount, GST at a flat demo rate of 5%, delivery fee of Rs.40 (free at subtotal Rs.499 and above), grand total, and total savings
- Demo coupons with validation: FRESH10 (10% off up to Rs.150, minimum subtotal Rs.299), FIRST50 (flat Rs.50 off, minimum Rs.499), FREEDEL (free delivery, minimum Rs.199); a coupon that no longer meets its minimum after cart edits shows how much more to add
- Delivery slot picker for the next 4 days with 6 time slots per day; some slots are deterministically marked Full and cannot be picked
- Checkout form validation: name, 10-digit Indian mobile starting with 6-9, city, 6-digit PIN code, and address, with inline error messages
- Demo order placement with generated order ID, order history with item snapshots and bill breakup, reorder into cart, cancel demo order, delete single orders, and clear history
- Add-your-own-product form (name, category, pack label, stock, price, MRP with MRP-not-below-price validation) and deletion of custom products; custom products also leave the cart when deleted
- Header stats: products listed, cart value, demo order count, total saved across non-cancelled orders
- All user-entered text is HTML-escaped before rendering
- Persistence in localStorage (cart, coupon, orders, custom products), guarded with try/catch so the page still runs where storage is unavailable; stored data is shape-validated on load
- Responsive layout for phone and desktop

## How to run

Double-click `index.html`, or open it with any modern browser. Everything works offline.

## Architecture

- `index.html` - page structure: header stats, demo banner, four tabs (Shop, Cart and Checkout, Order History, Add Product), footer credit
- `style.css` - green and cream storefront theme, card grid, cart/bill panels, responsive breakpoints
- `script.js` - single IIFE: seed catalog, coupon and slot rules, pure bill computation, cart/order/custom-product state, rendering, validation, and guarded localStorage persistence

## Honest limits

- Sample data only: prices, stock, ratings, and slots are invented for demonstration and do not match any real store
- GST is a flat 5% demo rate; real grocery GST varies by product
- Stock is checked per cart line against the product's listed stock and is not decremented by demo orders
- No accounts, no real payment gateway, no delivery tracking, no backend; data lives only in this browser's localStorage
