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
import { saveMatricula, saveVeterinarianWallet, saveWalletMatriculaMapping } from "@/lib/storage";
import { mintMatricula } from "@/lib/contract";
import { getSigner } from "@/lib/web3";
import { useToast } from "@/hooks/use-toast";
import { CheckCircle2, XCircle, Loader2, FileText } from "lucide-react";

interface MintMatriculaProps {
  isConnected: boolean;
}

export default function MintMatricula({ isConnected }: MintMatriculaProps) {
  const [numeroMatricula, setNumeroMatricula] = useState("");
  const [walletAddress, setWalletAddress] = useState("");
  const [email, setEmail] = useState("");
  const [expiryDate, setExpiryDate] = useState("");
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

    if (!numeroMatricula || !walletAddress || !email || !expiryDate) {
      setStatus({
        type: "error",
        message: "Por favor completá todos los campos",
      });
      return;
    }

    // Validar email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setStatus({
        type: "error",
        message: "Por favor ingresá un email válido",
      });
      return;
    }

    // Validar wallet address
    if (!walletAddress.match(/^0x[a-fA-F0-9]{40}$/)) {
      setStatus({
        type: "error",
        message: "Por favor ingresá una dirección de wallet válida",
      });
      return;
    }

    // Validar fecha de vencimiento
    const selectedDate = new Date(expiryDate);
    const today = new Date();
    if (selectedDate <= today) {
      setStatus({
        type: "error",
        message: "La fecha de vencimiento debe ser posterior a hoy",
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

      const signerAddr = await signer.getAddress();
      console.log("Starting mint from signer:", signerAddr);
      
      const licenseNum = parseInt(numeroMatricula);
      const expireTimestamp = Math.floor(new Date(expiryDate).getTime() / 1000);
      
      const { tokenId, txHash } = await mintMatricula(signer, walletAddress, licenseNum, expireTimestamp);

      // Guardar matrícula y wallet del veterinario
      saveMatricula({
        numeroMatricula,
        walletAddress,
        email,
        expiryDate: new Date(expiryDate).toISOString(),
        tokenId,
      } as any);
      
      // Guardar wallet del veterinario localmente
      saveVeterinarianWallet(walletAddress);
      
      // Guardar asociación wallet + tokenId + matricula + email
      saveWalletMatriculaMapping(walletAddress, tokenId, numeroMatricula, email);

      setStatus({
        type: "success",
        message: `Matrícula emitida exitosamente. Token ID: ${tokenId}`,
        txHash,
      });

      toast({
        title: "Matrícula Emitida",
        description: `Token ID: ${tokenId}`,
      });

      // Limpiar formulario
      setNumeroMatricula("");
      setWalletAddress("");
      setEmail("");
      setExpiryDate("");
    } catch (err: any) {
      console.error("Error minting:", err);
      
      let errorMsg = err.message || "Error al emitir la matrícula";
      
      if (err.shortMessage) {
        errorMsg = err.shortMessage;
      }
      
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
    <Card className="border border-border shadow-sm" style={{ backgroundColor: '#f3e8ff' }}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-foreground font-semibold">
          <FileText className="h-5 w-5 text-primary" />
          Emitir Matrícula
        </CardTitle>
        <CardDescription className="text-muted-foreground text-sm">
          Emitir una nueva matrícula veterinaria como NFT en blockchain
        </CardDescription>
      </CardHeader>

      <CardContent>
        <form onSubmit={handleMint} className="space-y-5">

          {/* NÚMERO DE MATRÍCULA */}
          <div className="space-y-2">
            <Label htmlFor="numeroMatricula" className="text-sm font-medium text-foreground">Número de Matrícula</Label>
            <Input
              id="numeroMatricula"
              type="text"
              placeholder="ej: 12345"
              value={numeroMatricula}
              onChange={(e) => setNumeroMatricula(e.target.value)}
              disabled={!isConnected || isLoading}
              className="border-border focus:ring-primary focus:border-primary"
              data-testid="input-numero-matricula"
            />
          </div>

          {/* WALLET */}
          <div className="space-y-2">
            <Label htmlFor="wallet" className="text-sm font-medium text-foreground">Wallet del Profesional (recibirá el NFT)</Label>
            <Input
              id="wallet"
              type="text"
              placeholder="0x1234567890123456789012345678901234567890"
              value={walletAddress}
              onChange={(e) => setWalletAddress(e.target.value)}
              disabled={!isConnected || isLoading}
              className="font-mono text-sm border-border focus:ring-primary focus:border-primary"
              data-testid="input-wallet-address"
            />
            <p className="text-xs text-muted-foreground">
              Ingresá una dirección Ethereum válida que recibirá el NFT de matrícula.
            </p>
          </div>

          {/* EMAIL */}
          <div className="space-y-2">
            <Label htmlFor="email" className="text-sm font-medium text-foreground">Email</Label>
            <Input
              id="email"
              type="email"
              placeholder="profesional@ejemplo.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={!isConnected || isLoading}
              className="border-border focus:ring-primary focus:border-primary"
              data-testid="input-email"
            />
          </div>

          {/* FECHA DE VENCIMIENTO */}
          <div className="space-y-2">
            <Label htmlFor="expiryDate" className="text-sm font-medium text-foreground">Fecha de Vencimiento</Label>
            <Input
              id="expiryDate"
              type="date"
              value={expiryDate}
              onChange={(e) => setExpiryDate(e.target.value)}
              disabled={!isConnected || isLoading}
              className="border-border focus:ring-primary focus:border-primary"
              data-testid="input-expiry-date"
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
            className="w-full bg-primary hover:bg-primary text-primary-foreground font-semibold py-2 rounded-lg mt-6"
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

          {!isConnected && (
            <p className="text-sm text-muted-foreground text-center pt-2">
              Conectá tu wallet para emitir matrículas
            </p>
          )}
        </form>
      </CardContent>
    </Card>
  );
}
