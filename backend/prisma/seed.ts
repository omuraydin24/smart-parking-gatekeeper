import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

type SeedApartment = {
  block: string;
  flatNumber: string;
  residentName: string;
  phone: string;
  vehicles: Array<{ plateNumber: string; brandModel: string; isInside?: boolean }>;
};

/**
 * Why seed: migrate creates empty tables; Swagger/manual testing need realistic
 * apartment↔vehicle graphs (especially 2 cars / flat for the upcoming quota rule).
 */
const apartments: SeedApartment[] = [
  {
    block: 'A',
    flatNumber: '1',
    residentName: 'Ayşe Yılmaz',
    phone: '+905551010101',
    vehicles: [
      { plateNumber: '34 ABC 101', brandModel: 'Toyota Corolla', isInside: true },
      { plateNumber: '34 ABC 102', brandModel: 'Honda Civic' },
    ],
  },
  {
    block: 'A',
    flatNumber: '2',
    residentName: 'Mehmet Demir',
    phone: '+905551010202',
    vehicles: [
      { plateNumber: '34 DEF 201', brandModel: 'Volkswagen Golf' },
      { plateNumber: '34 DEF 202', brandModel: 'Renault Clio' },
    ],
  },
  {
    block: 'B',
    flatNumber: '5',
    residentName: 'Elif Kaya',
    phone: '+905552020505',
    vehicles: [
      { plateNumber: '06 GHI 505', brandModel: 'Ford Focus', isInside: true },
      { plateNumber: '06 GHI 506', brandModel: 'Fiat Egea' },
    ],
  },
  {
    block: 'B',
    flatNumber: '8',
    residentName: 'Can Öztürk',
    phone: '+905552020808',
    vehicles: [
      { plateNumber: '35 JKL 808', brandModel: 'Hyundai i20' },
      { plateNumber: '35 JKL 809', brandModel: 'Peugeot 208' },
    ],
  },
  {
    block: 'C',
    flatNumber: '12',
    residentName: 'Zeynep Arslan',
    phone: '+905553031212',
    vehicles: [
      { plateNumber: '16 MNO 121', brandModel: 'Tesla Model 3' },
      { plateNumber: '16 MNO 122', brandModel: 'BMW 320i', isInside: true },
    ],
  },
];

async function main() {
  // Idempotent re-seed for local resets (GateEvent/Violation empty in Phase 2).
  await prisma.violation.deleteMany();
  await prisma.gateEvent.deleteMany();
  await prisma.vehicle.deleteMany();
  await prisma.apartment.deleteMany();

  for (const apt of apartments) {
    await prisma.apartment.create({
      data: {
        block: apt.block,
        flatNumber: apt.flatNumber,
        residentName: apt.residentName,
        phone: apt.phone,
        vehicles: {
          create: apt.vehicles.map((vehicle) => ({
            plateNumber: vehicle.plateNumber,
            brandModel: vehicle.brandModel,
            isInside: vehicle.isInside ?? false,
          })),
        },
      },
    });
  }

  const [apartmentCount, vehicleCount] = await Promise.all([
    prisma.apartment.count(),
    prisma.vehicle.count(),
  ]);

  console.log(`Seeded ${apartmentCount} apartments and ${vehicleCount} vehicles.`);
}

main()
  .catch((error: unknown) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
