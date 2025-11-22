// Storage interface - not needed for this Web3 application
// All data persistence is handled client-side via localStorage
// and blockchain interactions are done directly through ethers.js

export interface IStorage {
  // Placeholder interface for future server-side features if needed
}

export class MemStorage implements IStorage {
  constructor() {}
}

export const storage = new MemStorage();
