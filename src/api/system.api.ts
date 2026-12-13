import type { GatewayHealth } from '../types';

export const GATEWAYS: GatewayHealth[] = [
  { id: 'gw-1', name: 'Mobile Money Adapter (Telebirr / CBE Birr)', mode: 'Simulated Adapter', status: 'Healthy', latencyMs: 42 },
  { id: 'gw-2', name: 'USSD (*842#) & SMS Gateway (EN / AM / AO)', mode: 'Simulated Adapter', status: 'Healthy', latencyMs: 38 },
  { id: 'gw-3', name: 'PostgreSQL 18 Primary + Cron Workers', mode: 'Live', status: 'Healthy', latencyMs: 6 },
];
