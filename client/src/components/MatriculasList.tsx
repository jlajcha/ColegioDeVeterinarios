import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { getMatriculas } from "@/lib/storage";
import { Matricula } from "@shared/schema";
import { ListChecks } from "lucide-react";

export default function MatriculasList() {
  const [matriculas, setMatriculas] = useState<Matricula[]>([]);

  useEffect(() => {
    loadMatriculas();
    
    const interval = setInterval(loadMatriculas, 2000);
    return () => clearInterval(interval);
  }, []);

  const loadMatriculas = () => {
    const data = getMatriculas();
    setMatriculas(data);
  };

  const truncateAddress = (address: string) => {
    return `${address.slice(0, 8)}...${address.slice(-6)}`;
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("es-AR", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <ListChecks className="h-5 w-5" />
          Registro de Matrículas
        </CardTitle>
        <CardDescription>
          Listado de todas las matrículas emitidas almacenadas localmente
        </CardDescription>
      </CardHeader>
      <CardContent>
        {matriculas.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground" data-testid="text-no-matriculas">
            No hay matrículas registradas
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead data-testid="header-cuit">CUIT</TableHead>
                  <TableHead data-testid="header-wallet">Wallet</TableHead>
                  <TableHead data-testid="header-token-id">Token ID</TableHead>
                  <TableHead data-testid="header-date">Fecha</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {matriculas.map((matricula) => (
                  <TableRow key={matricula.id} data-testid={`row-matricula-${matricula.id}`}>
                    <TableCell className="font-medium" data-testid={`cell-cuit-${matricula.id}`}>
                      {matricula.cuit}
                    </TableCell>
                    <TableCell
                      className="font-mono text-sm"
                      title={matricula.walletAddress}
                      data-testid={`cell-wallet-${matricula.id}`}
                    >
                      {truncateAddress(matricula.walletAddress)}
                    </TableCell>
                    <TableCell className="font-mono" data-testid={`cell-token-${matricula.id}`}>
                      {matricula.tokenId}
                    </TableCell>
                    <TableCell className="text-sm" data-testid={`cell-date-${matricula.id}`}>
                      {formatDate(matricula.createdAt)}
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
