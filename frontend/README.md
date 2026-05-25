# Frontend - Chat WebSocket

Aplicacao React para chat em tempo real com WebSocket, integrada ao backend Fastify.

## Visao geral

- Stack: React 19, TypeScript, Vite, react-use-websocket.
- Conecta no endpoint WebSocket do backend em ws://localhost:3001/ws.
- Usa contrato compartilhado de mensagens em ../shared/chatMessage.ts.
- Exibe notificacoes de limite com estilos diferentes por severidade.

## Funcionalidades

- Lista de mensagens em tempo real.
- Status de conexao (Conectando, Conectado, Fechando, Desconectado).
- Reconexao automatica do socket.
- Validacao de tamanho de usuario e texto no cliente.
- Tratamento de avisos de sistema enviados pelo backend:
  - RATE_LIMIT_CLIENT
  - RATE_LIMIT_IP
  - IP_TEMP_BLOCKED

## Requisitos

- Node.js 20+
- npm 10+

## Instalacao

1. Entre na pasta frontend:
   cd frontend
2. Instale dependencias:
   npm install

## Scripts

- Desenvolvimento:
  npm run dev
- Build de producao:
  npm run build
- Preview de build:
  npm run preview
- Lint:
  npm run lint

## Executando com o backend

1. Em um terminal, inicie o backend na pasta backend:
   npm run dev
2. Em outro terminal, inicie o frontend na pasta frontend:
   npm run dev
3. Acesse no navegador:
   http://localhost:5173

## Estrutura principal

- src/App.tsx: composicao da pagina.
- src/hooks/useChatSocket.ts: estado e fluxo WebSocket.
- src/components: componentes de UI.
- src/chat.css: tema e estilos da interface.
- src/types/chat.ts: reexport do tipo de mensagem compartilhado.

## Observacoes

- O Vite esta configurado para permitir import de arquivos fora de frontend (pasta shared).
- O frontend considera mensagens de sistema do backend para mostrar feedback de limite ao usuario.
