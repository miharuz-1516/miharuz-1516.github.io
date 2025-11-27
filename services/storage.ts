
import { Lens } from '../types';

const STORAGE_KEY = 'lens_log_data';

// --- Helpers ---

const getLocalData = (): Lens[] => {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch (e) {
    console.error("Error reading from local storage", e);
    return [];
  }
};

const setLocalData = (data: Lens[]) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    notifySubscribers(data);
  } catch (e) {
    console.error("Error writing to local storage", e);
  }
};

// --- Subscription Mechanism ---

type Listener = (lenses: Lens[]) => void;
const listeners: Set<Listener> = new Set();

const notifySubscribers = (data: Lens[]) => {
  listeners.forEach(callback => callback(data));
};

export const subscribeToLenses = (
  callback: (lenses: Lens[]) => void,
  errorCallback?: (error: Error) => void
) => {
  listeners.add(callback);
  
  // Initial data load
  const data = getLocalData();
  callback(data);

  // Return unsubscribe function
  return () => {
    listeners.delete(callback);
  };
};

// --- CRUD Operations ---

export const addLens = async (lensData: Omit<Lens, 'id' | 'createdAt'>) => {
  const currentLenses = getLocalData();
  const now = Date.now();
  
  const newLens: Lens = {
    ...lensData,
    id: crypto.randomUUID(),
    createdAt: now,
    updatedAt: now,
  };
  
  setLocalData([newLens, ...currentLenses]);
  return newLens;
};

export const updateLens = async (lensId: string, updates: Partial<Lens>) => {
  const currentLenses = getLocalData();
  const index = currentLenses.findIndex(l => l.id === lensId);
  
  if (index !== -1) {
    const updatedLens = {
      ...currentLenses[index],
      ...updates,
      updatedAt: Date.now()
    };
    currentLenses[index] = updatedLens;
    setLocalData(currentLenses);
  } else {
    throw new Error("Lens not found");
  }
};

export const deleteLens = async (lensId: string) => {
  const currentLenses = getLocalData();
  const newLenses = currentLenses.filter(l => l.id !== lensId);
  setLocalData(newLenses);
};
