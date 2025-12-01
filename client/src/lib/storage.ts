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

// Wallet + TokenId + Matricula + Email mapping
const WALLET_MAPPING_KEY = "wallet_matricula_mapping";

interface WalletMatriculaMapping {
  wallet: string;
  tokenId: string;
  numeroMatricula: string;
  email: string;
}

export function saveWalletMatriculaMapping(wallet: string, tokenId: string, numeroMatricula: string, email: string): void {
  const mappings = getWalletMatriculaMappings();
  const exists = mappings.find(m => m.tokenId === tokenId && m.numeroMatricula === numeroMatricula);
  
  if (!exists) {
    mappings.push({ wallet, tokenId, numeroMatricula, email });
    localStorage.setItem(WALLET_MAPPING_KEY, JSON.stringify(mappings));
  }
}

export function getWalletMatriculaMappings(): WalletMatriculaMapping[] {
  const data = localStorage.getItem(WALLET_MAPPING_KEY);
  if (!data) return [];
  
  try {
    return JSON.parse(data);
  } catch (error) {
    console.error("Error parsing wallet mappings from storage:", error);
    return [];
  }
}

export function getWalletForTokenId(tokenId: string): string | undefined {
  const mappings = getWalletMatriculaMappings();
  return mappings.find(m => m.tokenId === tokenId)?.wallet;
}

export function getMatriculaDataForTokenId(tokenId: string): WalletMatriculaMapping | undefined {
  const mappings = getWalletMatriculaMappings();
  return mappings.find(m => m.tokenId === tokenId);
}

// Alias for compatibility
export const loadMatriculas = getMatriculas;
