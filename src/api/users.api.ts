import type { RegionOption, TopLevelManager } from '../types';

export const FALLBACK_REGIONS: RegionOption[] = [
  { id: 'reg-aa', name: 'Addis Ababa', code: 'AA' },
  { id: 'reg-or', name: 'Oromia', code: 'OR' },
  { id: 'reg-am', name: 'Amhara', code: 'AM' },
  { id: 'reg-sd', name: 'Sidama', code: 'SD' },
];

export const INITIAL_MANAGERS: TopLevelManager[] = [
  {
    id: 'fed-401',
    name: 'Dr. Solomon Mengistu',
    email: 'solomon.mol@safar.gov.et',
    phone: '+251911000401',
    role: 'FederalManager',
    scope: 'National (Ministry of Logistics)',
    regionId: null,
    isActive: true,
    preferredLang: 'EN',
    createdAt: '2026-12-09T09:00:00.000Z',
  },
  {
    id: 'rm-1',
    name: 'Chaltu Lemma',
    email: 'chaltu.rm@safar.gov.et',
    phone: '+251911000501',
    role: 'RegionalManager',
    scope: 'Oromia (OR)',
    regionId: 'reg-or',
    isActive: true,
    preferredLang: 'AO',
    createdAt: '2026-12-09T09:15:00.000Z',
  },
  {
    id: 'rm-2',
    name: 'Tewodros Ayele',
    email: 'tewodros.rm@safar.gov.et',
    phone: '+251911000502',
    role: 'RegionalManager',
    scope: 'Amhara (AM)',
    regionId: 'reg-am',
    isActive: true,
    preferredLang: 'AM',
    createdAt: '2026-12-09T09:30:00.000Z',
  },
];
