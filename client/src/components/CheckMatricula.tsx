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
import { checkMatriculaStatus } from "@/lib/contract";
import { getProvider } from "@/lib/web3";
import { CheckCircle2, XCircle, Loader2, Search } from "lucide-react";

interface CheckMatriculaProps {
  isConnected: boolean;
}

export default function CheckMatricula({ isConnected }: CheckMatriculaProps) {
  const [tokenId, setTokenId] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<{
    isValid: boolean | null;
    checked: boolean;
  }>({ isValid: null, checked: false });
  const [error, setError] = useState<string | null>(null);

  const handleCheck = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!isConnected) {
      setError("Primero debes conectar tu wallet");
      return;
    }

    if (!tokenId.trim()) {
      setError("Por favor ingresá el Token ID");
      return;
    }

    // Validación numérica estricta
    if (!/^[0-9]+$/.test(tokenId)) {
      setError("El Token ID solo puede contener números");
      return;
    }

    setIsLoading(true);
    setError(null);
    setResult({ isValid: null, checked: false });

    try {
      const provider = getProvider();
      if (!provider) {
        throw new Error("Provider no disponible. Conectá tu wallet.");
      }

      const isValid = await checkMatriculaStatus(provider, tokenId.trim());

      setResult({
        isValid,
        checked: true,
      });

    } catch (err: any) {
      console.error("Error checking:", err);

      if (
        err.message?.includes("nonexistent token") ||
        err.reason?.includes("nonexistent")
      ) {
        // Token no existe
        setResult({ isValid: null, checked: true });
      } else {
        setError(err.message || "Error al verificar la matrícula");
      }
    } finally {
      setIsLoading(false);
    }
  };

  const getStatusDisplay = () => {
    if (!result.checked) return null;

    if (result.isValid === null) {
      return (
        <div className="flex items-center gap-2 p-4 bg-muted rounded-lg border border-border">
          <XCircle className="h-5 w-5 text-destructive" />
          <div>
            <div className="font-medium text-foreground">No Existente</div>
            <div className="text-sm text-muted-foreground">
              Este Token ID no existe en el contrato
            </div>
          </div>
        </div>
      );
    }

    return (
      <div
        className={`flex items-center gap-2 p-4 rounded-lg border ${
          result.isValid
            ? "bg-accent/10 dark:bg-accent/20 border-accent/30"
            : "bg-destructive/10 dark:bg-destructive/20 border-destructive/30"
        }`}
        data-testid="status-result"
      >
        {result.isValid ? (
          <>
            <CheckCircle2 className="h-5 w-5 text-accent" />
            <div>
              <div className="font-medium text-accent">
                Activa
              </div>
              <div className="text-sm text-accent/70">
                La matrícula está vigente y válida
              </div>
            </div>
          </>
        ) : (
          <>
            <XCircle className="h-5 w-5 text-destructive" />
            <div>
              <div className="font-medium text-destructive">
                Revocada
              </div>
              <div className="text-sm text-destructive/70">
                Esta matrícula ha sido revocada
              </div>
            </div>
          </>
        )}
      </div>
    );
  };

  return (
    <Card className="border border-border shadow-sm" style={{ backgroundColor: '#ec4899' }}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-foreground font-semibold">
          <Search className="h-5 w-5 text-primary" />
          Verificar Matrícula
        </CardTitle>
        <CardDescription className="text-muted-foreground text-sm">
          Consultar el estado de una matrícula por Token ID
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleCheck} className="space-y-5">
          <div className="space-y-2">
            <Label htmlFor="checkTokenId" className="text-sm font-medium text-foreground" data-testid="label-check-token-id">
              Token ID
            </Label>
            <Input
              id="checkTokenId"
              type="text"
              placeholder="1234"
              value={tokenId}
              onChange={(e) => setTokenId(e.target.value)}
              disabled={!isConnected || isLoading}
              className="font-mono border-border focus:ring-primary focus:border-primary"
              data-testid="input-check-token-id"
            />
          </div>

          {error && (
            <Alert variant="destructive" data-testid="alert-error">
              <XCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {getStatusDisplay()}

          <Button
            type="submit"
            disabled={!isConnected || isLoading}
            className="w-full bg-primary hover:bg-primary text-primary-foreground font-semibold py-2 rounded-lg"
            data-testid="button-check"
          >
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Verificando...
              </>
            ) : (
              "Verificar Estado"
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
