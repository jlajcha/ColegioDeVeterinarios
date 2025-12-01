import { Matricula, InsertMatricula } from "@shared/schema";

const STORAGE_KEY = "veterinary_matriculas";
const WALLETS_KEY = "veterinary_wallets";

export function saveMatricula(
  matricula: InsertMatricula & { tokenId: string }
): Matricula {
  const matriculas = getMatriculas();
  const newMatricula: Matricula = {
    ...matricula,
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
  };
  
  matriculas.push(newMatricula);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(matriculas));
  return newMatricula;
}

export function getMatriculas(): Matricula[] {
  const data = localStorage.getItem(STORAGE_KEY);
  if (!data) return [];
  
  try {
    return JSON.parse(data);
  } catch (error) {
    console.error("Error parsing matriculas from storage:", error);
    return [];
  }
}

export function getMatriculaByTokenId(tokenId: string): Matricula | undefined {
  const matriculas = getMatriculas();
  return matriculas.find(m => m.tokenId === tokenId);
}

export function getMatriculaByNumero(numeroMatricula: string): Matricula | undefined {
  const matriculas = getMatriculas();
  return matriculas.find(m => m.numeroMatricula === numeroMatricula);
}

export function updateMatricula(id: string, updates: Partial<Matricula>): void {
  const matriculas = getMatriculas();
  const index = matriculas.findIndex(m => m.id === id);
  
  if (index !== -1) {
    matriculas[index] = { ...matriculas[index], ...updates };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(matriculas));
  }
}

export function clearAllMatriculas(): void {
  localStorage.removeItem(STORAGE_KEY);
}

// Wallet storage for veterinarians
export function saveVeterinarianWallet(walletAddress: string): void {
  const wallets = getVeterinarianWallets();
  if (!wallets.includes(walletAddress)) {
    wallets.push(walletAddress);
    localStorage.setItem(WALLETS_KEY, JSON.stringify(wallets));
  }
}

export function getVeterinarianWallets(): string[] {
  const data = localStorage.getItem(WALLETS_KEY);
  if (!data) return [];
  
  try {
    return JSON.parse(data);
  } catch (error) {
    console.error("Error parsing wallets from storage:", error);
    return [];
  }
}

// Alias for compatibility
export const loadMatriculas = getMatriculas;
