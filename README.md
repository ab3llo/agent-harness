# Agent Harness TUI

A minimal Typescript and ink starter for connection and agent to a terminal interface

### Requirements
- Node.js LTS

### Install
```
npm install
```

### Configure

Copy the example environment file and add your OpenRouter API Key:

```
cp .env.example .env
```

```
OPEN_ROUTER_API_KEY=<your-api-key>
```

### Run 

```
pnpm dev
```
Edit the asynchronous ```respond``` function in ```src/index.ts``` to connect your own agent. The terminal UI lives in ```src/tui/```

To compile and run the build project:

```
pnpm build
pnpm start
```