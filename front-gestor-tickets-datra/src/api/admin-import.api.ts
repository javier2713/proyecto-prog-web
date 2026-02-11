import { api } from '@/lib/axios';
import type { ImportClientsResult } from '@/hooks/useImportClientsCsv';

export async function importClientsCsv(
  file: File,
): Promise<ImportClientsResult> {
  const formData = new FormData();
  formData.append('file', file);

  const response = await api.post(
    '/admin/import-clients',
    formData,
  );

  return response.data;
}
