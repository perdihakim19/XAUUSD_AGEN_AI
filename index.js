import axios from 'axios';
import { Groq } from 'groq-sdk';
import dotenv from 'dotenv';

dotenv.config();

const TWELVE_DATA_API_KEY = process.env.TWELVE_DATA_API_KEY;
const GROQ_API_KEY = process.env.GROQ_API_KEY;
const TELEGRAM_TOKEN = process.env.TELEGRAM_TOKEN;
const TELEGRAM_CHAT_ID = process.env.TELEGRAM_CHAT_ID;
const TELEGRAM_ENABLED = process.env.TELEGRAM_ENABLED === 'true';
const SYMBOL = process.env.SYMBOL || 'XAUUSD';
const TIMEFRAME = process.env.TIMEFRAME || '1h';

const groq = new Groq({ apiKey: GROQ_API_KEY });

// ============================================
// 1. FETCH DATA DARI TWELVE DATA
// ============================================
async function fetchXAUUSDData() {
  try {
    console.log(`\n📊 Fetching ${SYMBOL} data (${TIMEFRAME})...`);
    
    const response = await axios.get('https://api.twelvedata.com/time_series', {
      params: {
        symbol: SYMBOL,
        interval: TIMEFRAME,
        apikey: TWELVE_DATA_API_KEY,
        outputsize: 24, // Ambil 24 candles terakhir untuk analisa trend
      },
    });

    if (response.data.status !== 'ok') {
      throw new Error(`API Error: ${response.data.message}`);
    }

    const data = response.data.values;
    
    if (!data || data.length === 0) {
      throw new Error('No data returned from API');
    }

    // Format data untuk legibility
    const formattedData = data.slice(0, 5).map(candle => ({
      datetime: candle.datetime,
      open: parseFloat(candle.open),
      high: parseFloat(candle.high),
      low: parseFloat(candle.low),
      close: parseFloat(candle.close),
      volume: candle.volume,
    }));

    console.log('✅ Data fetched successfully');
    console.log('Latest 5 candles:');
    formattedData.forEach((c, idx) => {
      console.log(`  [${idx}] ${c.datetime} | O: ${c.open} H: ${c.high} L: ${c.low} C: ${c.close}`);
    });

    return data;
  } catch (error) {
    console.error('❌ Error fetching data:', error.message);
    throw error;
  }
}

// ============================================
// 2. PREPARE DATA UNTUK GROQ ANALYSIS
// ============================================
function prepareDataForAnalysis(rawData) {
  const candles = rawData.slice(0, 20).map(c => ({
    datetime: c.datetime,
    open: parseFloat(c.open),
    high: parseFloat(c.high),
    low: parseFloat(c.low),
    close: parseFloat(c.close),
    volume: c.volume,
  }));

  // Hitung EMA 5, 10, 20
  const ema5 = calculateEMA(candles, 5);
  const ema10 = calculateEMA(candles, 10);
  const ema20 = calculateEMA(candles, 20);

  // Current price
  const currentPrice = candles[0].close;
  const previousClose = candles[1]?.close || currentPrice;
  const priceChange = currentPrice - previousClose;

  // Support & Resistance
  const highs = candles.map(c => c.high);
  const lows = candles.map(c => c.low);
  const resistance = Math.max(...highs.slice(0, 10));
  const support = Math.min(...lows.slice(0, 10));

  return {
    candles,
    currentPrice,
    previousClose,
    priceChange,
    ema5,
    ema10,
    ema20,
    resistance,
    support,
  };
}

// ============================================
// 3. CALCULATE EMA (Exponential Moving Average)
// ============================================
function calculateEMA(candles, period) {
  if (candles.length < period) return candles[0].close;

  const k = 2 / (period + 1);
  let ema = candles[period - 1].close;

  for (let i = period; i < candles.length; i++) {
    ema = candles[i].close * k + ema * (1 - k);
  }

  return ema;
}

