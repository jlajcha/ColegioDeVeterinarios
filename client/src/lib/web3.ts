import { BrowserProvider, JsonRpcSigner } from "ethers";

let provider: BrowserProvider | null = null;
let signer: JsonRpcSigner | null = null;

/**
 * Conecta la wallet y obtiene el signer
 */
export async function connectWallet(): Promise<string> {
  if (!window.ethereum) {
    throw new Error("MetaMask no está instalado");
  }

  // Reinicializar provider y signer
  provider = new BrowserProvider(window.ethereum);
  await provider.send("eth_requestAccounts", []);
  signer = await provider.getSigner();

  return signer.address;
}

/**
 * Reconecta la wallet (limpia el estado anterior y conecta de nuevo)
 */
export async function reconnectWallet(): Promise<string> {
  // Limpiar estado anterior
  provider = null;
  signer = null;
  
  // Reconectar
  return connectWallet();
}

/**
 * Devuelve el provider si existe
 */
export function getProvider(): BrowserProvider | null {
  return provider;
}

/**
 * Devuelve el signer si existe
 */
export function getSigner(): JsonRpcSigner | null {
  return signer;
}

/**
 * Devuelve la cuenta conectada si existe (sin pedir confirmación)
 */
export async function getCurrentAccount(): Promise<string | null> {
  if (!window.ethereum) return null;

  try {
    const provider = new BrowserProvider(window.ethereum);
    const accounts = await provider.send("eth_accounts", []);
    return accounts[0] || null;
  } catch (error) {
    console.error("Error getting current account:", error);
    return null;
  }
}

/**
 * Inicializa el provider y signer desde una cuenta ya conectada
 * (sin pedir confirmación, solo usa la cuenta existente)
 */
export async function initializeSignerFromExistingAccount(): Promise<string | null> {
  if (!window.ethereum) return null;

  try {
    provider = new BrowserProvider(window.ethereum);
    const accounts = await provider.send("eth_accounts", []);
    
    if (accounts.length === 0) return null;
    
    signer = await provider.getSigner();
    return accounts[0];
  } catch (error) {
    console.error("Error initializing signer from existing account:", error);
    return null;
  }
}

/**
 * Verifica si metamask está instalado
 */
export function isMetaMaskInstalled(): boolean {
  return typeof window.ethereum !== "undefined";
}

declare global {
  interface Window {
    ethereum?: any;
  }
}
