import { create } from 'zustand';
import { DEFAULT_PREFS, type Prefs } from '@/core/settings';

// UI state only: the saved copy lives in the settings table, services/prefs.ts keeps the two in step.
export const usePrefs = create<{ prefs: Prefs; loaded: boolean }>(() => ({ prefs: DEFAULT_PREFS, loaded: false }));
