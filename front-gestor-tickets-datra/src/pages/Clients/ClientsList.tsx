import { useEffect, useMemo, useState } from 'react';
import {
  Table,
  Button,
  Spinner,
  Alert,
  Badge,
  Form,
  Card,
  Row,
  Col,
} from 'react-bootstrap';
import { useNavigate, useLocation } from 'react-router-dom';

import {
  getAllClients,
  activateClient,
  deactivateClient,
} from '@/api/clients.api';

import type { Client } from '@/types/clients-types/clients.types';
import { useAuth } from '@/auth/useAuth';
import { UserRole } from '@/types/enums';

import './ClientsList.css';
import clientesImg from '@/assets/clientes.png';

export default function ClientsList() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();

  const isAdmin = user?.role === UserRole.ADMIN;

  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [updatingRfc, setUpdatingRfc] = useState<string | null>(null);

  /* ===== Filters ===== */
  const [includeInactive, setIncludeInactive] = useState(false);
  const [search, setSearch] = useState('');

  /* =============================
     Load clients
  ============================= */
  const loadClients = async () => {
    try {
      setLoading(true);
      setError(null);

      const data = await getAllClients(
        isAdmin ? includeInactive : false,
      );

      setClients(data);
    } catch (err) {
      console.error('[ClientsList] loadClients error', err);
      setError('No fue posible cargar los clientes');
      setClients([]);
    } finally {
      setLoading(false);
    }
  };

  /* =============================
     Effects
     - carga inicial
     - refresco automático tras import
  ============================= */
  useEffect(() => {
    if (!user) return;
    loadClients();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, includeInactive]);

  useEffect(() => {
    if (location.state?.refresh === true) {
      loadClients();
      navigate(location.pathname, { replace: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.state]);

  /* =============================
     Client filtering (UI only)
  ============================= */
  const filteredClients = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return clients;

    return clients.filter(c =>
      [
        c.rfc,
        c.companyName,
        c.businessName,
        c.clientNumber,
      ]
        .filter(Boolean)
        .some(value =>
          value!.toLowerCase().includes(q),
        ),
    );
  }, [clients, search]);

  /* =============================
     Activate / Deactivate
  ============================= */
  const toggleClientStatus = async (client: Client) => {
    const confirmed = window.confirm(
      client.active
        ? `¿Desactivar al cliente ${client.rfc}?`
        : `¿Reactivar al cliente ${client.rfc}?`,
    );

    if (!confirmed) return;

    try {
      setUpdatingRfc(client.rfc);

      if (client.active) {
        await deactivateClient(client.rfc);
      } else {
        await activateClient(client.rfc);
      }

      await loadClients();
    } catch (err) {
      console.error('[ClientsList] toggle error', err);
      alert('No fue posible actualizar el estado del cliente');
    } finally {
      setUpdatingRfc(null);
    }
  };

  /* =============================
     Download CSV template
  ============================= 
  const downloadTemplate = () => {
    window.location.href =
      '/templates/clients_service_contracts.csv';
  };
*/
  return (
    <div className="clients-list">
      {/* ======================
          TITLE
      ====================== */}
      <div className="d-flex align-items-center gap-2 mb-4">
        <h2 className="mb-0">Clientes</h2>
        <img
          src={clientesImg}
          alt="Clientes"
          className="clients-header-icon"
        />
      </div>

      <Card className="p-3 shadow-sm">
        {/* ======================
            HEADER ACTIONS
        ====================== */}
        <div className="clients-header-actions">
          {isAdmin && (
            <div className="clients-actions">
              {/*<Button
                variant="outline-secondary"
                onClick={downloadTemplate}
              >
                Descargar plantilla CSV
              </Button>*/}

              <Button
                variant="outline-primary"
                onClick={() =>
                  navigate('/admin/import-clients')
                }
              >
                Importar CSV
              </Button>

              <Button
                onClick={() =>
                  navigate('/clients/create')
                }
              >
                + Nuevo cliente
              </Button>
            </div>
          )}
        </div>

        {/* ======================
            FILTERS
        ====================== */}
        <Row className="mb-3">
          <Col md={6}>
            <Form.Control
              placeholder="Buscar por RFC, nombre o razón social"
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </Col>

          {isAdmin && (
            <Col
              md={6}
              className="d-flex align-items-center justify-content-end"
            >
              <Form.Check
                type="switch"
                label="Mostrar inactivos"
                checked={includeInactive}
                onChange={e =>
                  setIncludeInactive(e.target.checked)
                }
              />
            </Col>
          )}
        </Row>

        {/* ======================
            STATES
        ====================== */}
        {loading && (
          <div className="text-center py-4">
            <Spinner animation="border" />
          </div>
        )}

        {error && (
          <Alert variant="danger">{error}</Alert>
        )}

        {!loading &&
          !error &&
          filteredClients.length === 0 && (
            <Alert variant="warning">
              No hay clientes para mostrar
            </Alert>
          )}

        {!loading &&
          filteredClients.length > 0 && (
            <Table hover responsive>
              <thead>
                <tr>
                  <th>RFC</th>
                  <th>Cliente</th>
                  <th>Ubicación</th>
                  <th>Estado</th>
                  <th />
                </tr>
              </thead>

              <tbody>
                {filteredClients.map(client => (
                  <tr
                    key={client.rfc}
                    className="client-row"
                    onClick={() =>
                      navigate(
                        `/clients/${client.rfc}`,
                      )
                    }
                  >
                    <td>{client.rfc}</td>

                    <td>
                      {client.companyName ||
                        client.businessName ||
                        '—'}
                    </td>

                    <td>
                      {client.location || '—'}
                    </td>

                    <td>
                      <Badge
                        bg={
                          client.active
                            ? 'success'
                            : 'secondary'
                        }
                      >
                        {client.active
                          ? 'Activo'
                          : 'Inactivo'}
                      </Badge>
                    </td>

                    <td className="text-end d-flex gap-2 justify-content-end">
                      <Button
                        size="sm"
                        variant="primary"
                        onClick={e => {
                          e.stopPropagation();
                          navigate(
                            `/clients/${client.rfc}`,
                          );
                        }}
                      >
                        Ver
                      </Button>

                      {isAdmin && (
                        <Button
                          size="sm"
                          variant={
                            client.active
                              ? 'danger'
                              : 'success'
                          }
                          disabled={
                            updatingRfc ===
                            client.rfc
                          }
                          onClick={e => {
                            e.stopPropagation();
                            toggleClientStatus(
                              client,
                            );
                          }}
                        >
                          {client.active
                            ? 'Desactivar'
                            : 'Activar'}
                        </Button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          )}
      </Card>
    </div>
  );
}
