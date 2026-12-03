import { createInitialSaveData } from '../data/gameData';
import { SaveData } from '../types/game';

const STORAGE_KEY = 'virgi_seblak_rush_save_v1';

export function loadSaveData(): { data: SaveData; hasExistingSave: boolean } {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return { data: createInitialSaveData(), hasExistingSave: false };
    }
    const parsed = JSON.parse(raw) as Partial<SaveData>;
    const defaults = createInitialSaveData();
    return {
      data: {
        ...defaults,
        ...parsed,
        stock: { ...defaults.stock, ...(parsed.stock ?? {}) },
        upgrades: { ...defaults.upgrades, ...(parsed.upgrades ?? {}) },
      },
      hasExistingSave: true,
    };
  } catch {
    return { data: createInitialSaveData(), hasExistingSave: false };
  }
}

export function persistSaveData(data: SaveData): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function clearSaveData(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}