// ============================================
// 3.5 CALCULATE DYNAMIC SL/TP BASED ON VOLATILITY
// ============================================
function calculateDynamicLevels(analysisData) {
  const candles = analysisData.candles;
  const currentPrice = analysisData.currentPrice;

  // Calculate Average True Range (ATR) untuk volatility
  let sumTR = 0;
  for (let i = 0; i < Math.min(14, candles.length - 1); i++) {
    const high = candles[i].high;
    const low = candles[i].low;
    const prevClose = candles[i + 1].close;

    const tr = Math.max(
      high - low,
      Math.abs(high - prevClose),
      Math.abs(low - prevClose)
    );
    sumTR += tr;
  }

  const atr = sumTR / Math.min(14, candles.length - 1);

  // Hitung distance ke S/R
  const distanceToResistance = analysisData.resistance - currentPrice;
  const distanceToSupport = currentPrice - analysisData.support;

  // Dynamic SL/TP based on volatility dan S/R distance
  let dynamicSL, dynamicTP;

  if (atr < 0.5) {
    // Low volatility = tight SL/TP
    dynamicSL = Math.round(atr * 20); // ~20 pips
    dynamicTP = Math.round(atr * 40); // ~40 pips
  } else if (atr < 1.0) {
    // Medium volatility
    dynamicSL = Math.round(atr * 25); // ~25-30 pips
    dynamicTP = Math.round(atr * 60); // ~60-80 pips
  } else {
    // High volatility = wider SL/TP (better potential)
    dynamicSL = Math.round(atr * 30); // ~30-40 pips
    dynamicTP = Math.round(atr * 100); // ~100-150 pips
  }

  // Adjust berdasarkan distance ke support/resistance
  if (distanceToResistance < dynamicTP * 0.01) {
    // Terlalu dekat ke resistance
    dynamicTP = Math.round(distanceToResistance / 0.01) - 5;
  }
  if (distanceToSupport < dynamicTP * 0.01) {
    // Terlalu dekat ke support
    dynamicTP = Math.round(distanceToSupport / 0.01) - 5;
  }

  // Minimum values
  dynamicSL = Math.max(dynamicSL, 15); // Min 15 pips SL
  dynamicTP = Math.max(dynamicTP, 30); // Min 30 pips TP

  return {
    atr,
    volatilityLevel: atr < 0.5 ? 'LOW' : atr < 1.0 ? 'MEDIUM' : 'HIGH',
    suggestedSL: dynamicSL,
    suggestedTP: dynamicTP,
    riskRewardRatio: `1:${(dynamicTP / dynamicSL).toFixed(1)}`,
  };
}

// ============================================
// 3.6 SEND SIGNAL TO TELEGRAM
// ============================================
async function sendTelegramSignal(signal) {
  if (!TELEGRAM_ENABLED || !TELEGRAM_TOKEN || !TELEGRAM_CHAT_ID) {
    console.log('⚠️  Telegram not configured');
    return;
  }

  try {
    // Format message untuk Telegram
    const emoji = signal.signal === 'BUY' ? '📈' : signal.signal === 'SELL' ? '📉' : '⏸️';
    const confidenceEmoji = signal.confidence === 'HIGH' ? '🔥' : signal.confidence === 'MEDIUM' ? '⚡' : '⚠️';
    const volatilityEmoji = signal.volatility === 'HIGH' ? '🌪️' : signal.volatility === 'MEDIUM' ? '💨' : '😌';

    const message = `
${emoji} <b>XAUUSD TRADING SIGNAL</b> ${emoji}

<b>Signal:</b> ${signal.signal}
<b>Entry:</b> ${signal.entry}
<b>Stop Loss:</b> ${signal.sl} (${signal.slPips} pips)
<b>Take Profit:</b> ${signal.tp} (${signal.tpPips} pips)

${confidenceEmoji} <b>Confidence:</b> ${signal.confidence}
${volatilityEmoji} <b>Volatility:</b> ${signal.volatility}
📊 <b>Risk/Reward:</b> ${signal.riskReward}

<b>Analysis:</b>
${signal.reason}

<b>ATR:</b> ${signal.volatilityMetrics.atr.toFixed(3)}
<b>Time:</b> ${new Date().toLocaleString('id-ID')}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━
⚠️ <i>Risk Disclosure: Always use proper risk management.</i>
⚠️ <i>This is an AI-generated signal, not financial advice.</i>
`;

    const response = await axios.post(
      `https://api.telegram.org/bot${TELEGRAM_TOKEN}/sendMessage`,
      {
        chat_id: TELEGRAM_CHAT_ID,
        text: message,
        parse_mode: 'HTML',
      }
    );

    if (response.data.ok) {
      console.log('✅ Signal sent to Telegram successfully');
    } else {
      console.error('❌ Telegram API error:', response.data.description);
    }
  } catch (error) {
    console.error('❌ Error sending to Telegram:', error.message);
  }
}

