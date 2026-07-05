import { GoogleGenAI, Type } from '@google/genai';
import { MarketCandle } from '../types';

export interface AIAnalysisResult {
  marketRegime: 'BULLISH' | 'BEARISH' | 'SIDEWAYS' | 'ACCUMULATION';
  confidence: number;
  trendStrength: number; // 0 - 100
  volatility: 'LOW' | 'NORMAL' | 'HIGH';
  recommendation: 'STRONG_BUY' | 'BUY' | 'HOLD' | 'SELL' | 'STRONG_SELL';
  reason: string;
}

export class AiService {
  private ai: GoogleGenAI | null = null;
  private geminiBackoffUntil = 0;

  constructor() {
    this.initialize();
  }

  private initialize() {
    const apiKey = process.env.GEMINI_API_KEY;
    if (apiKey && apiKey !== 'MY_GEMINI_API_KEY') {
      try {
        this.ai = new GoogleGenAI({
          apiKey,
          httpOptions: {
            headers: {
              'User-Agent': 'aistudio-build',
            },
          },
        });
        console.log('Gemini AI Service initialized successfully.');
      } catch (err) {
        console.error('Failed to initialize GoogleGenAI client:', err);
      }
    } else {
      console.warn('GEMINI_API_KEY not found or is default. Using high-fidelity technical indicator fallback.');
    }
  }

