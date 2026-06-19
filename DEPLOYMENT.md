# 🚀 DEPLOYMENT GUIDE - XAUUSD Trading Bot ke Railway

Deploy bot trading XAUUSD ke Railway supaya berjalan 24/7. Mudah & gratis!

---

## **📋 Requirements**

✅ Semua 5 files sudah siap (di folder lokal)  
✅ GitHub account (buat repo baru)  
✅ Railway account (sign in dengan GitHub - gratis!)  
✅ Telegram Bot Token & Chat ID sudah di `.env`  

---

## **STEP 1️⃣: Buat Repo GitHub**

### A. Buat GitHub Repository
1. Buka https://github.com/new
2. Repository name: `xauusd-trading-bot`
3. Description: `AI-Powered XAUUSD Trading Bot with Telegram Integration`
4. **Public** atau **Private** (terserah)
5. Click **Create repository**

---

### B. Setup Git di Lokal

Buka terminal/command prompt di folder project lo:

```bash
# Jika belum initialize git
git init

# Add semua files
git add .

# First commit
git commit -m "Initial XAUUSD bot with Telegram integration"

# Add GitHub origin (ganti USERNAME & REPO_NAME)
git remote add origin https://github.com/USERNAME/xauusd-trading-bot.git

# Push ke GitHub
git branch -M main
git push -u origin main
```

**Contoh lengkap:**
```bash
git init
git add .
git commit -m "Initial XAUUSD bot with Telegram integration"
git remote add origin https://github.com/perdiansyah/xauusd-trading-bot.git
git branch -M main
git push -u origin main
```

---

## **STEP 2️⃣: Deploy ke Railway**

### A. Login Railway dengan GitHub

1. Buka https://railway.app
2. Click **Login**
3. Pilih **GitHub** (auto-login dengan GitHub account lo)
4. Authorize Railway

---

### B. Create New Project

1. Di Railway dashboard, click **New Project**
2. Pilih **Deploy from GitHub**
3. Select repo: `xauusd-trading-bot`
4. Railway akan auto-detect Node.js environment

---

### C. Set Environment Variables

**CRITICAL STEP** - Railway perlu semua API keys!

1. Setelah project created, buka **Variables** tab
2. Click **Add Variable** dan add ini:

```
TWELVE_DATA_API_KEY=dc618e7dd1d24ad4b733924bd229164b
GROQ_API_KEY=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
TELEGRAM_TOKEN=8739523758:AAHMGxrv0_HIkZWH6EezcJ864u-urA10nyo
TELEGRAM_CHAT_ID=5280470660
TELEGRAM_ENABLED=true
SYMBOL=XAUUSD
TIMEFRAME=1h
NODE_ENV=production
PORT=3000
```

✅ Pastikan semua 8 variables sudah ada!

---

### D. Deploy

1. Railway akan auto-deploy setelah push ke GitHub
2. Tunggu sampai status **Success** ✅
3. Check **Deployment logs** untuk confirm bot running

---

## **STEP 3️⃣: Verify Bot Running**

### Check Logs di Railway

1. Buka project di Railway
2. Click **Deployments** → pilih latest deployment
3. Click **View Logs**

Cek apakah ada output seperti ini:

```
🚀 XAUUSD Trading Bot Started
📍 Running analysis every hour (1h)
⚙️  Risk Settings: Dynamic SL/TP (adapts to market volatility)
📱 Telegram: ✅ ENABLED

📊 Fetching XAUUSD data (1h)...
✅ Data fetched successfully
🤖 Analyzing with Groq AI...
✅ Groq analysis received
✅ Signal sent to Telegram successfully
```

**Kalau ada ERROR?** Check di logs, biasanya:
- ❌ API key salah → Update di Variables
- ❌ Network issue → Retry deploy
- ❌ Telegram token invalid → Double-check token

---

## **STEP 4️⃣: Monitor Bot**

### A. Check Telegram Signal
- Tunggu 1 jam pertama
- Signal pertama akan otomatis dikirim ke Telegram
- Format message sudah include Entry, SL, TP, Confidence, dll

### B. Monitor Railway Logs
- Setiap jam, bot akan run analysis
- Check logs setiap hari untuk ensure bot masih running

### C. Update Code?
Jika perlu edit `.env` atau code:
```bash
# Local changes
git add .
git commit -m "Update config atau fix bug"
git push origin main

# Railway auto-deploy dalam 1-2 menit
# Cek logs untuk confirm
```

---

## **⚠️ Common Issues & Fixes**

### Issue 1: "Telegram API error: Unauthorized"
**Fix:** Check TELEGRAM_TOKEN & TELEGRAM_CHAT_ID di Railway Variables

### Issue 2: "No data returned from API"
**Fix:** Check TWELVE_DATA_API_KEY valid & network accessible from Railway

### Issue 3: "Could not parse JSON from Groq"
**Fix:** Check GROQ_API_KEY valid, atau tunggu rate limit reset (5 menit)

### Issue 4: Logs kosong / bot not running
**Fix:** 
- Check build log apakah ada error saat `npm install`
- Pastikan `npm start` defined di package.json
- Restart deployment di Railway

---

## **📊 Bot Status Check**

### Cek apakah bot sudah jalan 24/7:
1. Buka Railway project
2. Check **Metrics** tab
- ✅ CPU usage > 0
- ✅ Memory usage stable
- ✅ No recent errors

### Cek Telegram
- ✅ Signal diterima setiap jam
- ✅ Time match dengan `TIMEFRAME=1h`
- ✅ Format message cantik dengan emoji

---

## **🔧 Advanced Settings (Optional)**

### Change Timeframe
Edit di Railway Variables:
```
TIMEFRAME=4h    # 4 hour analysis
TIMEFRAME=15m   # 15 minute analysis
```

### Change Symbol (jika Twelve Data support)
```
SYMBOL=EURUSD   # Forex lain
SYMBOL=BTCUSD   # Bitcoin (jika support)
```

### Disable Telegram (untuk testing)
```
TELEGRAM_ENABLED=false
```

---

## **📝 Checklist Sebelum Deploy**

- [ ] Semua 5 files siap (index.js, package.json, .env.example, .gitignore, README.md, DEPLOYMENT.md)
- [ ] `.env.example` sudah isi dengan API keys
- [ ] GitHub repo created & pushed
- [ ] Railway project created
- [ ] Semua 8 variables di Railway sudah di-set
- [ ] Deployment status: ✅ Success
- [ ] Logs show "Bot Started"
- [ ] Telegram message diterima

---

## **🎉 Bot Ready!**

Setelah semua steps selesai, bot akan:
- ✅ Fetch XAUUSD data setiap jam
- ✅ Analyze dengan Groq AI
- ✅ Generate signal dinamis (TP/SL adaptive)
- ✅ Kirim ke Telegram otomatis
- ✅ Running 24/7 tanpa perlu input manual

**Profit! 🚀📱**

---

## **📞 Support**

Kalau ada issues:
1. Check Railway logs first
2. Verify environment variables
3. Test Telegram token di browser:
```
https://api.telegram.org/botTOKEN/getMe
```

Harus return `"ok": true`

---

**Happy Trading! 🏆**
