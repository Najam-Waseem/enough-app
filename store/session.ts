import { create } from 'zustand';

// UI state only. `resumes` goes up each time the app starts again on Today after a break, so Today rebuilds
// for the current date; `swapped` says whether the late-night swap has already happened since then.
export const useSession = create<{ resumes: number; swapped: boolean }>(() => ({ resumes: 0, swapped: false }));
