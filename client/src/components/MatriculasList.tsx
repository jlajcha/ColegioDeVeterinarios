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
import { getAllRecords, checkMatriculaStatus } from "@/lib/contract";
import { getProvider } from "@/lib/web3";

interface RecordWithStatus {
  tokenId: number;
  walletAddress: string;
  licenseNumber: number;
  expireDate: number;
  isValid?: boolean;
  statusLoading?: boolean;
}

export default function MatriculasList() {
  const [matriculas, setMatriculas] = useState<RecordWithStatus[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadFromController();
  }, []);

  const loadFromController = async () => {
    try {
      setLoading(true);
      const provider = getProvider();
      if (!provider) {
        console.error("No provider available");
        return;
      }

      // Obtener todos los registros del Controller
      const records = await getAllRecords(provider);
      console.log("Raw records from Controller:", records);
      console.log("First record:", records[0]);
      
      const withStatus = records.map((r: any) => {
        console.log("Mapping record:", r);
        return {
          tokenId: Number(r[0] || r.tokenId),
          walletAddress: r[1] || r.walletAddress,
          licenseNumber: Number(r[2] || r.licenseNumber),
          expireDate: Number(r[3] || r.expireDate),
          statusLoading: true,
        };
      });
      setMatriculas(withStatus);

      // Cargar estado de validez para cada matrícula
      for (let i = 0; i < withStatus.length; i++) {
        const mat = withStatus[i];
        try {
          const isValid = await checkMatriculaStatus(provider, mat.tokenId.toString());
          setMatriculas(prev => {
            const updated = [...prev];
            if (i < updated.length) {
              updated[i] = { ...updated[i], isValid, statusLoading: false };
            }
            return updated;
          });
        } catch (err) {
          console.error(`Error checking status for token ${mat.tokenId}:`, err);
          setMatriculas(prev => {
            const updated = [...prev];
            if (i < updated.length) {
              updated[i] = { ...updated[i], statusLoading: false };
            }
            return updated;
          });
        }
      }
    } catch (err) {
      console.error("Error cargando registros del Controller:", err);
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
          Matrículas registradas en el Controller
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
                  <TableHead>Token ID</TableHead>
                  <TableHead>Nº Matrícula</TableHead>
                  <TableHead>Vencimiento</TableHead>
                  <TableHead>Wallet</TableHead>
                  <TableHead>Estado</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {matriculas.map((m) => (
                  <TableRow key={m.tokenId}>
                    <TableCell className="font-mono">{m.tokenId}</TableCell>
                    <TableCell className="font-mono">{m.licenseNumber}</TableCell>
                    <TableCell className="text-sm">
                      {new Date(m.expireDate * 1000).toLocaleDateString("es-AR")}
                    </TableCell>
                    <TableCell className="font-mono text-sm">{truncateAddress(m.walletAddress)}</TableCell>
                    <TableCell>
                      {m.statusLoading ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : m.isValid !== undefined ? (
                        m.isValid ? (
                          <div className="flex items-center gap-1 text-red-600 dark:text-red-400">
                            <XCircle className="h-4 w-4" />
                            <span className="text-xs">Revocada</span>
                          </div>
                        ) : (
                          <div className="flex items-center gap-1 text-green-600 dark:text-green-400">
                            <CheckCircle2 className="h-4 w-4" />
                            <span className="text-xs">Válida</span>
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