// ============================================
// 4. GENERATE SIGNAL DENGAN GROQ AI
// ============================================
async function generateSignal(analysisData) {
  try {
    console.log('\n🤖 Analyzing with Groq AI...');

    // Calculate dynamic levels berdasarkan volatility
    const dynamicLevels = calculateDynamicLevels(analysisData);

    const prompt = `
You are a professional forex trading analyst specializing in XAUUSD (Gold/USD).

CURRENT MARKET DATA:
- Current Price: ${analysisData.currentPrice.toFixed(2)}
- Previous Close: ${analysisData.previousClose.toFixed(2)}
- Price Change: ${analysisData.priceChange.toFixed(4)} pips

TECHNICAL INDICATORS:
- EMA 5: ${analysisData.ema5.toFixed(2)}
- EMA 10: ${analysisData.ema10.toFixed(2)}
- EMA 20: ${analysisData.ema20.toFixed(2)}
- Resistance: ${analysisData.resistance.toFixed(2)}
- Support: ${analysisData.support.toFixed(2)}

VOLATILITY ANALYSIS:
- ATR (Average True Range): ${dynamicLevels.atr.toFixed(3)}
- Volatility Level: ${dynamicLevels.volatilityLevel}
- Suggested SL Range: ${dynamicLevels.suggestedSL}±5 pips
- Suggested TP Range: ${dynamicLevels.suggestedTP}±10 pips

ANALYSIS GUIDELINES:
1. Analyze trend direction (uptrend/downtrend/sideways)
2. Check EMA alignment (5 > 10 > 20 = uptrend)
3. Consider price proximity to support/resistance
4. Evaluate volatility - higher volatility = higher TP potential
5. Determine if price is overbought/oversold
6. Suggest ONLY ONE signal (BUY or SELL, or WAIT)

IMPORTANT - DYNAMIC SL/TP:
- Do NOT use fixed 25/50 pips
- Analyze market conditions and set SL/TP accordingly
- If volatility is HIGH and conditions are strong: TP can be 80-150 pips
- If volatility is LOW: Keep TP 40-60 pips
- Adjust SL based on nearest support/resistance
- Risk:Reward should be minimum 1:2

OUTPUT FORMAT (JSON ONLY, NO MARKDOWN):
{
  "signal": "BUY" or "SELL" or "WAIT",
  "entry": ${analysisData.currentPrice.toFixed(2)},
  "sl": [CALCULATE: entry +/- SL_pips based on signal direction],
  "tp": [CALCULATE: entry +/- TP_pips based on signal direction],
  "slPips": [number - how many pips for SL],
  "tpPips": [number - how many pips for TP],
  "confidence": "HIGH" or "MEDIUM" or "LOW",
  "volatility": "${dynamicLevels.volatilityLevel}",
  "reason": "Brief explanation of the signal",
  "riskReward": "1:X ratio"
}

Remember:
- XAUUSD pip = 0.01 (example: 2500 to 2500.25 = 25 pips)
- For BUY signal: SL = entry - SL_pips*0.01, TP = entry + TP_pips*0.01
- For SELL signal: SL = entry + SL_pips*0.01, TP = entry - TP_pips*0.01
- Only generate signals for clear trending conditions
- If uncertain, suggest WAIT
`;

    const message = await groq.messages.create({
      model: 'mixtral-8x7b-32768',
      max_tokens: 600,
      messages: [
        {
          role: 'user',
          content: prompt,
        },
      ],
    });

    const responseText = message.content[0].type === 'text' ? message.content[0].text : '';
    console.log('✅ Groq analysis received');

    // Parse JSON dari response
    const jsonMatch = responseText.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error('Could not parse JSON from Groq response');
    }

    const signalData = JSON.parse(jsonMatch[0]);
    
    // Tambahkan volatility data
    signalData.volatilityMetrics = dynamicLevels;
    
    return signalData;
  } catch (error) {
    console.error('❌ Error generating signal:', error.message);
    throw error;
  }
}

