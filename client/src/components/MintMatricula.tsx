import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { getContract } from "@/lib/web3";
import { saveMatricula } from "@/lib/storage";
import { CheckCircle2, XCircle, Loader2, FileText } from "lucide-react";

interface MintMatriculaProps {
  isConnected: boolean;
}

export default function MintMatricula({ isConnected }: MintMatriculaProps) {
  const [cuit, setCuit] = useState("");
  const [walletAddress, setWalletAddress] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [status, setStatus] = useState<{
    type: "success" | "error" | null;
    message: string;
    txHash?: string;
  }>({ type: null, message: "" });

  const handleMint = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!isConnected) {
      setStatus({
        type: "error",
        message: "Primero debes conectar tu wallet",
      });
      return;
    }

    if (!cuit || !walletAddress) {
      setStatus({
        type: "error",
        message: "Por favor completá todos los campos",
      });
      return;
    }

    setIsLoading(true);
    setStatus({ type: null, message: "" });

    try {
      const contract = getContract();
      if (!contract) {
        throw new Error("Contrato no inicializado");
      }

      const tx = await contract.mintTo(walletAddress);
      const receipt = await tx.wait();

      const tokenId = receipt.logs[0]?.topics[3];
      const tokenIdDecimal = tokenId ? parseInt(tokenId, 16).toString() : "unknown";

      saveMatricula({
        cuit,
        walletAddress,
        tokenId: tokenIdDecimal,
      });

      setStatus({
        type: "success",
        message: `Matrícula emitida exitosamente. Token ID: ${tokenIdDecimal}`,
        txHash: receipt.hash,
      });

      setCuit("");
      setWalletAddress("");
    } catch (err: any) {
      console.error("Error minting:", err);
      setStatus({
        type: "error",
        message: err.message || "Error al emitir la matrícula",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <FileText className="h-5 w-5" />
          Emitir Matrícula
        </CardTitle>
        <CardDescription>
          Emitir un nuevo NFT de matrícula para un veterinario
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleMint} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="cuit" data-testid="label-cuit">
              CUIT del Veterinario
            </Label>
            <Input
              id="cuit"
              type="text"
              placeholder="20-12345678-9"
              value={cuit}
              onChange={(e) => setCuit(e.target.value)}
              disabled={!isConnected || isLoading}
              data-testid="input-cuit"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="walletAddress" data-testid="label-wallet-address">
              Dirección de Wallet
            </Label>
            <Input
              id="walletAddress"
              type="text"
              placeholder="0x..."
              value={walletAddress}
              onChange={(e) => setWalletAddress(e.target.value)}
              disabled={!isConnected || isLoading}
              className="font-mono text-sm"
              data-testid="input-wallet-address"
            />
          </div>

          {status.type && (
            <Alert
              variant={status.type === "success" ? "default" : "destructive"}
              data-testid={`alert-${status.type}`}
            >
              {status.type === "success" ? (
                <CheckCircle2 className="h-4 w-4 text-green-600" />
              ) : (
                <XCircle className="h-4 w-4" />
              )}
              <AlertDescription>
                {status.message}
                {status.txHash && (
                  <div className="mt-2 text-xs font-mono break-all">
                    TX: {status.txHash}
                  </div>
                )}
              </AlertDescription>
            </Alert>
          )}

          <Button
            type="submit"
            disabled={!isConnected || isLoading}
            className="w-full"
            data-testid="button-mint"
          >
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Procesando...
              </>
            ) : (
              "Emitir Matrícula"
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
