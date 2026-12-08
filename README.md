<a href="https://vinfayz.xyz"><img src="assets/banner.svg" alt="vinfayz.xyz, the VINFAYZ store" width="100%"></a>

<p align="center">
  <a href="https://vinfayz.xyz"><img src="https://img.shields.io/badge/Live-vinfayz.xyz-D4AF37?style=for-the-badge&labelColor=0A0A0A" alt="Live site"></a>
  <img src="https://img.shields.io/badge/Vanilla-HTML%20·%20CSS%20·%20JS-D4AF37?style=for-the-badge&labelColor=0A0A0A" alt="Stack">
  <img src="https://img.shields.io/badge/Frameworks-none-D4AF37?style=for-the-badge&labelColor=0A0A0A" alt="No frameworks">
</p>

The frontend of **[vinfayz.xyz](https://vinfayz.xyz)**, the store for VINFAYZ eBooks, Notion templates and apps. It's built from scratch with no frameworks, no page builder and no WordPress. Just three core files and a lot of care.

---

### ◆ What's inside

- **Single-page app with real routes.** Home, Shop, product pages, Cart, Checkout, Confirmation, Blog, About, FAQ, Contact and the legal pages, all rendered by `script.js` with clean URLs like `/product/price-matrix`
- **The "Obsidian" design system.** Solid black header, cinematic black hero, ivory sections, hairline borders, sharp 10 to 14 px corners, Sora display type with Playfair italic accents
- **A 3D book on the product page.** Spine, page edges, back cover, floating glow, floor shadow and mouse tilt, all in pure CSS
- **Checkout flow.** Order bump ("Complete the set"), quantity locked at 1 for digital goods, Razorpay for INR and PayPal for international buyers
- **Smart FAQ chat.** A floating support assistant that only answers from verified store facts (prices, delivery, refunds, contact) and sends everything else to email. It also has a guard that refuses trading advice
- **Mobile first.** Fits 360 px screens, respects safe areas, with a sticky buy bar on the flagship product page

### ◆ Files

| File | What it does |
|---|---|
| `index.html` | App shell, meta tags, fonts |
| `script.js` | Router, page templates, catalogue, cart, chat assistant |
| `style.css` | The full Obsidian design system |
| `premium.css` / `premium.js` | Premium layer: spotlight hero, candlestick visuals, motion |
| `premium-checkout.js` | Checkout UI and payment hand-off |

> **Not included:** the PHP API (`/api/*`), payment keys, product files and image assets. Those stay private on the server. Open **[vinfayz.xyz](https://vinfayz.xyz)** to see the real thing.

---

<p align="center"><sub>Built by <a href="https://github.com/Vinfayz">VINFAYZ</a> · Think • Build • Lead</sub></p>
