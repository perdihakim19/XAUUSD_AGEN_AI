# 🏆 XAUUSD Trading Bot - Groq AI + Telegram

Bot trading otomatis untuk XAUUSD (Gold/USD) yang generate signal **setiap 1 jam** dengan analisa AI menggunakan Groq, data real-time dari Twelve Data, dan **kirim signal langsung ke Telegram** 📱

## 📋 Fitur Utama

✅ **Hourly Signal Generation** - Signal baru setiap 1 jam  
✅ **Dynamic Risk Management** - TP & SL adaptive ke market volatility (15-150 pips)  
✅ **Telegram Integration** - Signal kirim otomatis ke Telegram setiap jam 📱  
✅ **AI-Powered Analysis** - Groq AI untuk trend & technical analysis  
✅ **Real-time Data** - Data dari Twelve Data API (forex/metals specialist)  
✅ **EMA Indicators** - EMA 5, 10, 20 untuk trend confirmation  
✅ **Support/Resistance** - Automatic S/R level detection
✅ **24/7 Deployment** - Berjalan non-stop di Railway cloud  

## 🚀 Quick Start

### 1️⃣ Prerequisites
- Node.js v18+ (download di https://nodejs.org)
- Twelve Data API Key (gratis dari https://twelvedata.com)
- Groq API Key (gratis dari https://console.groq.com)
- Telegram Bot Token & Chat ID (setup di Telegram)

### 2️⃣ Setup Telegram Bot (Optional tapi Recommended)

Bot bisa kirim signal ke Telegram otomatis setiap jam! Setup mudah:

**A. Buat Bot di Telegram**
1. Buka Telegram → cari **@BotFather**
2. Ketik `/newbot`
3. Ikuti instruksi, dapat **TOKEN**

**B. Dapatkan Chat ID**
1. Kirim `/start` ke bot lo sendiri
2. Buka di browser: `https://api.telegram.org/botTOKEN/getUpdates`
3. Cari `"id"` di dalam `"chat"` → itu **Chat ID** lo

**C. Siap!** Token & Chat ID bakal di-paste ke `.env`

---

### 3️⃣ Setup Lokal

```bash
# Clone atau buat folder baru
mkdir xauusd-bot
cd xauusd-bot

# Copy semua files (index.js, package.json, .env.example, .gitignore, README.md, DEPLOYMENT.md)

# Install dependencies
npm install

# Buat .env file
cp .env.example .env

# Edit .env dengan API key lo:
# TWELVE_DATA_API_KEY=your_key
# GROQ_API_KEY=your_key
# TELEGRAM_TOKEN=your_bot_token
# TELEGRAM_CHAT_ID=your_chat_id
```

### 4️⃣ Run Lokal (Test)

```bash
npm start
```

Output akan terlihat seperti:
```
🚀 XAUUSD Trading Bot Started
📍 Running analysis every hour (1h)
⚙️  Risk Settings: Dynamic SL/TP (adapts to market volatility)
📱 Telegram: ✅ ENABLED

📊 Fetching XAUUSD data (1h)...
✅ Data fetched successfully
Latest 5 candles:
  [0] 2024-01-15 14:00 | O: 2054.32 H: 2055.10 L: 2053.90 C: 2054.75
  ...

🤖 Analyzing with Groq AI...
✅ Groq analysis received

======================================================================
📈 TRADING SIGNAL - 15/01/2024 14:30:45
======================================================================
Symbol: XAUUSD
Signal: BUY
Entry: 2054.75
Stop Loss: 2054.45 (30 pips)
Take Profit: 2055.75 (100 pips)
Confidence: HIGH
Volatility: HIGH
Risk/Reward: 1:3.3
Reason: EMA 5 > 10 > 20, strong bullish momentum, support holding

📊 Volatility Metrics:
   ATR: 1.245
   Suggested SL Range: 35±5 pips
   Suggested TP Range: 110±10 pips
======================================================================

✅ Signal sent to Telegram successfully
```

## 🎯 Dynamic TP/SL (Smart Risk Management)

Bot tidak menggunakan fixed TP/SL. Sebaliknya, TP dan SL **dihitung secara dinamis** berdasarkan:

### Faktor yang mempengaruhi:

1. **Volatility Level (ATR)**
   - **LOW Volatility** → Tight SL/TP (~20 SL, 40 TP)
   - **MEDIUM Volatility** → Balanced (~25-30 SL, 60-80 TP)
   - **HIGH Volatility** → Wider SL/TP (~30-40 SL, 100-150 TP)

2. **Support & Resistance Distance**
   - Jangan set TP di luar resistance
   - Jangan set SL di dalam support
   - Auto-adjust jika terlalu dekat

3. **Market Conditions**
   - Strong trend = Potensi TP lebih besar
   - Weak signal = Keep SL/TP ketat
   - Sideways = Minimal trade atau WAIT

### Contoh Signal Output:

```
Signal: BUY
Entry: 2054.75
Stop Loss: 2054.45 (30 pips)
Take Profit: 2055.75 (100 pips)
Volatility: HIGH
Risk/Reward: 1:3.3
```

Dibanding signal lain:

```
Signal: SELL
Entry: 2053.20
Stop Loss: 2053.40 (20 pips)
Take Profit: 2052.80 (40 pips)
Volatility: LOW
Risk/Reward: 1:2
```

**Setiap signal beda TP/SL-nya tergantung kondisi market!** ✨

## 📊 Signal Format

Bot mengirim signal dengan format ini:

```json
{
  "signal": "BUY",
  "entry": 2054.75,
  "sl": 2054.45,
  "slPips": 30,
  "tp": 2055.75,
  "tpPips": 100,
  "confidence": "HIGH",
  "volatility": "HIGH",
  "reason": "EMA alignment bullish, strong momentum, support holding",
  "riskReward": "1:3.3",
  "volatilityMetrics": {
    "atr": 1.245,
    "volatilityLevel": "HIGH",
    "suggestedSL": 35,
    "suggestedTP": 110,
    "riskRewardRatio": "1:3.1"
  }
}
```

**Signal Components:**
- **signal** - BUY/SELL/WAIT
- **entry** - Entry price (current price saat signal)
- **sl/slPips** - Stop loss dengan pips count
- **tp/tpPips** - Take profit dengan pips count (bisa 40-150 pips tergantung kondisi!)
- **confidence** - HIGH/MEDIUM/LOW
- **volatility** - LOW/MEDIUM/HIGH (mempengaruhi TP potential)
- **riskReward** - Perbandingan risk:reward (minimum 1:2)
- **volatilityMetrics** - Detail analisa ATR & market conditions

**Signal Types:**
- **BUY** - Trend up, bullish momentum
- **SELL** - Trend down, bearish momentum
- **WAIT** - Uncertain conditions, not enough confluence

## 🚀 Deploy ke Railway

**Lihat detailed guide di `DEPLOYMENT.md` file!**

Quick summary:

### Step 1: Push ke GitHub
```bash
git init
git add .
git commit -m "Initial XAUUSD bot with Telegram integration"
git remote add origin https://github.com/username/xauusd-trading-bot.git
git push -u origin main
```

### Step 2: Connect Railway
1. Buka https://railway.app
2. Sign in dengan GitHub
3. New Project → Deploy from GitHub
4. Select repository: `xauusd-trading-bot`
5. Railway akan auto-detect Node.js

### Step 3: Set Environment Variables (PENTING!)
Di Railway dashboard, add semua ini di Variables:
```
TWELVE_DATA_API_KEY=dc618e7dd1d24ad4b733924bd229164b
GROQ_API_KEY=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
TELEGRAM_TOKEN=8739523758:AAHMGxrv0_HIkZWH6EezcJ864u-urA10nyo
TELEGRAM_CHAT_ID=5280470660
TELEGRAM_ENABLED=true
SYMBOL=XAUUSD
TIMEFRAME=1h
NODE_ENV=production
```

### Step 4: Deploy & Monitor
- Railway auto-deploy setiap push ke GitHub
- Bot akan running 24/7
- Check logs & metrics di Railway dashboard
- Signal dikirim ke Telegram setiap jam! 📱

**See `DEPLOYMENT.md` for detailed troubleshooting & advanced setup!**

## 📈 Technical Analysis Details

### Indicators Used:
1. **EMA (Exponential Moving Average)**
   - EMA 5: Fast trend
   - EMA 10: Medium trend
   - EMA 20: Slow trend
   - Bullish: 5 > 10 > 20
   - Bearish: 5 < 10 < 20

2. **Support & Resistance**
   - Auto-detect dari 10 candles terakhir
   - Gunakan untuk entry confirmation

3. **Price Action**
   - Change dari previous close
   - Momentum direction
   - Overbought/oversold conditions

## 🔧 Troubleshooting

### "No data returned from API"
- Cek Twelve Data API key valid
- Check internet connection
- Validate symbol spelling: XAUUSD (caps)

### "Could not parse JSON from Groq"
- Groq API key mungkin invalid
- Rate limit terlampaui (refresh after some time)
- Check Groq console untuk details

### "Symbol not found"
- Pastikan SYMBOL di .env = XAUUSD
- Twelve Data support XAUUSD (check di dashboard)

## 📞 Support & Resources

- **Twelve Data Docs**: https://twelvedata.com/docs
- **Groq Console**: https://console.groq.com
- **Railway Docs**: https://docs.railway.app
- **Node.js**: https://nodejs.org/docs

## 💡 Future Improvements

- [x] ✅ Add Telegram notification setiap signal
- [ ] Add WebSocket untuk real-time data (vs polling)
- [ ] Add multiple timeframes analysis (15m, 4h, daily)
- [ ] Add trade history & win-rate tracking
- [ ] Add risk calculator (position size based on account)
- [ ] Add multiple symbols support (BTCUSD, EURUSD, etc)
- [ ] Add MongoDB untuk log signal history
- [ ] Add Dashboard UI untuk monitor real-time

## ⚠️ Risk Disclaimer

**This bot is for educational purposes.** Trading forex/metals carries risk:
- Always use proper risk management
- Start with paper trading first
- Never risk more than you can afford to lose
- Use bot signals as confirmation, not sole trading decision
- Monitor bot regularly

## 📝 License

MIT - Free to use & modify

---

**Built with ❤️ by Perdiansyah**  
**Powered by Groq AI + Twelve Data**
