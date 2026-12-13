import path from 'path';
import dotenv from 'dotenv';
dotenv.config({path:path.resolve(__dirname,'../../../.env')});
dotenv.config();
export const config={
  port: Number(process.env.PORT || 4000),
  host: '0.0.0.0',
  databaseUrl: process.env.DATABASE_URL || '',
  directDatabaseUrl: process.env.DIRECT_DATABASE_URL || '',
  clientOrigins: (process.env.CLIENT_ORIGIN || (process.env.NODE_ENV === 'production' ? '' : 'http://localhost:5173,http://127.0.0.1:5173')).split(',').map(s=>s.trim()).filter(Boolean),
  geminiKey: process.env.GEMINI_API_KEY || '',
  geminiModel: process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite',
  isProduction: process.env.NODE_ENV === 'production',
  demoMode: process.env.DEMO_MODE === 'true'
};
if(config.isProduction && !config.databaseUrl) throw new Error('Set DATABASE_URL in production.');
if(config.isProduction && config.clientOrigins.length===0) throw new Error('Set CLIENT_ORIGIN in production.');
if(config.isProduction && !config.demoMode) throw new Error('Set DEMO_MODE=true for the public synthetic demo.');
if(config.isProduction && !config.geminiKey) throw new Error('Set GEMINI_API_KEY in production to enable AI-backed answers.');
// Explicit allowlist: never accidentally select a premium-only Gemini model.
const freeCandidates=['gemini-3.5-flash-lite','gemini-2.5-flash-lite','gemini-2.5-flash'];
if(!freeCandidates.includes(config.geminiModel)) throw new Error(`GEMINI_MODEL must be one of ${freeCandidates.join(', ')}. Verify free-tier eligibility in Google AI Studio.`);
