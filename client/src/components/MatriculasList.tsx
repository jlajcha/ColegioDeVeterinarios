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
import { getMatriculaDataForTokenId } from "@/lib/storage";

interface RecordWithStatus {
  tokenId: number;
  licenseNumber: number;
  expireDate: number;
  isValid: boolean;
  wallet?: string;
  email?: string;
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
      const matriculasList = records.map((r: any) => {
        const tokenId = String(Number(r[0]));
        const matriculaData = getMatriculaDataForTokenId(tokenId);
        return {
          tokenId: Number(r[0]),
          licenseNumber: Number(r[1]),
          expireDate: Number(r[2]),
          isValid: r[3],
          wallet: matriculaData?.wallet,
          email: matriculaData?.email,
        };
      });
      setMatriculas(matriculasList);
    } catch (err) {
      console.error("Error cargando registros del Controller:", err);
    } finally {
      setLoading(false);
    }
  };

  const truncateAddress = (address: string) =>
    `${address.slice(0, 8)}...${address.slice(-6)}`;

  const formatDate = (dateUint: number): string => {
    // Si es mayor a 1000000000, es un timestamp Unix (segundos desde 1970)
    if (dateUint > 1000000000) {
      const date = new Date(dateUint * 1000);
      const day = String(date.getDate()).padStart(2, "0");
      const month = String(date.getMonth() + 1).padStart(2, "0");
      const year = date.getFullYear();
      return `${day}/${month}/${year}`;
    } else {
      // Si es menor, es formato YYYYMMDD
      const dateStr = String(dateUint).padStart(8, "0");
      const year = dateStr.slice(0, 4);
      const month = dateStr.slice(4, 6);
      const day = dateStr.slice(6, 8);
      return `${day}/${month}/${year}`;
    }
  };

  return (
    <Card className="border border-border shadow-sm" style={{ backgroundColor: '#64748b' }}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-foreground font-semibold">
          <ListChecks className="h-5 w-5 text-primary" />
          Registro de Matrículas
        </CardTitle>
        <CardDescription className="text-muted-foreground text-sm">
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
                  <TableHead>Estado</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Wallet</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {matriculas.map((m) => (
                  <TableRow key={m.tokenId}>
                    <TableCell className="font-mono">{m.tokenId}</TableCell>
                    <TableCell className="font-mono">{m.licenseNumber}</TableCell>
                    <TableCell className="text-sm">
                      {formatDate(m.expireDate)}
                    </TableCell>
                    <TableCell>
                      {m.isValid ? (
                        <div className="flex items-center gap-1 text-red-600 dark:text-red-400">
                          <XCircle className="h-4 w-4" />
                          <span className="text-xs">Revocada</span>
                        </div>
                      ) : (
                        <div className="flex items-center gap-1 text-green-600 dark:text-green-400">
                          <CheckCircle2 className="h-4 w-4" />
                          <span className="text-xs">Válida</span>
                        </div>
                      )}
                    </TableCell>
                    <TableCell className="text-sm">
                      {m.email ? m.email : "-"}
                    </TableCell>
                    <TableCell className="font-mono text-xs">
                      {m.wallet ? truncateAddress(m.wallet) : "-"}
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
