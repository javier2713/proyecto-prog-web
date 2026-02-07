import { useState } from 'react';
import { Card, Button, Form, Alert } from 'react-bootstrap';

type Props = {
  onUpload: (file: File) => void;
  loading: boolean;
  onReset: () => void;
  error: string | null; // 👈 viene del hook
};

export function CSVUploadCard({
  onUpload,
  loading,
  onReset,
  error,
}: Props) {
  const [file, setFile] = useState<File | null>(null);
  const [submitted, setSubmitted] = useState(false);

  const handleFileChange = (
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    setFile(e.target.files?.[0] ?? null);
    setSubmitted(false);
  };

  const handleUpload = () => {
    if (!file) return;
    onUpload(file);
    setSubmitted(true);
  };

  const handleReset = () => {
    setFile(null);
    setSubmitted(false);
    onReset();
  };

  return (
    <Card>
      <Card.Body>
        <Card.Title>Subir archivo CSV</Card.Title>

        <Form.Group className="mb-3">
          <Form.Control
            type="file"
            accept=".csv"
            onChange={handleFileChange}
            disabled={loading}
          />
        </Form.Group>

        <div className="d-flex gap-2 mb-3">
          <Button
            disabled={!file || loading}
            onClick={handleUpload}
          >
            {loading ? 'Importando…' : 'Importar CSV'}
          </Button>

          <Button
            variant="outline-secondary"
            disabled={loading}
            onClick={handleReset}
          >
            Limpiar
          </Button>
        </div>

        {/* ❌ ERROR REAL DEL BACKEND (400) */}
        {error && !loading && (
          <Alert variant="danger" className="mb-0">
            {error}
          </Alert>
        )}

        {/* ✅ ÉXITO SOLO SI NO HUBO ERROR */}
        {submitted && !loading && !error && (
          <Alert variant="success" className="mb-0">
            Importación enviada correctamente.
            <br />
            Confirma la lista de clientes manualmente.
          </Alert>
        )}
      </Card.Body>
    </Card>
  );
}
