import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import ConnectWallet from "@/components/ConnectWallet";
import MintMatricula from "@/components/MintMatricula";
import RevokeMatricula from "@/components/RevokeMatricula";
import CheckMatricula from "@/components/CheckMatricula";
import MatriculasList from "@/components/MatriculasList";

export default function Home() {
  const [connectedAccount, setConnectedAccount] = useState<string | null>(null);

  const handleWalletConnect = (address: string) => {
    setConnectedAccount(address);
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto py-8 px-4 max-w-4xl">
        <div className="mb-8">
          <h1 className="text-3xl font-semibold mb-2">
            Gestión de Matrículas Veterinarias
          </h1>
          <p className="text-muted-foreground">
            Sistema de administración de matrículas NFT en blockchain
          </p>
        </div>

        <div className="space-y-6">
          <ConnectWallet onConnect={handleWalletConnect} />

          <Tabs defaultValue="mint" className="w-full">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="mint" data-testid="tab-mint">
                Emitir
              </TabsTrigger>
              <TabsTrigger value="revoke" data-testid="tab-revoke">
                Revocar
              </TabsTrigger>
              <TabsTrigger value="check" data-testid="tab-check">
                Verificar
              </TabsTrigger>
              <TabsTrigger value="list" data-testid="tab-list">
                Registro
              </TabsTrigger>
            </TabsList>

            <TabsContent value="mint" className="mt-6">
              <MintMatricula isConnected={!!connectedAccount} />
            </TabsContent>

            <TabsContent value="revoke" className="mt-6">
              <RevokeMatricula isConnected={!!connectedAccount} />
            </TabsContent>

            <TabsContent value="check" className="mt-6">
              <CheckMatricula isConnected={!!connectedAccount} />
            </TabsContent>

            <TabsContent value="list" className="mt-6">
              <MatriculasList />
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}
