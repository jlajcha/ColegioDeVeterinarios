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
import { ListChecks } from "lucide-react";
import { loadMatriculas } from "@/lib/storage";
import { Matricula } from "@shared/schema";

export default function MatriculasList() {
  const [matriculas, setMatriculas] = useState<Matricula[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadFromLocalStorage();
  }, []);

  const loadFromLocalStorage = () => {
    try {
      setLoading(true);
      const stored = loadMatriculas();
      setMatriculas(stored);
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
                  <TableHead>CUIT</TableHead>
                  <TableHead>Wallet</TableHead>
                  <TableHead>Token ID</TableHead>
                  <TableHead>Fecha</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {matriculas.map((m) => (
                  <TableRow key={m.id}>
                    <TableCell>{m.cuit}</TableCell>
                    <TableCell
                      title={m.walletAddress}
                      className="font-mono text-sm"
                    >
                      {truncateAddress(m.walletAddress)}
                    </TableCell>
                    <TableCell className="font-mono">{m.tokenId}</TableCell>
                    <TableCell className="text-sm">
                      {new Date(m.createdAt).toLocaleString("es-AR")}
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
