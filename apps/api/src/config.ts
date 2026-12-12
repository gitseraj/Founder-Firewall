import path from 'path';
import dotenv from 'dotenv';
dotenv.config({path:path.resolve(__dirname,'../../../.env')});
dotenv.config();
export const config={
  port: Number(process.env.PORT || 4000),
  databaseUrl: process.env.DATABASE_URL || 'postgresql://firewall:firewall_local_only@localhost:5432/founder_firewall',
  jwtSecret: process.env.JWT_SECRET || 'insecure-local-demo-secret-replace-me',
  clientOrigins: (process.env.CLIENT_ORIGIN || 'http://localhost:5173').split(',').map(s=>s.trim()),
  geminiKey: process.env.GEMINI_API_KEY || '',
  geminiModel: process.env.GEMINI_MODEL || 'gemini-2.5-flash-lite',
  isProduction: process.env.NODE_ENV === 'production'
};
if(config.isProduction && config.jwtSecret==='insecure-local-demo-secret-replace-me') throw new Error('Set JWT_SECRET in production.');
// Explicit allowlist: never accidentally select a premium-only Gemini model.
const freeCandidates=['gemini-2.5-flash-lite','gemini-2.5-flash'];
if(!freeCandidates.includes(config.geminiModel)) throw new Error(`GEMINI_MODEL must be one of ${freeCandidates.join(', ')}. Verify free-tier eligibility in Google AI Studio.`);
