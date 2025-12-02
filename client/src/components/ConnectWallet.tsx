import { useState, useEffect } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  connectWallet,
  getCurrentAccount,
  isMetaMaskInstalled,
  reconnectWallet,
  initializeSignerFromExistingAccount,
} from "@/lib/web3";
import { CONTRACT_ADDRESS, CONTROLLER_ADDRESS } from "@/lib/config";
import { Wallet, AlertCircle, RefreshCw, Link2, LogOut } from "lucide-react";

interface ConnectWalletProps {
  onConnect: (address: string) => void;
}

export default function ConnectWallet({ onConnect }: ConnectWalletProps) {
  const [account, setAccount] = useState<string | null>(null);
  const [availableAccounts, setAvailableAccounts] = useState<string[]>([]);
  const [isConnecting, setIsConnecting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    checkConnection();

    if (window.ethereum) {
      window.ethereum.on("accountsChanged", handleAccountsChanged);
      window.ethereum.on("chainChanged", () => window.location.reload());
    }

    return () => {
      if (window.ethereum) {
        window.ethereum.removeListener(
          "accountsChanged",
          handleAccountsChanged
        );
      }
    };
  }, []);

  const checkConnection = async () => {
    const currentAccount = await getCurrentAccount();
    if (currentAccount) {
      setAccount(currentAccount);
      onConnect(currentAccount);
      // Inicializar el signer para que esté disponible cuando se intente mintear
      await initializeSignerFromExistingAccount();
    }
  };

  const handleAccountsChanged = (accounts: string[]) => {
    if (accounts.length === 0) {
      setAccount(null);
    } else {
      setAccount(accounts[0]);
      onConnect(accounts[0]);
    }
  };

  const loadAvailableAccounts = async () => {
    if (!window.ethereum) return;
    try {
      const accounts = await window.ethereum.request({
        method: "eth_requestAccounts",
      });
      setAvailableAccounts(accounts.map((a: string) => a.toLowerCase()));
    } catch (err) {
      console.error("Error loading accounts:", err);
    }
  };

  const handleConnect = async () => {
    if (!isMetaMaskInstalled()) {
      setError("MetaMask no está instalado. Instalalo para continuar.");
      return;
    }

    setIsConnecting(true);
    setError(null);

    try {
      const address = await connectWallet();
      setAccount(address);
      await loadAvailableAccounts();
      onConnect(address);
    } catch (err: any) {
      setError(err.message || "Error al conectar con MetaMask");
      console.error("Error connecting wallet:", err);
    } finally {
      setIsConnecting(false);
    }
  };

  const handleAccountChange = async (selectedAccount: string) => {
    setIsConnecting(true);
    setError(null);

    try {
      if (!window.ethereum) {
        throw new Error("MetaMask no disponible");
      }

      await window.ethereum.request({
        method: "wallet_switchEthereumChain",
        params: [{ chainId: "0x1" }],
      });

      const accounts = await window.ethereum.request({
        method: "eth_requestAccounts",
      });

      setAccount(selectedAccount);
      await initializeSignerFromExistingAccount();
      onConnect(selectedAccount);
    } catch (err: any) {
      setError(err.message || "Error al cambiar de cuenta");
      console.error("Error switching account:", err);
    } finally {
      setIsConnecting(false);
    }
  };

  const handleReconnect = async () => {
    setIsConnecting(true);
    setError(null);

    try {
      const address = await reconnectWallet();
      setAccount(address);
      onConnect(address);
    } catch (err: any) {
      setError(err.message || "Error al reconectar con MetaMask");
      console.error("Error reconnecting wallet:", err);
    } finally {
      setIsConnecting(false);
    }
  };

  const handleDisconnect = () => {
    setAccount(null);
    setError(null);
    onConnect("");
  };

  const truncateAddress = (address: string) =>
    `${address.slice(0, 6)}...${address.slice(-4)}`;

  return (
    <Card className="border border-border shadow-sm" style={{ backgroundColor: '#9d6dd4' }}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-foreground font-semibold">
          <Wallet className="h-5 w-5 text-primary" />
          Conexión de Wallet
        </CardTitle>
        <CardDescription className="text-muted-foreground text-sm">
          Conectá tu wallet de MetaMask para gestionar matrículas
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-4">
        {!isMetaMaskInstalled() && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              MetaMask no está instalado. Por favor instalalo para continuar.
            </AlertDescription>
          </Alert>
        )}

        {error && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {account ? (
          <div className="space-y-4">
            <div className="space-y-3 bg-accent/10 dark:bg-accent/20 p-4 rounded-lg border border-accent/30">
              <div className="text-sm font-medium text-accent">
                Wallet conectada correctamente
              </div>
              {availableAccounts.length > 1 && (
                <div className="space-y-2">
                  <label className="text-xs font-medium text-foreground">
                    Cambiar cuenta:
                  </label>
                  <Select value={account} onValueChange={handleAccountChange}>
                    <SelectTrigger className="w-full border-border focus:ring-primary" data-testid="select-account">
                      <SelectValue placeholder="Selecciona una cuenta..." />
                    </SelectTrigger>
                    <SelectContent>
                      {availableAccounts.map((acc) => (
                        <SelectItem key={acc} value={acc} data-testid={`option-account-${acc}`}>
                          {truncateAddress(acc)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}
              <div
                className="font-mono text-sm bg-muted p-3 rounded-lg border border-border"
                data-testid="text-wallet-address"
              >
                {truncateAddress(account)}
              </div>
              <div className="text-xs text-muted-foreground">
                Dirección completa: <span className="font-mono break-all text-foreground">{account}</span>
              </div>
            </div>

            {/* Mostrar direcciones de contratos */}
            <div className="space-y-3 border-t border-border pt-4">
              <div className="text-sm font-semibold text-foreground flex items-center gap-2">
                <Link2 className="h-4 w-4 text-primary" />
                Direcciones de Contratos
              </div>

              <div className="space-y-2">
                <div className="text-xs font-medium text-foreground">
                  License NFT:
                </div>
                <div
                  className="font-mono text-xs bg-muted p-2 rounded-lg border border-border break-all hover:bg-muted/80 cursor-pointer transition"
                  title="Click para copiar"
                  onClick={() => {
                    navigator.clipboard.writeText(CONTRACT_ADDRESS);
                  }}
                  data-testid="text-nft-address"
                >
                  {CONTRACT_ADDRESS}
                </div>
              </div>

              <div className="space-y-2">
                <div className="text-xs font-medium text-foreground">
                  Controller/Registry:
                </div>
                <div
                  className="font-mono text-xs bg-muted p-2 rounded-lg border border-border break-all hover:bg-muted/80 cursor-pointer transition"
                  title="Click para copiar"
                  onClick={() => {
                    navigator.clipboard.writeText(CONTROLLER_ADDRESS);
                  }}
                  data-testid="text-controller-address"
                >
                  {CONTROLLER_ADDRESS}
                </div>
              </div>
            </div>

            {/* Botones reconectar y desconectar */}
            <div className="flex gap-2 pt-2">
              <Button
                onClick={handleReconnect}
                disabled={isConnecting}
                variant="outline"
                className="flex-1 border-primary text-primary hover:bg-primary/10"
                data-testid="button-reconnect-wallet"
              >
                {isConnecting ? (
                  <>
                    <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                    Reconectando...
                  </>
                ) : (
                  <>
                    <RefreshCw className="mr-2 h-4 w-4" />
                    Reconectar
                  </>
                )}
              </Button>
              <Button
                onClick={handleDisconnect}
                variant="destructive"
                className="flex-1"
                data-testid="button-disconnect-wallet"
              >
                <LogOut className="mr-2 h-4 w-4" />
                Desconectar
              </Button>
            </div>
          </div>
        ) : (
          <Button
            onClick={handleConnect}
            disabled={isConnecting || !isMetaMaskInstalled()}
            className="w-full bg-primary hover:bg-primary text-primary-foreground font-semibold py-2 rounded-lg"
            data-testid="button-connect-wallet"
          >
            {isConnecting ? "Conectando..." : "Conectar MetaMask"}
          </Button>
        )}
      </CardContent>
    </Card>
  );
}
