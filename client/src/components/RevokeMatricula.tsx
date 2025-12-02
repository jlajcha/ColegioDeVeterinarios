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
import { revokeMatricula } from "@/lib/contract";
import { getSigner } from "@/lib/web3";
import { useToast } from "@/hooks/use-toast";
import { CheckCircle2, XCircle, Loader2, Ban } from "lucide-react";

interface RevokeMatriculaProps {
  isConnected: boolean;
}

export default function RevokeMatricula({ isConnected }: RevokeMatriculaProps) {
  const [tokenId, setTokenId] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [status, setStatus] = useState<{
    type: "success" | "error" | null;
    message: string;
    txHash?: string;
  }>({ type: null, message: "" });
  const { toast } = useToast();

  const handleRevoke = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!isConnected) {
      setStatus({
        type: "error",
        message: "Primero debes conectar tu wallet",
      });
      return;
    }

    if (!tokenId) {
      setStatus({
        type: "error",
        message: "Por favor ingresá el Token ID",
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

      const res = await revokeMatricula(signer, tokenId);

      setStatus({
        type: "success",
        message: `Matrícula revocada exitosamente. Token ID: ${tokenId}`,
        txHash: res.txHash,
      });

      toast({
        title: "Matrícula Revocada",
        description: `Token ID: ${tokenId}`,
      });

      setTokenId("");
    } catch (err: any) {
      console.error("Error revoking:", err);
      const errorMsg = err.message || "Error al revocar la matrícula";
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
    <Card className="border border-border shadow-sm" style={{ backgroundColor: '#6366f1' }}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-foreground font-semibold">
          <Ban className="h-5 w-5 text-destructive" />
          Revocar Matrícula
        </CardTitle>
        <CardDescription className="text-muted-foreground text-sm">
          Revocar una matrícula existente utilizando el Token ID
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleRevoke} className="space-y-5">
          <div className="space-y-2">
            <Label htmlFor="tokenId" className="text-sm font-medium text-foreground" data-testid="label-token-id">
              Token ID
            </Label>
            <Input
              id="tokenId"
              type="text"
              placeholder="1234"
              value={tokenId}
              onChange={(e) => setTokenId(e.target.value)}
              disabled={!isConnected || isLoading}
              className="font-mono border-border focus:ring-primary focus:border-primary"
              data-testid="input-token-id"
            />
          </div>

          {status.type && (
            <Alert
              variant={status.type === "success" ? "default" : "destructive"}
              data-testid={`alert-${status.type}`}
            >
              {status.type === "success" ? (
                <CheckCircle2 className="h-4 w-4 text-accent" />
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
            className="w-full bg-destructive hover:bg-destructive text-destructive-foreground font-semibold py-2 rounded-lg"
            data-testid="button-revoke"
          >
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Procesando...
              </>
            ) : (
              "Revocar Matrícula"
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
