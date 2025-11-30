import { useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { saveMatricula } from "@/lib/storage";
import { mintMatricula } from "@/lib/contract";
import { getSigner } from "@/lib/web3";
import { useToast } from "@/hooks/use-toast";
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
  const { toast } = useToast();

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
      const signer = getSigner();
      if (!signer) {
        throw new Error("No hay signer disponible. Reconectá tu wallet.");
      }

      const { tokenId, txHash } = await mintMatricula(signer, walletAddress);

      saveMatricula({
        cuit,
        walletAddress,
        tokenId,
      });

      setStatus({
        type: "success",
        message: `Matrícula emitida exitosamente. Token ID: ${tokenId}`,
        txHash,
      });

      toast({
        title: "Matrícula Emitida",
        description: `Token ID: ${tokenId}`,
      });

      setCuit("");
      setWalletAddress("");
    } catch (err: any) {
      console.error("Error minting:", err);
      const errorMsg = err.message || "Error al emitir la matrícula";
      setStatus({
        type: "error",
        message: errorMsg,
      });
      toast({
        variant: "destructive",
        title: "Error",
        description: errorMsg,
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
          Emitir un nuevo NFT de matrícula
        </CardDescription>
      </CardHeader>

      <CardContent>
        <form onSubmit={handleMint} className="space-y-4">

          {/* CUIT */}
          <div className="space-y-2">
            <Label htmlFor="cuit">CUIT</Label>
            <Input
              id="cuit"
              type="text"
              placeholder="20300123456"
              value={cuit}
              onChange={(e) => setCuit(e.target.value)}
              disabled={!isConnected || isLoading}
              className="font-mono"
              data-testid="input-cuit"
            />
          </div>

          {/* WALLET */}
          <div className="space-y-2">
            <Label htmlFor="wallet">Wallet del Profesional</Label>
            <Input
              id="wallet"
              type="text"
              placeholder="0xA1b2c3..."
              value={walletAddress}
              onChange={(e) => setWalletAddress(e.target.value)}
              disabled={!isConnected || isLoading}
              className="font-mono"
              data-testid="input-wallet-address"
            />
          </div>

          {/* STATUS */}
          {status.type && (
            <Alert
              variant={status.type === "success" ? "default" : "destructive"}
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

          {/* BOTÓN */}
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
