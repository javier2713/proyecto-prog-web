import { useMemo, useState, useEffect } from 'react';
import { Formik, Form, Field, ErrorMessage, useFormikContext } from 'formik';
import * as Yup from 'yup';
import { Button, Spinner } from 'react-bootstrap';

import { searchClients } from '@/api/clients.api';
import { getServiceContractsByClient } from '@/api/service-contracts.api';

import type {
  CreateTicketDTO,
  UpdateTicketDTO,
} from '@/types/ticket-types/ticket.dto';

import type { ImpactLevel } from '@/types/enums';
import type { Client } from '@/types/clients-types/clients.types';
import type { ServiceContract } from '@/types/service-contract-types/service-contract.types';

import './TicketForm.css';

/* =============================
   Props
============================= */
interface TicketFormProps {
  mode: 'create' | 'edit';
  initialValues: CreateTicketDTO | UpdateTicketDTO;
  onSubmit: (
    values: CreateTicketDTO | UpdateTicketDTO,
  ) => Promise<void>;
  submitting?: boolean;
}

/* =============================
   Validación (1:1 con DTO)
============================= */
const buildSchema = (mode: 'create' | 'edit') =>
  Yup.object({
    clientRfc:
      mode === 'create'
        ? Yup.string().required('RFC obligatorio')
        : Yup.string().notRequired(),

    serviceContractId:
      mode === 'create'
        ? Yup.number()
            .required('Contrato obligatorio')
            .typeError('Contrato inválido')
        : Yup.number().notRequired(),

    requestedBy: Yup.string().nullable(),
    contactInfo: Yup.string().nullable(),

    impactLevel:
      mode === 'create'
        ? Yup.mixed<ImpactLevel>().required('Impacto obligatorio')
        : Yup.mixed<ImpactLevel>().notRequired(),

    problemDescription:
      mode === 'create'
        ? Yup.string().required('Describe el problema')
        : Yup.string().notRequired(),

    eventLocation: Yup.string().nullable(),
    estimatedStart: Yup.string().nullable(),

    initialFindings: Yup.string().nullable(),
    probableRootCause: Yup.string().nullable(),

    actionsTaken: Yup.string().nullable(),
    additionalNotes: Yup.string().nullable(),
    correctiveAction: Yup.boolean().nullable(),
  });

/* =============================
   Componente de Búsqueda RFC
============================= */
function RfcSearchField({ isEdit }: { isEdit: boolean }) {
  const { values, setFieldValue } = useFormikContext<CreateTicketDTO | UpdateTicketDTO>();
  const [searchResults, setSearchResults] = useState<Client[]>([]);
  const [contracts, setContracts] = useState<ServiceContract[]>([]);
  const [searching, setSearching] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);

  // Búsqueda de clientes mientras escribe
  useEffect(() => {
    const searchRfc = async () => {
      const query = values.clientRfc || '';
      
      if (isEdit || query.length < 1) {
        setSearchResults([]);
        setShowDropdown(false);
        return;
      }

      try {
        setSearching(true);
        const results = await searchClients(query);
        setSearchResults(results);
        setShowDropdown(results.length > 0);
      } catch {
        setSearchResults([]);
        setShowDropdown(false);
      } finally {
        setSearching(false);
      }
    };

    const timer = setTimeout(searchRfc, 300);
    return () => clearTimeout(timer);
  }, [values.clientRfc, isEdit]);

  // Cuando se selecciona un RFC del dropdown
  const handleRfcSelect = async (client: Client) => {
    setFieldValue('clientRfc', client.rfc);
    setShowDropdown(false);
    setSearchResults([]);

    try {
      const clientContracts = await getServiceContractsByClient(client.rfc);
      setContracts(clientContracts.filter(c => c.active));
      
      // Si solo hay 1 contrato, seleccionarlo automáticamente
      if (clientContracts.length === 1) {
        setFieldValue('serviceContractId', clientContracts[0].id);
      } else {
        setFieldValue('serviceContractId', '');
      }
    } catch {
      setContracts([]);
    }
  };

  return (
    <>
      <div className="col-md-6 mb-3" style={{ position: 'relative' }}>
        <label className="form-label">RFC del cliente</label>
        
        {/* Input con autocompletado */}
        <Field
          name="clientRfc"
          className="form-control"
          disabled={isEdit}
          autoComplete="off"
          placeholder="Escriba el RFC para buscar..."
          style={{ textTransform: 'uppercase' }}
        />
        
        <ErrorMessage
          name="clientRfc"
          component="div"
          className="text-danger small"
        />

        {/* Dropdown con resultados */}
        {!isEdit && showDropdown && searchResults.length > 0 && (
          <div
            style={{
              position: 'absolute',
              top: '100%',
              left: '15px',
              right: '15px',
              zIndex: 1000,
              backgroundColor: 'white',
              border: '1px solid #dee2e6',
              borderRadius: '0.375rem',
              marginTop: '4px',
              maxHeight: '250px',
              overflowY: 'auto',
              boxShadow: '0 0.5rem 1rem rgba(0,0,0,0.15)',
            }}
          >
            {searchResults.map((client) => (
              <div
                key={client.rfc}
                onClick={() => handleRfcSelect(client)}
                style={{
                  padding: '0.75rem 1rem',
                  cursor: 'pointer',
                  borderBottom: '1px solid #f1f3f5',
                  transition: 'background-color 0.15s ease',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = '#f8f9fa';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = 'white';
                }}
              >
                <div style={{ fontWeight: 600, color: '#2563eb' }}>
                  {client.rfc}
                </div>
                <div style={{ fontSize: '0.875rem', color: '#6c757d' }}>
                  {client.companyName || client.businessName}
                </div>
              </div>
            ))}
          </div>
        )}

        {searching && (
          <div className="text-muted small mt-1">
            <Spinner size="sm" /> Buscando...
          </div>
        )}
      </div>

      <div className="col-md-6 mb-3">
        <label className="form-label">Contrato de servicio</label>
        <Field
          as="select"
          name="serviceContractId"
          className="form-control"
          disabled={isEdit || contracts.length === 0}
        >
          <option value="">
            {contracts.length === 0 ? 'Seleccione RFC primero' : 'Seleccionar contrato'}
          </option>
          {contracts.map((contract) => (
            <option key={contract.id} value={contract.id}>
              {contract.name.replace(/_/g, ' ')} (Prioridad: {contract.priorityLevel})
            </option>
          ))}
        </Field>
        <ErrorMessage
          name="serviceContractId"
          component="div"
          className="text-danger small"
        />
      </div>
    </>
  );
}