// ============================================
// 5. FORMAT & DISPLAY SIGNAL
// ============================================
function displaySignal(signal) {
  console.log('\n' + '='.repeat(70));
  console.log('📈 TRADING SIGNAL - ' + new Date().toLocaleString('id-ID'));
  console.log('='.repeat(70));
  console.log(`Symbol: ${SYMBOL}`);
  console.log(`Signal: ${signal.signal.toUpperCase()}`);
  console.log(`Entry: ${signal.entry}`);
  console.log(`Stop Loss: ${signal.sl} (${signal.slPips} pips)`);
  console.log(`Take Profit: ${signal.tp} (${signal.tpPips} pips)`);
  console.log(`Confidence: ${signal.confidence}`);
  console.log(`Volatility: ${signal.volatility}`);
  console.log(`Risk/Reward: ${signal.riskReward}`);
  console.log(`Reason: ${signal.reason}`);
  
  // Tampilkan volatility metrics
  if (signal.volatilityMetrics) {
    console.log('\n📊 Volatility Metrics:');
    console.log(`   ATR: ${signal.volatilityMetrics.atr.toFixed(3)}`);
    console.log(`   Suggested SL Range: ${signal.volatilityMetrics.suggestedSL}±5 pips`);
    console.log(`   Suggested TP Range: ${signal.volatilityMetrics.suggestedTP}±10 pips`);
  }
  console.log('='.repeat(70) + '\n');

  // Send to Telegram
  sendTelegramSignal(signal);

  return signal;
}

// ============================================
// 6. MAIN FUNCTION - RUN ANALYSIS
// ============================================
async function runAnalysis() {
  try {
    // Fetch data
    const rawData = await fetchXAUUSDData();

    // Prepare & analyze
    const analysisData = prepareDataForAnalysis(rawData);

    // Generate signal with Groq
    const signal = await generateSignal(analysisData);

    // Display signal
    displaySignal(signal);

    return signal;
  } catch (error) {
    console.error('❌ Analysis failed:', error.message);
    process.exit(1);
  }
}

// ============================================
// 7. SCHEDULE - RUN EVERY HOUR
// ============================================
function scheduleHourlyAnalysis() {
  console.log('🚀 XAUUSD Trading Bot Started');
  console.log(`📍 Running analysis every hour (${TIMEFRAME})`);
  console.log(`⚙️  Risk Settings: Dynamic SL/TP (adapts to market volatility)`);
  console.log(`📱 Telegram: ${TELEGRAM_ENABLED ? '✅ ENABLED' : '❌ DISABLED'}\n`);

  // Run immediately on start
  runAnalysis();

  // Then run every hour
  setInterval(() => {
    console.log('\n🔄 Running hourly analysis...');
    runAnalysis().catch(console.error);
  }, 60 * 60 * 1000); // 1 hour = 3600000 ms
}

// ============================================
// START BOT
// ============================================
scheduleHourlyAnalysis();
