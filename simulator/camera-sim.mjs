#!/usr/bin/env node
/**
 * Fake ALPR camera for local testing.
 * Sends the same X-Camera-Api-Key header a real camera would.
 *
 * Why a simulator: no ClearCam/ESP32 required while learning Guard + debounce + quota.
 */
import readline from 'node:readline/promises';
import { stdin as input, stdout as output } from 'node:process';

const BASE_URL = process.env.GATE_API_URL ?? 'http://localhost:3000';
const API_KEY = process.env.CAMERA_API_KEY ?? 'dev-camera-secret';

/** Seed-aligned scenarios (see backend/prisma/seed.ts). */
const SCENARIOS = [
  {
    id: '1',
    title: 'Unknown plate arrives at ENTRY',
    detail: '99 ZZZ 999 — expect DENIED_UNKNOWN, gate stays closed',
    plateNumber: '99 ZZZ 999',
    direction: 'ENTRY',
  },
  {
    id: '2',
    title: "Same apartment's 2nd car arrives at ENTRY",
    detail: '34 ABC 102 while 34 ABC 101 is already inside — expect DENIED_QUOTA',
    plateNumber: '34 ABC 102',
    direction: 'ENTRY',
  },
  {
    id: '3',
    title: 'Registered car arrives at ENTRY (empty apartment quota)',
    detail: '34 DEF 202 — expect ALLOWED + ENTRY relay OPEN (if A2 has no car inside)',
    plateNumber: '34 DEF 202',
    direction: 'ENTRY',
  },
  {
    id: '4',
    title: 'Registered car leaves at EXIT',
    detail: '34 DEF 202 — expect ALLOWED + EXIT relay OPEN',
    plateNumber: '34 DEF 202',
    direction: 'EXIT',
  },
  {
    id: '5',
    title: 'Suspected tailgating at EXIT',
    detail: '35 JKL 809 with isInside=false — expect EXIT_VIOLATION, gate still opens',
    plateNumber: '35 JKL 809',
    direction: 'EXIT',
  },
  {
    id: '6',
    title: 'Spam same plate (debounce demo)',
    detail: 'Fires 34 ABC 101 ENTRY three times quickly — 1st processed, rest debounced',
    plateNumber: '34 ABC 101',
    direction: 'ENTRY',
    repeat: 3,
  },
];

async function sendSighting(plateNumber, direction) {
  const response = await fetch(`${BASE_URL}/gate/webhook`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Camera-Api-Key': API_KEY,
    },
    body: JSON.stringify({ plateNumber, direction }),
  });

  const body = await response.json().catch(() => ({}));
  return { status: response.status, body };
}

function printMenu() {
  console.log('\n=== ALPR Camera Simulator ===');
  console.log(`API: ${BASE_URL}/gate/webhook`);
  console.log(`Key: ${API_KEY.slice(0, 4)}… (env CAMERA_API_KEY)\n`);

  for (const scenario of SCENARIOS) {
    console.log(`  ${scenario.id}) ${scenario.title}`);
    console.log(`     ${scenario.detail}`);
  }

  console.log('  c) Custom plate + direction');
  console.log('  q) Quit\n');
}

async function runScenario(scenario) {
  const times = scenario.repeat ?? 1;
  console.log(
    `\n→ Camera: "${scenario.plateNumber}" arrived at ${scenario.direction}` +
      (times > 1 ? ` (×${times})` : ''),
  );

  for (let i = 0; i < times; i += 1) {
    if (times > 1) console.log(`  burst #${i + 1}`);
    try {
      const { status, body } = await sendSighting(
        scenario.plateNumber,
        scenario.direction,
      );
      console.log(`  HTTP ${status}`, JSON.stringify(body, null, 2));
    } catch (error) {
      console.error(
        '  Failed — is the Nest API running? (`cd backend && npm run start:dev`)',
      );
      console.error(`  ${error instanceof Error ? error.message : error}`);
      return;
    }
  }
}

async function runCustom(rl) {
  const plateNumber = (await rl.question('Plate number: ')).trim();
  const directionRaw = (
    await rl.question('Direction [ENTRY/EXIT]: ')
  )
    .trim()
    .toUpperCase();

  if (!plateNumber || (directionRaw !== 'ENTRY' && directionRaw !== 'EXIT')) {
    console.log('Need a plate and ENTRY or EXIT.');
    return;
  }

  await runScenario({
    title: 'Custom',
    detail: '',
    plateNumber,
    direction: directionRaw,
  });
}

async function main() {
  const rl = readline.createInterface({ input, output });

  try {
    for (;;) {
      printMenu();
      const choice = (await rl.question('Choose: ')).trim().toLowerCase();

      if (choice === 'q') break;
      if (choice === 'c') {
        await runCustom(rl);
        continue;
      }

      const scenario = SCENARIOS.find((item) => item.id === choice);
      if (!scenario) {
        console.log('Unknown option.');
        continue;
      }

      await runScenario(scenario);
    }
  } finally {
    rl.close();
  }

  console.log('Simulator stopped.');
}

await main();
