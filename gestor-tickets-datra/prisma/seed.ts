import { PrismaClient, UserRole, ServiceContractName } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  // ======================================================
  // 1️⃣ USERS BASE (ROLES)
  // ======================================================

  const adminPassword = await bcrypt.hash('keyAdmin01', 10);
  const ingPassword = await bcrypt.hash('keyIng01', 10);
  const tecPassword = await bcrypt.hash('keyTec01', 10);

  await prisma.user.createMany({
    data: [
      {
        name: 'Admin Datra',
        email: 'admin@datra.mx',
        password: adminPassword,
        role: UserRole.ADMIN,
        active: true,
      },
      {
        name: 'Ingeniero Datra',
        email: 'ingeniero@datra.mx',
        password: ingPassword,
        role: UserRole.INGENIERO,
        active: true,
      },
      {
        name: 'Tecnico Datra',
        email: 'tecnico@datra.mx',
        password: tecPassword,
        role: UserRole.TECNICO,
        active: true,
      },
    ],
    skipDuplicates: true,
  });

  console.log('✅ Usuarios base creados');

  // ======================================================
  // 2️⃣ CLIENTE TÉCNICO NMS (OBLIGATORIO)
  // ======================================================

  await prisma.client.upsert({
    where: { rfc: 'NMS' },
    create: {
      rfc: 'NMS',
      clientNumber: 'NMS-000',
      companyName: 'Network Monitoring System',
      businessName: 'LibreNMS',
      location: 'SYSTEM',
      active: true,
    },
    update: {
      active: true,
    },
  });

  console.log('✅ Cliente técnico NMS listo');

  // ======================================================
  // 3️⃣ CONTRATO TÉCNICO ACTIVO PARA NMS (CRÍTICO)
  // ======================================================

  const existingNmsContract = await prisma.serviceContract.findFirst({
    where: {
      clientRfc: 'NMS',
      active: true,
    },
  });

  if (!existingNmsContract) {
    await prisma.serviceContract.create({
      data: {
        clientRfc: 'NMS',
        name: ServiceContractName.INTERNET_DEDICADO_100_MB,
        priorityLevel: 1,
        slaHours: 4,
        active: true,
      },
    });

    console.log('✅ Contrato técnico NMS creado');
  } else {
    console.log('ℹ️ Contrato técnico NMS ya existente');
  }

  // ======================================================
  // 4️⃣ CLIENTES TÉCNICOS DE PRUEBA (NO PRODUCTIVOS)
  // ======================================================

  // ---------- Cliente técnico A ----------
  await prisma.client.upsert({
    where: { rfc: 'TESTRFC001' },
    create: {
      rfc: 'TESTRFC001',
      clientNumber: 'TEST-001',
      companyName: 'Cliente Técnico A',
      businessName: 'Cliente Pruebas A',
      location: 'LAB',
      active: true,
    },
    update: {
      active: true,
    },
  });

  await prisma.serviceContract.upsert({
    where: {
      id:
        (
          await prisma.serviceContract.findFirst({
            where: {
              clientRfc: 'TESTRFC001',
              name: ServiceContractName.INTERNET_COMPARTIDO_100_MB,
            },
          })
        )?.id ?? 0,
    },
    create: {
      clientRfc: 'TESTRFC001',
      name: ServiceContractName.INTERNET_COMPARTIDO_100_MB,
      priorityLevel: 3,
      slaHours: 24,
      active: true,
    },
    update: {
      active: true,
    },
  });

  // ---------- Cliente técnico B ----------
  await prisma.client.upsert({
    where: { rfc: 'TESTRFC002' },
    create: {
      rfc: 'TESTRFC002',
      clientNumber: 'TEST-002',
      companyName: 'Cliente Técnico B',
      businessName: 'Cliente Pruebas B',
      location: 'LAB',
      active: true,
    },
    update: {
      active: true,
    },
  });

  await prisma.serviceContract.upsert({
    where: {
      id:
        (
          await prisma.serviceContract.findFirst({
            where: {
              clientRfc: 'TESTRFC002',
              name: ServiceContractName.ENLACE_PUNTO_A_PUNTO,
            },
          })
        )?.id ?? 0,
    },
    create: {
      clientRfc: 'TESTRFC002',
      name: ServiceContractName.ENLACE_PUNTO_A_PUNTO,
      priorityLevel: 2,
      slaHours: 12,
      active: true,
    },
    update: {
      active: true,
    },
  });

  console.log('✅ Clientes técnicos de prueba listos');

  console.log('🎯 Seed de producción COMPLETADO');
}

main()
  .catch((e) => {
    console.error('❌ Error en seed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
