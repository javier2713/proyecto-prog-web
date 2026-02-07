import { Container, Row, Col } from 'react-bootstrap';
import { CSVUploadCard } from '@/components/AdminImport/CSVUploadCard/CSVUploadCard';
//import { ImportSummaryCard } from '@/components/AdminImport/ImportSummaryCard/ImportSummaryCard';
import { useImportClientsCsv } from '@/hooks/useImportClientsCsv';

export default function AdminImportClientsPage() {
  const {
    upload,
    loading,
  //result,
    error,
    reset,
  } = useImportClientsCsv();

  return (
    <Container fluid className="py-4">
      <Row className="mb-4">
        <Col>
          <h3>Importación masiva de clientes</h3>
          <p className="text-muted">
            Importa clientes y contratos de servicio desde un CSV oficial.
          </p>
        </Col>
      </Row>

      <Row>
        <Col md={6}>
          <CSVUploadCard
            onUpload={upload}
            loading={loading}
            onReset={reset}
            error={error}
          />
        </Col>

        {/*<Col md={6}>
          <ImportSummaryCard
            loading={loading}
            result={result}
            error={error}
          />
        </Col>*/}
      </Row>
    </Container>
  );
}
