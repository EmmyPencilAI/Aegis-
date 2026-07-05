# 🛡️ Quantum Aegis

> **Precision. Intelligence. Performance.**  
> *An institutional-grade, AI-assisted quantitative cryptocurrency trading platform.*

---

## 🚀 Key Modules

Quantum Aegis is built with modular components that operate in high-frequency regimes:

1. **Quantum Terminal**: Real-time spot price indexing, volume oscillators, and position telemetry.
2. **Quantum Simulator**: Micro-historical backtesting allowing strategy verification across adjustable slippage levels, commission fees, and timeframes.
3. **Quantum Intelligence**: AI model powered by Gemini Flash that scans candlestick charts, maps market regimes, and scores signal confidence.
4. **Quantum Safeguards**: Institutional risk filters including max drawdown, consecutive loss cooldowns, and a global Emergency Circuit Breaker.

---

## 🛠️ Technology Stack

- **Frontend**: React 19, Tailwind CSS, Lucide icons, and Recharts.
- **Backend**: Express, Node.js with Native TypeScript Support, and Vite Asset Middleware.
- **AI Core**: Google Gemini Flash via the official `@google/genai` v2 SDK.
- **Persistence**: High-fidelity local file database with transactional backup.

---

## 📥 Setup and Installation

### Local Development

1. **Clone & Install Dependencies**:
   ```bash
   npm install
   ```

2. **Configure Environment Variables**:
   Create a `.env` file in the root directory:
   ```env
   GEMINI_API_KEY="YOUR_GEMINI_API_KEY"
   ```

3. **Run Dev Environment**:
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) to view the terminal.

---

## 📡 Integrations Configuration

### 1. Bitget Spot API Link
1. Log in to your **Bitget Account**.
2. Navigate to **API Keys** under your Profile menu.
3. Click **Create New API Key**. Set permissions to **Read** and **Trade** (disable withdrawal access).
4. Save the **Access Key** and **Secret Key**, and paste them into the **Quantum Core Parameters** tab.

### 2. Telegram Notifications (Quantum Notify)
1. Open Telegram and search for `@BotFather`.
2. Send `/newbot` to create a bot, and copy the **Bot API Token**.
3. Create a chat group, add your bot, and retrieve your Chat ID using `@RawDataBot` or an online JSON lookup tool.
4. Input the Bot Token and Chat ID into the **Core Parameters** page.

---

## 🐳 VPS Deployment Guideline

### Systemd Service Service Setup (Ubuntu VPS)

To keep Quantum Aegis running continuously as a system background task:

1. Create a service file `/etc/systemd/system/quantum-aegis.service`:
   ```ini
   [Unit]
   Description=Quantum Aegis Trading Service
   After=network.target

   [Service]
   Type=simple
   User=root
   WorkingDirectory=/var/www/quantum-aegis
   ExecStart=/usr/bin/npm start
   Restart=always
   Environment=NODE_ENV=production
   Environment=PORT=3000

   [Install]
   WantedBy=multi-user.target
   ```

2. Start and enable the service:
   ```bash
   sudo systemctl daemon-reload
   sudo systemctl start quantum-aegis
   sudo systemctl enable quantum-aegis
   ```

### Nginx Reverse Proxy Setup
```nginx
server {
    listen 80;
    server_name quantum-aegis.yourdomain.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

---

## 🛡️ Risk Management Guidelines

- **Emergency circuit breaker**: Instantly stops the bot's trade scanner and closes open entries.
- **Position Limits**: Caps the total concurrent trades.
- **Daily Drawdown**: Shuts down trading logic if losses exceed the designated daily limit (default 5.0%).
