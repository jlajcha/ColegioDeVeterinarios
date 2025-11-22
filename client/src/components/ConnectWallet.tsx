import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { connectWallet, getCurrentAccount, isMetaMaskInstalled } from "@/lib/web3";
import { Wallet, AlertCircle } from "lucide-react";

interface ConnectWalletProps {
  onConnect: (address: string) => void;
}

export default function ConnectWallet({ onConnect }: ConnectWalletProps) {
  const [account, setAccount] = useState<string | null>(null);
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
        window.ethereum.removeListener("accountsChanged", handleAccountsChanged);
      }
    };
  }, []);

  const checkConnection = async () => {
    const currentAccount = await getCurrentAccount();
    if (currentAccount) {
      setAccount(currentAccount);
      onConnect(currentAccount);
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

  const handleConnect = async () => {
    if (!isMetaMaskInstalled()) {
      setError("MetaMask no está instalado. Por favor instalá MetaMask para continuar.");
      return;
    }

    setIsConnecting(true);
    setError(null);

    try {
      const address = await connectWallet();
      setAccount(address);
      onConnect(address);
    } catch (err: any) {
      setError(err.message || "Error al conectar con MetaMask");
      console.error("Error connecting wallet:", err);
    } finally {
      setIsConnecting(false);
    }
  };

  const truncateAddress = (address: string) => {
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Wallet className="h-5 w-5" />
          Conexión de Wallet
        </CardTitle>
        <CardDescription>
          Conectá tu wallet de MetaMask para gestionar matrículas
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {!isMetaMaskInstalled() && (
          <Alert variant="destructive" data-testid="alert-metamask-not-found">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              MetaMask no está instalado. Por favor instalá la extensión de MetaMask en tu navegador.
            </AlertDescription>
          </Alert>
        )}

        {error && (
          <Alert variant="destructive" data-testid="alert-connection-error">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {account ? (
          <div className="space-y-2" data-testid="wallet-connected">
            <div className="text-sm text-muted-foreground">Wallet conectada:</div>
            <div className="font-mono text-sm bg-muted p-3 rounded-md" data-testid="text-wallet-address">
              {truncateAddress(account)}
            </div>
            <div className="text-xs text-muted-foreground">
              Dirección completa: <span className="font-mono">{account}</span>
            </div>
          </div>
        ) : (
          <Button
            onClick={handleConnect}
            disabled={isConnecting || !isMetaMaskInstalled()}
            className="w-full"
            data-testid="button-connect-wallet"
          >
            {isConnecting ? "Conectando..." : "Conectar MetaMask"}
          </Button>
        )}
      </CardContent>
    </Card>
  );
}
