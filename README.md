# Lumière — Handmade Scented Candle Website

A fully responsive, single-page candle store with a working cart and an
order system that sends each order straight to your **WhatsApp**.

## Files
- `index.html` — the page
- `styles.css` — all styling (warm, cozy candle theme)
- `script.js` — products, cart, checkout

## How to view
Just double-click `index.html` — it opens in any browser. No installation needed.

## How customers order
1. Browse candles → tap **+** to add to cart
2. Open the cart (top-right icon) → **Place Order**
3. Fill name, phone, address → **Confirm Order via WhatsApp**
4. WhatsApp opens with the full order pre-filled, sent to your number.
   You then confirm payment & delivery directly with the customer.

## What you MUST change before going live
Open `script.js` and edit the top section:

```js
const CONFIG = {
  whatsappNumber: "919876543210", // ← your WhatsApp number, country code, no + or spaces
};
```

### Edit your candles
In `script.js`, edit the `PRODUCTS` list — change name, scent notes, price,
and image link for each candle. Replace the photo URLs with your own product
photos (upload them to the site folder and use the file name, e.g. `img/lavender.jpg`).

### Other things you can change quickly
- Brand name "Lumière" — search & replace in `index.html`
- Contact email / phone — bottom of `index.html` (Contact section)
- Announcement bar text — top of `index.html`

## Going live (hosting)
Upload all files to any static host — e.g. **Netlify** (drag-and-drop the folder),
**Vercel**, **GitHub Pages**, or your domain's hosting. That's it.

## Optional upgrades later
- Online payments (Razorpay / Stripe checkout)
- Admin dashboard for orders
- Connect a real newsletter (Mailchimp)
