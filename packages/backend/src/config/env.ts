import { config } from 'dotenv';

config();

function optionalEnv(key: string, fallback: string): string {
  return process.env[key] ?? fallback;
}

export const env = {
  PORT: parseInt(optionalEnv('PORT', '3001'), 10),
  MONGO_URI: optionalEnv('MONGO_URI', 'mongodb://localhost:27017/vdx-events'),
  TICKETMASTER_API_KEY: process.env['TICKETMASTER_API_KEY'] ?? '',
  CORS_ORIGIN: optionalEnv('CORS_ORIGIN', 'http://localhost:5173'),
} as const;
