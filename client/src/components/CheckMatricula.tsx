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
        <div className="flex items-center gap-2 p-4 bg-muted rounded-lg">
          <XCircle className="h-5 w-5 text-destructive" />
          <div>
            <div className="font-medium">No Existente</div>
            <div className="text-sm text-muted-foreground">
              Este Token ID no existe en el contrato
            </div>
          </div>
        </div>
      );
    }

    return (
      <div
        className={`flex items-center gap-2 p-4 rounded-lg ${
          !result.isValid
            ? "bg-green-50 dark:bg-green-950"
            : "bg-red-50 dark:bg-red-950"
        }`}
        data-testid="status-result"
      >
        {!result.isValid ? (
          <>
            <CheckCircle2 className="h-5 w-5 text-green-600 dark:text-green-400" />
            <div>
              <div className="font-medium text-green-900 dark:text-green-100">
                Activa
              </div>
              <div className="text-sm text-green-700 dark:text-green-300">
                La matrícula está vigente y válida
              </div>
            </div>
          </>
        ) : (
          <>
            <XCircle className="h-5 w-5 text-red-600 dark:text-red-400" />
            <div>
              <div className="font-medium text-red-900 dark:text-red-100">
                Revocada
              </div>
              <div className="text-sm text-red-700 dark:text-red-300">
                Esta matrícula ha sido revocada
              </div>
            </div>
          </>
        )}
      </div>
    );
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Search className="h-5 w-5" />
          Verificar Matrícula
        </CardTitle>
        <CardDescription>
          Consultar el estado de una matrícula por Token ID
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleCheck} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="checkTokenId" data-testid="label-check-token-id">
              Token ID
            </Label>
            <Input
              id="checkTokenId"
              type="text"
              placeholder="1234"
              value={tokenId}
              onChange={(e) => setTokenId(e.target.value)}
              disabled={!isConnected || isLoading}
              className="font-mono"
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
            className="w-full"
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
