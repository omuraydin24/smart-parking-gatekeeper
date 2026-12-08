# ALPR Camera Simulator

Interactive CLI that pretends to be an entry/exit camera.

It POSTs to `http://localhost:3000/gate/webhook` with header:

```http
X-Camera-Api-Key: dev-camera-secret
```

## Run

```bash
# terminal 1 — API
cd backend && npm run start:dev

# terminal 2 — optional clean seed/redis before demos
cd backend && npx prisma db seed
docker exec gatekeeper-redis redis-cli FLUSHDB

# terminal 2/3 — simulator
cd simulator && npm start
```

Optional env:

```bash
GATE_API_URL=http://localhost:3000 CAMERA_API_KEY=dev-camera-secret npm start
```
