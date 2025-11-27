
// This file is deprecated. The application now uses local storage (services/storage.ts).
// Keeping this file to prevent import errors if there are any lingering references, 
// but it should not be used.

export const getFirebaseServices = () => ({ app: null, db: null, auth: null, appId: '' });
export const subscribeToLenses = () => () => {};
export const addLens = async () => {};
export const updateLens = async () => {};
export const deleteLens = async () => {};
export const authenticateUser = (cb: any) => cb(null);
