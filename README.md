# Gatekeeper

Apartment parking, decided at the plate. Each flat may register more than one car, but only one of them can be inside at a time. The entry camera allows the first car, refuses the second, and the exit still opens if someone slipped in behind another — then the violation is already on the board.

## Watch the gate decide

The film is 20 seconds. It is the product, not a diagram: a plate locks, the live feed prints the decision, and a tailgate leaves with `EXIT_VIOLATION`.

<video src="brag-output/brag.mp4" poster="brag-output/brag.jpg" controls width="960"></video>

[Play `brag-output/brag.mp4`](brag-output/brag.mp4) · poster still: [brag-output/brag.jpg](brag-output/brag.jpg)

| Time | On screen | What the system actually did |
| --- | --- | --- |
| 0:00 | `34 ABC 123` marked **INSIDE** | One vehicle per apartment may have `isInside = true`. |
| 0:05 | Live gate feed: that plate **ENTRY / ALLOWED** | The flat had no car inside, so the entry relay opens and the car is marked inside. |
| 0:08 | Second plate **ENTRY / DENIED_QUOTA**, “blocked by” the car already inside | The quota check runs in one serializable transaction, so two cameras cannot both win the same spot. |
| 0:11 | **EXIT / EXIT_VIOLATION**, “Exit opened… tailgating violation recorded” | The exit still opens. A car stuck in the lane is worse than a quota miss. The miss is written as `TAILGATING` and stays unresolved until an admin marks it. |
| 0:16 | **Live gate** | That table is the admin panel at `/dashboard`, fed by the `gate.event` socket. |

The plates in the film (`34 ABC 123`, `34 XYZ 789`) are stand-ins. The seed database uses different plates that hit the same three decisions. The walkthrough below uses those.

## Replay it on your machine

You need Docker, Node.js 22, and npm. Four terminals.

### 1. Postgres, Redis, and MinIO

From the repo root:

```bash
docker compose up -d
```

Redis is what collapses a burst of identical camera posts into one decision (about 15 seconds). MinIO stores the snapshot that rides along with the event. Postgres holds the apartment, the vehicles, and the quota.

### 2. API

```bash
cd backend
cp .env.example .env
npm install
npm run prisma:migrate
npm run prisma:seed
npm run start:dev
```

The API listens on http://localhost:3000. Swagger is at http://localhost:3000/api/docs. Seed logins, local only:

| Who | Email | Password | What they can do |
| --- | --- | --- | --- |
| Admin | `admin@gatekeeper.local` | `admin123` | Live feed, apartments, vehicles, violations |
| Resident (flat A1) | `ayse@gatekeeper.local` | `resident123` | Cars inside, denials, remote entry open |

After seed, flat A1 already has `34 ABC 101` inside and `34 ABC 102` outside. That is the film’s opening state.

### 3. Admin panel

The API owns port 3000, so the panel takes 3001:

```bash
cd web
npm install
npm run dev -- -p 3001
```

Open http://localhost:3001 and sign in as the admin. Stay on **Live gate**. The pill should read **WebSocket connected**. That is the table in the film.

### 4. Camera

```bash
cd simulator
npm start
```

The simulator POSTs to `/gate/webhook` with `X-Camera-Api-Key: dev-camera-secret`, the same header a real camera would send. Run these three menu items, in order, and watch the feed update without a refresh:

1. **3 — Registered car, empty quota.** `34 DEF 202` at ENTRY. Expect `ALLOWED` and the detail `Entry allowed for 34 DEF 202`. This is the green row in the film.
2. **2 — Second car of a flat that is already full.** `34 ABC 102` at ENTRY while `34 ABC 101` is inside. Expect `DENIED_QUOTA` and a detail that names the blocking plate. This is the red row.
3. **5 — Tailgating at EXIT.** `35 JKL 809` is registered and not marked inside. Expect `EXIT_VIOLATION`, the line `Exit opened for 35 JKL 809; tailgating violation recorded`, and a new unresolved **TAILGATING** card under **Violations**. The exit relay still opens.

If you repeat a plate within 15 seconds and the second call says it was ignored, that is Redis debounce, not a quota decision. Menu item 6 fires `34 ABC 101` three times on purpose.

To start the story over:

```bash
cd backend && npm run prisma:seed
docker exec gatekeeper-redis redis-cli FLUSHDB
```

## Resident app

Optional. The same API, from the phone’s point of view: which car is inside, recent denials, and **Open entry gate** when `canRemoteOpen` is set (it is, for the A1 resident).

```bash
cd mobile
npm install
npm start
```

The iOS simulator can use `http://127.0.0.1:3000`. On a phone, set `EXPO_PUBLIC_API_URL` to your machine’s LAN address before `npm start`. Sign in as `ayse@gatekeeper.local`.

## Where the decisions live

| Path | Role |
| --- | --- |
| `backend/src/gate/gate.service.ts` | Quota transaction, `ALLOWED` / `DENIED_QUOTA` / `EXIT_VIOLATION` |
| `backend/src/gate/plate-debounce.service.ts` | Redis debounce for duplicate sightings |
| `web/src/app/dashboard/page.tsx` | Live gate feed |
| `web/src/app/violations/page.tsx` | Unresolved tailgating |
| `simulator/camera-sim.mjs` | The six camera scripts above |
| `CURRICULUM.md` | Why the stack is shaped this way |

The curriculum still says `QUOTA_EXCEEDED`. The enum the panel prints is `DENIED_QUOTA`. Same rule, the name the database uses.