/* =============================
   Componente
============================= */
export default function TicketForm({
  mode,
  initialValues,
  onSubmit,
  submitting = false,
}: TicketFormProps) {
  const validationSchema = useMemo(
    () => buildSchema(mode),
    [mode],
  );

  const isEdit = mode === 'edit';

  return (
    <Formik<CreateTicketDTO | UpdateTicketDTO>
      initialValues={initialValues}
      validationSchema={validationSchema}
      enableReinitialize
      onSubmit={async (values, helpers) => {
        await onSubmit(values);
        helpers.setSubmitting(false);
      }}
    >
      {() => (
        <Form noValidate className="ticket-form">
          {/* =============================
              Información general
          ============================== */}
          <h5 className="form-section">INFORMACIÓN GENERAL</h5>

          <div className="row">
            <div className="col-md-6 mb-3">
              <label className="form-label">Solicitante</label>
              <Field
                name="requestedBy"
                className="form-control"
              />
            </div>

            <div className="col-md-6 mb-3">
              <label className="form-label">Contacto</label>
              <Field
                name="contactInfo"
                className="form-control"
              />
            </div>
          </div>

          {/* =============================
              Cliente / Servicio
          ============================== */}
          <h5 className="form-section">Cliente y servicio</h5>

          <div className="row">
            <RfcSearchField isEdit={isEdit} />
          </div>

          {/* =============================
              Incidente
          ============================== */}
          <h5 className="form-section">Incidente</h5>

          <div className="mb-3">
            <label className="form-label">Nivel de impacto</label>
            <Field
              as="select"
              name="impactLevel"
              className="form-control"
              disabled={isEdit}
            >
              <option value="">Seleccionar</option>
              <option value="LOW">Bajo</option>
              <option value="MEDIUM">Medio</option>
              <option value="HIGH">Alto</option>
              <option value="CRITICAL">Crítico</option>
              <option value="INFO">Informativo</option>
            </Field>
            <ErrorMessage
              name="impactLevel"
              component="div"
              className="text-danger small"
            />
          </div>

          <div className="mb-3">
            <label className="form-label">Ubicación del evento</label>
            <Field
              name="eventLocation"
              as="textarea"
              rows={2}
              className="form-control"
            />
          </div>

          <div className="mb-3">
            <label className="form-label">Descripción del problema</label>
            <Field
              name="problemDescription"
              as="textarea"
              rows={4}
              className="form-control"
              readOnly={isEdit}
              disabled={isEdit}
            />
            <ErrorMessage
              name="problemDescription"
              component="div"
              className="text-danger small"
            />
          </div>

          {/* =============================
              Diagnóstico
          ============================== */}
          {isEdit && (
            <>
              <h5 className="form-section">Diagnóstico</h5>

              <div className="mb-3">
                <label className="form-label">Hallazgos iniciales</label>
                <Field
                  name="initialFindings"
                  as="textarea"
                  rows={3}
                  className="form-control"
                />
              </div>

              <div className="mb-3">
                <label className="form-label">Causa raíz probable</label>
                <Field
                  name="probableRootCause"
                  as="textarea"
                  rows={3}
                  className="form-control"
                />
              </div>

              {/* =============================
                  Cierre
              ============================== */}
              <h5 className="form-section">Cierre</h5>

              <div className="mb-3">
                <label className="form-label">Acciones realizadas</label>
                <Field
                  name="actionsTaken"
                  as="textarea"
                  rows={3}
                  className="form-control"
                />
              </div>

              <div className="mb-3">
                <label className="form-label">Notas adicionales</label>
                <Field
                  name="additionalNotes"
                  as="textarea"
                  rows={3}
                  className="form-control"
                />
              </div>

              <div className="form-check mb-4">
                <Field
                  type="checkbox"
                  name="correctiveAction"
                  className="form-check-input"
                />
                <label className="form-check-label">
                  Acción correctiva aplicada
                </label>
              </div>
            </>
          )}

          {/* =============================
              Acciones
          ============================== */}
          <div className="form-actions">
            <Button type="submit" disabled={submitting}>
              {submitting ? <Spinner size="sm" /> : 'Guardar'}
            </Button>
          </div>
        </Form>
      )}
    </Formik>
  );
}
