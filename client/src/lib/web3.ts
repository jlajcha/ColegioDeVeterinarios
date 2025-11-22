import { BrowserProvider, Contract, JsonRpcSigner } from "ethers";
import { CONTRACT_ADDRESS, ABI } from "./config";

let provider: BrowserProvider | null = null;
let signer: JsonRpcSigner | null = null;
let contract: Contract | null = null;

export async function connectWallet(): Promise<string> {
  if (!window.ethereum) {
    throw new Error("MetaMask no está instalado");
  }

  provider = new BrowserProvider(window.ethereum);
  const accounts = await provider.send("eth_requestAccounts", []);
  signer = await provider.getSigner();
  contract = new Contract(CONTRACT_ADDRESS, ABI, signer);

  return accounts[0];
}

export function getProvider(): BrowserProvider | null {
  return provider;
}

export function getSigner(): JsonRpcSigner | null {
  return signer;
}

export function getContract(): Contract | null {
  return contract;
}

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

export function isMetaMaskInstalled(): boolean {
  return typeof window.ethereum !== "undefined";
}

declare global {
  interface Window {
    ethereum?: any;
  }
}
