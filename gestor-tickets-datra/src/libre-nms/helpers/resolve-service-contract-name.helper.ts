import { ServiceContractName } from '@prisma/client';

export function resolveServiceContractName(value: string): ServiceContractName {
  if (!(value in ServiceContractName)) {
    throw new Error(`Invalid service contract name: ${value}`);
  }

  return ServiceContractName[value as keyof typeof ServiceContractName];
}
