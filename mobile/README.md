# Gatekeeper Resident (Expo)

Mobile app for apartment residents:

- See which registered car is marked **inside**
- Review denials + violations for your flat
- Remote ENTRY open when `canRemoteOpen` is enabled

## Run

```bash
# API must be reachable from the device/simulator
cd backend && npm run start:dev

cd mobile
# iOS Simulator can use 127.0.0.1 (default)
# Physical device: EXPO_PUBLIC_API_URL=http://YOUR_LAN_IP:3000
npm start
```

Login: `ayse@gatekeeper.local` / `resident123`
