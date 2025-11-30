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

  provider = new BrowserProvider(window.ethereum);
  await provider.send("eth_requestAccounts", []);
  signer = await provider.getSigner();

  return signer.address;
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
