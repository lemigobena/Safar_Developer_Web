export type Language = 'EN' | 'AM' | 'AO';

export interface TopLevelManager {
  id: string;
  name: string;
  email: string;
  role: 'FederalManager' | 'RegionalManager';
  scope: string;
}

export interface GatewayHealth {
  id: string;
  name: string;
  mode: 'Simulated Adapter' | 'Live';
  status: 'Healthy' | 'Degraded';
  latencyMs: number;
}
