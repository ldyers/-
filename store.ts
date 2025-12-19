
import { AppState, Participant, Prize, Winner, ReservedWinner } from './types';

const STORAGE_KEY = 'MAGIC_DRAW_STATE';

const DEFAULT_STATE: AppState = {
  participants: [],
  prizes: [
    { id: '1', name: 'MacBook Pro', count: 1, remainingCount: 1, level: '特等奖', image: 'https://picsum.photos/400/300?random=1' },
    { id: '2', name: 'iPhone 15', count: 3, remainingCount: 3, level: '一等奖', image: 'https://picsum.photos/400/300?random=2' },
    { id: '3', name: 'iPad Air', count: 5, remainingCount: 5, level: '二等奖', image: 'https://picsum.photos/400/300?random=3' }
  ],
  winners: [],
  reservedWinners: [],
  currentPrizeId: '3'
};

export const saveState = (state: AppState) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
};

export const loadState = (): AppState => {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (!stored) return DEFAULT_STATE;
  try {
    return JSON.parse(stored);
  } catch (e) {
    return DEFAULT_STATE;
  }
};

export const clearState = () => {
  localStorage.removeItem(STORAGE_KEY);
  window.location.reload();
};
