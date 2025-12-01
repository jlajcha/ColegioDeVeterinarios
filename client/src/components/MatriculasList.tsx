import { useState, useEffect } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ListChecks, Loader2, CheckCircle2, XCircle } from "lucide-react";
import { loadMatriculas } from "@/lib/storage";
import { Matricula } from "@shared/schema";
import { checkMatriculaStatus } from "@/lib/contract";
import { getProvider } from "@/lib/web3";

interface MatriculaWithStatus extends Matricula {
  isValid?: boolean;
  statusLoading?: boolean;
}

export default function MatriculasList() {
  const [matriculas, setMatriculas] = useState<MatriculaWithStatus[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadFromLocalStorage();
  }, []);

  const loadFromLocalStorage = async () => {
    try {
      setLoading(true);
      const stored = loadMatriculas();
      const withStatus = stored.map(m => ({ ...m, statusLoading: true }));
      setMatriculas(withStatus);
      
      // Cargar estado de validez para cada matrícula
      const provider = getProvider();
      if (provider) {
        for (const mat of withStatus) {
          try {
            const isValid = await checkMatriculaStatus(provider, mat.tokenId);
            setMatriculas(prev => 
              prev.map(m => m.id === mat.id ? { ...m, isValid, statusLoading: false } : m)
            );
          } catch (err) {
            console.error(`Error checking status for token ${mat.tokenId}:`, err);
            setMatriculas(prev => 
              prev.map(m => m.id === mat.id ? { ...m, statusLoading: false } : m)
            );
          }
        }
      }
    } catch (err) {
      console.error("Error cargando registros:", err);
    } finally {
      setLoading(false);
    }
  };

  const truncateAddress = (address: string) =>
    `${address.slice(0, 8)}...${address.slice(-6)}`;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <ListChecks className="h-5 w-5" />
          Registro de Matrículas
        </CardTitle>
        <CardDescription>
          Matrículas almacenadas localmente
        </CardDescription>
      </CardHeader>

      <CardContent>
        {loading && matriculas.length === 0 && (
          <div className="text-center py-6 text-muted-foreground">
            Cargando matrículas...
          </div>
        )}

        {!loading && matriculas.length === 0 && (
          <div className="text-center py-8 text-muted-foreground">
            No hay matrículas registradas
          </div>
        )}

        {matriculas.length > 0 && (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Nº Matrícula</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Wallet</TableHead>
                  <TableHead>Vencimiento</TableHead>
                  <TableHead>Token ID</TableHead>
                  <TableHead>Estado</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {matriculas.map((m) => (
                  <TableRow key={m.id}>
                    <TableCell className="font-mono">{m.numeroMatricula}</TableCell>
                    <TableCell className="text-sm">{m.email}</TableCell>
                    <TableCell
                      title={m.walletAddress}
                      className="font-mono text-sm"
                    >
                      {truncateAddress(m.walletAddress)}
                    </TableCell>
                    <TableCell className="text-sm">
                      {new Date(m.expiryDate).toLocaleDateString("es-AR")}
                    </TableCell>
                    <TableCell className="font-mono text-sm">{m.tokenId}</TableCell>
                    <TableCell>
                      {m.statusLoading ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : m.isValid !== undefined ? (
                        m.isValid ? (
                          <div className="flex items-center gap-1 text-green-600 dark:text-green-400">
                            <CheckCircle2 className="h-4 w-4" />
                            <span className="text-xs">Válida</span>
                          </div>
                        ) : (
                          <div className="flex items-center gap-1 text-red-600 dark:text-red-400">
                            <XCircle className="h-4 w-4" />
                            <span className="text-xs">Revocada</span>
                          </div>
                        )
                      ) : (
                        <span className="text-xs text-muted-foreground">—</span>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
