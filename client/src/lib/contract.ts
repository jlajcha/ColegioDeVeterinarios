import { Contract, BrowserProvider, JsonRpcSigner } from "ethers";
import { CONTRACT_ADDRESS, ABI, REGISTRY_ABI, CONTROLLER_ADDRESS } from "./config";

/**
 * Obtiene el contrato con el signer conectado
 */
export async function getContract(signer: JsonRpcSigner): Promise<Contract> {
  return new Contract(CONTRACT_ADDRESS, ABI, signer);
}

/**
 * Emite una nueva matrícula NFT
 */
export async function mintMatricula(
  signer: JsonRpcSigner,
  walletAddress: string,
  licenseNumber: number,
  expireDate: number
): Promise<{ tokenId: string; txHash: string }> {
  // Log para debugging
  const signerAddress = await signer.getAddress();
  console.log("Signer address:", signerAddress);
  console.log("Target wallet:", walletAddress);
  console.log("License number:", licenseNumber);
  console.log("Expire date:", expireDate);
  console.log("Contract address:", CONTRACT_ADDRESS);
  
  const contract = await getContract(signer);
  console.log("Contract created:", contract.target);
  
  try {
    const tx = await contract.mintLicense(walletAddress, licenseNumber, expireDate);
    console.log("Transaction sent:", tx.hash);
    
    const receipt = await tx.wait();
    console.log("Transaction confirmed:", receipt?.hash);

    // El evento Transfer tiene el tokenId en el tercer topic
    const transferEvent = receipt?.logs.find(
      (log: any) => log.topics[0] === "0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef"
    );

    let tokenId = "unknown";
    if (transferEvent && transferEvent.topics[3]) {
      tokenId = parseInt(transferEvent.topics[3], 16).toString();
    }

    return {
      tokenId,
      txHash: receipt?.hash || "unknown",
    };
  } catch (error) {
    console.error("Error in mintMatricula:", error);
    throw error;
  }
}

/**
 * Revoca una matrícula existente
 */
export async function revokeMatricula(
  signer: JsonRpcSigner,
  tokenId: string
): Promise<{ txHash: string }> {
  const contract = await getContract(signer);
  const tokenIdNum = parseInt(tokenId);
  console.log("Revoking tokenId:", tokenIdNum);
  const tx = await contract.revokeLicense(tokenIdNum);
  console.log("Transaction sent:", tx.hash);
  const receipt = await tx.wait();
  console.log("Transaction confirmed:", receipt?.hash);

  return {
    txHash: receipt?.hash || "unknown",
  };
}

/**
 * Verifica el estado de una matrícula consultando el Registry/Controller
 */
export async function checkMatriculaStatus(
  provider: BrowserProvider,
  tokenId: string
): Promise<boolean> {
  const tokenIdNum = parseInt(tokenId);
  console.log("Checking status for tokenId:", tokenIdNum);
  const contract = new Contract(CONTROLLER_ADDRESS, REGISTRY_ABI, provider);
  const isValid = await contract.isValid(tokenIdNum);
  console.log("Is valid:", isValid);
  return isValid;
}

/**
 * Obtiene todos los registros del Controller
 */
export async function getAllRecords(provider: BrowserProvider): Promise<any[]> {
  const contract = new Contract(CONTROLLER_ADDRESS, REGISTRY_ABI, provider);
  const records = await contract.getAllRecords();
  return records;
}
