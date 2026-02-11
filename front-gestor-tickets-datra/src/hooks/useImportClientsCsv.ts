import { useState } from 'react';
import { importClientsCsv } from '@/api/admin-import.api';
import type { AxiosError } from 'axios';

export interface ImportClientsResult {
  summary: {
    totalRows: number;
    validRows: number;
    invalidRows: number;
    clientsUpserted: number;
    serviceContractsUpserted: number;
  };
  errors: {
    row: number;
    reason: string;
  }[];
}

type ImportState = 'idle' | 'loading' | 'done' | 'error';

export function useImportClientsCsv() {
  const [state, setState] = useState<ImportState>('idle');
  const [result, setResult] = useState<ImportClientsResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const upload = async (file: File) => {
    setState('loading');
    setError(null);
    setResult(null);

    try {
      // =========================
      // Backend SIEMPRE responde 200 con summary
      // =========================
      const res = await importClientsCsv(file);

      setResult(res as ImportClientsResult);
      setState('done');
    } catch (err) {
      const axiosError = err as AxiosError<any>;
      const data = axiosError.response?.data;

      // =========================
      // Backend respondió (edge case Axios)
      // =========================
      if (data?.summary && data?.errors) {
        setResult(data as ImportClientsResult);
        setState('done');
        return;
      }

      // =========================
      // ❌ Error REAL (red / auth / 500)
      // =========================
      setError(
        data?.message ??
          'No fue posible procesar el archivo CSV',
      );
      setState('error');
    }
  };

  const reset = () => {
    setState('idle');
    setResult(null);
    setError(null);
  };

  return {
    upload,
    reset,
    state,
    loading: state === 'loading',
    result,
    error,
  };
}
