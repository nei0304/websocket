# Backend - Chat WebSocket

Servidor WebSocket baseado em Fastify para distribuir mensagens em tempo real entre clientes conectados.

## Visao geral

- Stack: Node.js, TypeScript, Fastify, @fastify/websocket, @fastify/cors.
- Endpoint WebSocket principal: /ws
- CORS liberado para frontend local em http://localhost:5173.
- Contrato de mensagem compartilhado em ../shared/chatMessage.ts.

## Funcionalidades

- Broadcast de mensagens para todos os clientes conectados.
- Validacao e normalizacao de payload usando modulo compartilhado.
- Rate limit por conexao e por IP.
- Bloqueio temporario progressivo por IP quando ha excesso de mensagens.
- Envio de avisos estruturados para o cliente com retryAfterMs:
  - RATE_LIMIT_CLIENT
  - RATE_LIMIT_IP
  - IP_TEMP_BLOCKED

## Requisitos

- Node.js 20+
- npm 10+

## Instalacao

1. Entre na pasta backend:
   cd backend
2. Instale dependencias:
   npm install

## Scripts

- Desenvolvimento com watch:
  npm run dev
- Execucao simples:
  npm run start
- Checagem de tipos:
  npm run check
- Build TypeScript:
  npm run build

## Executando localmente

1. Inicie o servidor:
   npm run dev
2. O backend sera iniciado em:
   http://localhost:3001
3. O endpoint WebSocket estara em:
   ws://localhost:3001/ws

## Estrutura principal

- src/server.ts: servidor Fastify, WebSocket, rate limit e bloqueio por IP.
- package.json: scripts e dependencias.
- tsconfig.json: configuracao TypeScript.

## Politica de limite (resumo)

- Janela de rate limit: 5 segundos.
- Limite por cliente: 8 mensagens por janela.
- Limite agregado por IP: 30 mensagens por janela.
- Ao exceder por IP, e aplicado bloqueio temporario com penalidade progressiva (ate limite maximo configurado).

## Integracao com frontend

- O backend envia mensagens de chat e avisos de sistema no mesmo canal WebSocket.
- O frontend interpreta esses avisos para exibir feedback visual ao usuario.
