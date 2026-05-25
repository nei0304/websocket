# Chat WebSocket - Monorepo Local

Projeto de chat em tempo real dividido em tres partes:

- frontend: interface React com Vite.
- backend: servidor Fastify com WebSocket.
- shared: contrato de mensagens e validacoes compartilhadas.

## Arquitetura

- Frontend abre conexao WebSocket em ws://localhost:3001/ws.
- Backend recebe, valida e retransmite mensagens para clientes conectados.
- Shared centraliza tipos e guards para manter frontend/backend consistentes.

## Estrutura

- backend/
- frontend/
- shared/

## Requisitos

- Node.js 20+
- npm 10+

## Setup rapido

1. Instale dependencias do backend:
   cd backend
   npm install
2. Instale dependencias do frontend:
   cd ../frontend
   npm install

## Como rodar o projeto

1. Inicie o backend (terminal 1):
   cd backend
   npm run dev
2. Inicie o frontend (terminal 2):
   cd frontend
   npm run dev
3. Abra no navegador:
   http://localhost:5173

## Portas e endpoints

- Frontend dev server: http://localhost:5173
- Backend HTTP: http://localhost:3001
- WebSocket: ws://localhost:3001/ws

## Scripts importantes

Backend:

- npm run dev
- npm run check
- npm run build
- npm run start

Frontend:

- npm run dev
- npm run build
- npm run preview
- npm run lint

## Contrato compartilhado

Arquivo principal:

- shared/chatMessage.ts

Conteudo principal:

- ChatMessage (mensagem de chat)
- ChatServerNotice (avisos de sistema)
- validacoes: isChatMessage e isChatServerNotice
- normalizacao: normalizeChatMessage
- limites: CHAT_LIMITS

## Protecoes de rate limit (backend)

- Limite por conexao WebSocket.
- Limite agregado por IP.
- Bloqueio temporario progressivo por IP em caso de excesso.
- Avisos enviados ao frontend com codigo e retryAfterMs:
  - RATE_LIMIT_CLIENT
  - RATE_LIMIT_IP
  - IP_TEMP_BLOCKED

## Documentacao por projeto

- backend/README.md
- frontend/README.md
