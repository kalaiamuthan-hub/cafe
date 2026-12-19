# ABC Cafe

Static multi-page frontend demo website for **ABC Cafe** on Parthasarathy Street, Mattakadai, Thoothukudi, Tamil Nadu.

> **Demo Notice:** Cart items, checkout orders, and contact messages are handled strictly in the browser (`localStorage` preview only). No payments are collected and no data is sent to a server.

## Features

- **Home (`index.html`)**: Hero showcase with 3D parallax card, opening hours board, featured dishes, and fulfillment overview.
- **Menu (`menu.html`)**: Categorized menu (`Specialty Coffee`, `Momos`, `Quick Bites`, `Shakes & Sides`) with category jump pills, 3D tilt cards, and an interactive **3D View** quick-view modal.
- **Cart (`cart.html`)**: Persistent browser cart with quantity controls, item removal, and subtotal summary.
- **Checkout (`checkout.html`)**: Local preview checkout supporting Pickup (in shop), Dine-in (in shop with optional table note), and Delivery (Thoothukudi city limits only, ₹40 sample fee), with recent browser-saved preview orders.
- **About (`about.html`)**: Cafe story and specialty highlights.
- **Contact (`contact.html`)**: Quick contact channels (phone, WhatsApp, email, Instagram), embedded Google Map, opening hours, and a local demo message form.

## Project Structure

```text
abc-cafe/
├── index.html
├── menu.html
├── cart.html
├── checkout.html
├── about.html
├── contact.html
├── assets/
│   ├── css/
│   │   └── styles.css
│   ├── images/
│   │   └── *.jpg
│   └── js/
│       ├── menu.js      # Hard-coded menu catalog & site config
│       └── app.js       # Shared header/footer, cart, 3D tilt/modal & page controllers
├── .gitignore
└── README.md
```

## Running Locally

No build step or dependencies are required. You can open `index.html` directly in a browser, or serve the folder over HTTP:

```bash
# Python 3
python -m http.server 8000

# Node.js (npx)
npx serve .
```

Then visit `http://localhost:8000`.

## Deploying to GitHub Pages

1. Push the contents of `abc-cafe/` to a GitHub repository.
2. Go to **Settings → Pages**.
3. Under **Build and deployment**, select **Deploy from a branch**, choose your default branch (e.g., `main`) and `/ (root)` folder, then save.
4. Your site will be published at `https://<username>.github.io/<repo-name>/`.