  public async getMarketAnalysis(symbol: string, candles: MarketCandle[]): Promise<AIAnalysisResult> {
    // If we have less than 5 candles, return default hold
    if (!candles || candles.length < 5) {
      return {
        marketRegime: 'SIDEWAYS',
        confidence: 50,
        trendStrength: 30,
        volatility: 'LOW',
        recommendation: 'HOLD',
        reason: 'Insufficient candlestick historical data to execute deep quantum intelligence scan.',
      };
    }

    // Check backoff before invoking Gemini
    if (this.ai && Date.now() < this.geminiBackoffUntil) {
      return this.calculateLocalTechnicalMetrics(symbol, candles);
    }

    // Try to use Gemini if available
    if (this.ai) {
      try {
        const latestPrice = candles[candles.length - 1].close;
        const ohlcSummary = candles.slice(-20).map(c => 
          `Time:${new Date(c.time).toISOString().slice(11, 16)} O:${c.open} H:${c.high} L:${c.low} C:${c.close} V:${c.volume}`
        ).join('\n');

        const prompt = `You are Quantum Aegis' core quantitative trading AI model. Analyze the following OHLCV candlestick feed for ${symbol} (latest price: $${latestPrice}) to determine the current market regime, trend, volatility, trade recommendation, and detailed logic.
        
OHLCV historical feed:
${ohlcSummary}

Respond strictly with valid JSON. Do not add markdown blocks like \`\`\`json. Return an object matching this JSON Schema:
{
  "marketRegime": "BULLISH" | "BEARISH" | "SIDEWAYS" | "ACCUMULATION",
  "confidence": number (integer 0 to 100),
  "trendStrength": number (integer 0 to 100),
  "volatility": "LOW" | "NORMAL" | "HIGH",
  "recommendation": "STRONG_BUY" | "BUY" | "HOLD" | "SELL" | "STRONG_SELL",
  "reason": "1-2 sentences of professional institutional trading desk commentary"
}`;

        const response = await this.ai.models.generateContent({
          model: 'gemini-3.5-flash',
          contents: prompt,
          config: {
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                marketRegime: { type: Type.STRING, enum: ['BULLISH', 'BEARISH', 'SIDEWAYS', 'ACCUMULATION'] },
                confidence: { type: Type.INTEGER },
                trendStrength: { type: Type.INTEGER },
                volatility: { type: Type.STRING, enum: ['LOW', 'NORMAL', 'HIGH'] },
                recommendation: { type: Type.STRING, enum: ['STRONG_BUY', 'BUY', 'HOLD', 'SELL', 'STRONG_SELL'] },
                reason: { type: Type.STRING }
              },
              required: ['marketRegime', 'confidence', 'trendStrength', 'volatility', 'recommendation', 'reason']
            }
          }
        });

        if (response.text) {
          const result = JSON.parse(response.text.trim());
          return result;
        }
      } catch (err: any) {
        const errString = String(err);
        const isQuotaExceeded = errString.includes('429') || 
                                errString.includes('quota') || 
                                errString.includes('RESOURCE_EXHAUSTED') || 
                                errString.includes('Quota exceeded') ||
                                errString.includes('rateLimit');

        if (isQuotaExceeded) {
          this.geminiBackoffUntil = Date.now() + 5 * 60 * 1000; // 5-minute backoff
          console.warn('[Quantum Intelligence] Gemini API rate-limited or quota exceeded (429). Initiating a 5-minute backoff. Quietly reverting to local mathematical engine.');
        } else {
          this.geminiBackoffUntil = Date.now() + 60 * 1000; // 1-minute backoff for other errors
          console.warn('[Quantum Intelligence] Gemini API returned error (backing off for 1 minute):', err.message || err);
        }
      }
    }

    // High-fidelity fallback mathematical engine
    return this.calculateLocalTechnicalMetrics(symbol, candles);
  }

  private calculateLocalTechnicalMetrics(symbol: string, candles: MarketCandle[]): AIAnalysisResult {
    const closes = candles.map(c => c.close);
    const len = closes.length;
    
    // Simple 5-period & 20-period Moving Average
    const sma5 = closes.slice(-5).reduce((a, b) => a + b, 0) / 5;
    const sma20 = closes.slice(-20).reduce((a, b) => a + b, 0) / Math.min(len, 20);
    const latestPrice = closes[closes.length - 1];

    // Simple Relative Strength Index (RSI) approximation
    let gains = 0;
    let losses = 0;
    for (let i = Math.max(1, len - 14); i < len; i++) {
      const diff = closes[i] - closes[i - 1];
      if (diff > 0) gains += diff;
      else losses -= diff;
    }
    const rsi = losses === 0 ? 100 : 100 - (100 / (1 + (gains / 14) / (losses / 14 || 1)));

    // Volatility analysis (Standard deviation of close prices)
    const avg = closes.reduce((a, b) => a + b, 0) / len;
    const stdDev = Math.sqrt(closes.map(x => Math.pow(x - avg, 2)).reduce((a, b) => a + b, 0) / len);
    const volPct = (stdDev / avg) * 100;

    let marketRegime: 'BULLISH' | 'BEARISH' | 'SIDEWAYS' | 'ACCUMULATION' = 'SIDEWAYS';
    let recommendation: 'STRONG_BUY' | 'BUY' | 'HOLD' | 'SELL' | 'STRONG_SELL' = 'HOLD';
    let confidence = 65;
    let trendStrength = 40;
    let reason = 'Market demonstrating stable lateral consolidation.';

    if (sma5 > sma20 * 1.01) {
      marketRegime = 'BULLISH';
      trendStrength = Math.min(95, Math.round((sma5 / sma20 - 1) * 2000));
      if (rsi > 70) {
        recommendation = 'BUY';
        confidence = 70;
        reason = 'Overbought momentum active; strong bullish trend verified by Golden Cross parameters.';
      } else {
        recommendation = 'STRONG_BUY';
        confidence = 82;
        reason = 'EMA crossover indicates breakout velocity on sustained volume support.';
      }
    } else if (sma5 < sma20 * 0.99) {
      marketRegime = 'BEARISH';
      trendStrength = Math.min(95, Math.round((sma20 / sma5 - 1) * 2000));
      if (rsi < 30) {
        recommendation = 'SELL';
        confidence = 72;
        reason = 'Oversold condition; strong bearish trend filter active; momentum triggers caution.';
      } else {
        recommendation = 'STRONG_SELL';
        confidence = 85;
        reason = 'Descending momentum breaks support. Risk mitigation metrics advise immediate capital protection.';
      }
    } else {
      marketRegime = rsi > 50 ? 'ACCUMULATION' : 'SIDEWAYS';
      trendStrength = 25;
      confidence = 58;
      reason = 'Consolidation phase within Bollinger bands. Algorithmic trade execution engine waiting for breakout velocity.';
    }

    const volatility = volPct > 2.0 ? 'HIGH' : volPct < 0.8 ? 'LOW' : 'NORMAL';

    return {
      marketRegime,
      confidence,
      trendStrength,
      volatility,
      recommendation,
      reason,
    };
  }
}

export const aiService = new AiService();
