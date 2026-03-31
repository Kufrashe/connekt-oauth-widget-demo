# Vanilla Node Widget Boilerplate

The absolute simplest setup possible for evaluating the Connekt JS Widget with a lightweight Node backend for PKCE security token exchange.

This prevents the bloat of React or Next.js, and natively uses `index.html` directly integrated with standard Express.

## How to Run:
1. `npm install`
2. Configure `.env`: Use your credentials from Connekt Studio.
3. Your **Redirect URI** in Studio MUST be exactly `http://localhost:8080/`
4. Update your Client ID string in `public/index.html` inline script so the widget recognizes your app!
5. Run `node server.js`
6. Open your browser to `http://localhost:8080/` 
