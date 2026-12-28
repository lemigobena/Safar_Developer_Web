import type { ServicesHealthReport } from '../types';
import { apiRequest } from './client';

// Read-only live service health monitor (no start/stop controls).
export async function fetchServicesHealth(): Promise<ServicesHealthReport> {
  const { data } = await apiRequest<ServicesHealthReport>('/developers/services');
  return data;
}
