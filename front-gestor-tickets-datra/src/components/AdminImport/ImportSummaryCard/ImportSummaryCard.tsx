import { Card, Alert, Table, Spinner } from 'react-bootstrap';
import type { ImportClientsResult } from '@/hooks/useImportClientsCsv';

type Props = {
  loading: boolean;
  result: ImportClientsResult | null;
  error: string | null;
};

export function ImportSummaryCard({
  loading,
  result,
  error,
}: Props) {
  // =========================
  // Loading
  // =========================
  if (loading) {
    return (
      <Card>
        <Card.Body className="text-center py-4">
          <Spinner animation="border" />
        </Card.Body>
      </Card>
    );
  }

  // =========================
  // Request-level error
  // =========================
  if (error) {
    return (
      <Card>
        <Card.Body>
          <Alert variant="danger">{error}</Alert>
        </Card.Body>
      </Card>
    );
  }

  // =========================
  // Idle
  // =========================
  if (!result) {
    return (
      <Card>
        <Card.Body>
          <Alert variant="secondary">
            Aún no se ha realizado ninguna importación.
          </Alert>
        </Card.Body>
      </Card>
    );
  }

  // =========================
  // HARD GUARD (backend contract)
  // =========================
  if (!result || !result.summary) {
  return (
    <Card>
      <Card.Body>
        <Alert variant="danger">
          Respuesta inesperada del servidor.
          <br />
          Contacte a soporte o responsable técnico.
        </Alert>
      </Card.Body>
    </Card>
  );
}


  // =========================
  // Summary
  // =========================
  const {
    totalRows,
    validRows,
    invalidRows,
    clientsUpserted,
    serviceContractsUpserted,
  } = result.summary;

  const hasRowErrors = invalidRows > 0;

  return (
    <Card>
      <Card.Body>
        <Card.Title>Resultado de la importación</Card.Title>

        <Alert variant={hasRowErrors ? 'warning' : 'success'}>
          {hasRowErrors
            ? 'Importación completada con errores'
            : 'Importación completada correctamente'}
        </Alert>

        <Table size="sm">
          <tbody>
            <tr>
              <td>Total de filas</td>
              <td>{totalRows}</td>
            </tr>
            <tr>
              <td>Filas válidas</td>
              <td>{validRows}</td>
            </tr>
            <tr>
              <td>Filas inválidas</td>
              <td>{invalidRows}</td>
            </tr>
            <tr>
              <td>Clientes procesados</td>
              <td>{clientsUpserted}</td>
            </tr>
            <tr>
              <td>Contratos procesados</td>
              <td>{serviceContractsUpserted}</td>
            </tr>
          </tbody>
        </Table>

        {Array.isArray(result.errors) && result.errors.length > 0 && (
          <>
            <h6 className="mt-3">Errores detectados</h6>
            <Table size="sm" striped>
              <thead>
                <tr>
                  <th>Fila</th>
                  <th>Motivo</th>
                </tr>
              </thead>
              <tbody>
                {result.errors.map((e, i) => (
                  <tr key={i}>
                    <td>{e.row}</td>
                    <td>{e.reason}</td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </>
        )}
      </Card.Body>
    </Card>
  );
}
