require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');

const app = express();
app.use(cors());
app.use(express.json());

// Serve static HTML page
app.use(express.static(path.join(__dirname, 'public')));

// Required credentials
const CLIENT_ID = process.env.CONNEKT_CLIENT_ID;
const CLIENT_SECRET = process.env.CONNEKT_CLIENT_SECRET;
const REDIRECT_URI = process.env.CONNEKT_REDIRECT_URI || "http://localhost:8080";
const TOKEN_URL = "https://connekt.social/oauth/token";

// Endpoint to securely execute the token exchange received from the frontend widget
app.post('/auth/connekt/callback', async (req, res) => {
    const { code, state, verifier } = req.body;

    if (!code || !verifier) {
        return res.status(400).json({ error: "Missing authorization code or verifier from widget." });
    }

    try {
        // Exchange payload
        const formData = new URLSearchParams({
            grant_type: 'authorization_code',
            client_id: CLIENT_ID,
            client_secret: CLIENT_SECRET,
            code: code,
            redirect_uri: REDIRECT_URI,
            code_verifier: verifier
        });

        // Backend hitting the Connekt authorization server
        const tokenResponse = await fetch(TOKEN_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            body: formData.toString()
        });

        if (!tokenResponse.ok) {
            const errBody = await tokenResponse.text();
            console.error("Connekt API Error:", errBody);
            return res.status(tokenResponse.status).json({ error: "Exchange failed", details: errBody });
        }

        const tokenData = await tokenResponse.json();
        
        // Fetch User profile (api/v1/me) securely!
        const meRes = await fetch("https://connekt.social/api/v1/me", {
            headers: { Authorization: `Bearer ${tokenData.access_token}` }
        });
        const meData = await meRes.json();

        // Send user back to frontend securely without leaking access_token if we don't need to
        console.log(`Success! ${meData.user?.username} authenticated.`);
        res.json({ status: "success", user: meData.user });
        
    } catch (err) {
        console.error("Server execution error:", err);
        res.status(500).json({ error: "Internal Server Error" });
    }
});

const PORT = process.env.PORT || 8080;
app.listen(PORT, () => {
    console.log(`Vanilla Node Server listening intensely on http://localhost:${PORT}`);
});
