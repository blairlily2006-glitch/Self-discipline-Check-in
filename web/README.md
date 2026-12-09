# MaoMemento Web

A local-first, interactive browser version of MaoMemento. The existing SwiftUI project remains alongside this client.

## Requirements

- Node.js 20 or newer
- pnpm 9 or newer

## Run locally

```powershell
cd web
pnpm install
pnpm dev
```

Open the local URL printed by Vite (normally `http://localhost:5173`). To expose it to other devices on the same network, run `pnpm dev -- --host 0.0.0.0`.

## Build and business tests

```powershell
pnpm test
pnpm build
pnpm preview
```

## Local data

Profile, tasks, focus sessions, wallet, inventory, and reward claims are saved in this browser's `localStorage`. Focus uses timestamps so it can recover after a reload. Data is specific to the browser profile and device.

To start over, open the browser developer console on the app and run:

```js
localStorage.removeItem('mao-memento.web.v1')
location.reload()
```

The app then returns to cat adoption. No account or server sync is required.

## Verification

From `web/`, run `pnpm test` for the game rule tests and `pnpm build` for the production TypeScript and Vite build.
