# Venue Intelligence — Frontend

## Vídeos do Google Drive

Para desenvolvimento local, crie `frontend/.env.local` com:

```env
VITE_API_BASE_URL=http://localhost:8000
VITE_API_TOKEN=dev-raiz-token-2026
```

Inicie o backend na raiz do projeto com `uvicorn --env-file .env app.main:app --reload --port 8000` e o frontend com `npm run dev` dentro de `frontend`. A pasta do Drive precisa permitir leitura para qualquer pessoa com o link. Depois, abra a aba **Vídeos do Drive** no painel.

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

## Repositórios relacionados

- **Frontend:** https://github.com/luizaaraujo22022-lab/venue-intelligence-ui
- **Backend:** https://github.com/JonasGsilva1/api-venue
- **Serviço de IA:** https://github.com/JonasGsilva1/venue-inteligence-ia

## Tecnologias

- React 19
- TypeScript
- Vite
- Tailwind CSS 4
- Axios
- Three.js
- Lucide React
- Motion
- Oxlint

## Funcionalidades presentes nesta versão

- visualização 3D do ambiente do evento;
- representação de zonas e câmeras com dados de configuração local;
- painel de telemetria que consulta a API em `/api/v1/venue/cameras`;
- consulta de zonas por `/api/v1/pdv/status`;
- registro de despacho operacional por `/api/v1/ops/dispatch`;
- login pela rota `/api/v1/auth/login`;
- síntese do evento, atrações e dados de demonstração;
- heatmap com oscilação simulada;
- cálculo local de tendência de filas por regressão linear sobre amostras mantidas no navegador.

## Dados reais e dados simulados

Nem todos os números apresentados no dashboard vêm de câmeras ou da API. O código contém dados iniciais em `src/data/mockData.ts`, dados estáticos de câmera em `HARDWARE_CAMERAS` dentro de `src/components/Venue3DScene.tsx` e dados demonstrativos no heatmap.

O painel `CameraTelemetryPanel` consulta a API. Quando uma câmera não possui zona ou leitura correspondente, o painel apresenta valores de hardware simulados e identifica essa condição na interface.

A predição exibida por `PredicaoGargalosView` é calculada no próprio Frontend, usando `src/utils/predicao.ts` e o histórico temporário mantido por `src/hooks/useHistoricoTelemetria.ts`. Esse componente, nesta versão, não chama diretamente o endpoint `/api/v1/predicoes/filas` do Backend.

## Requisitos

- Node.js 20 ou superior recomendado;
- npm.

O repositório contém `package-lock.json`; os comandos abaixo utilizam npm.

## Instalação e execução

### 1. Clonar

```bash
git clone https://github.com/luizaaraujo22022-lab/venue-intelligence-ui.git
cd venue-intelligence-ui
```

### 2. Instalar dependências

```bash
npm ci
```

### 3. Configurar a URL da API

Copie `.env.example` para `.env.local` e ajuste a URL do Backend:

```env
VITE_API_BASE_URL=https://api-venue.onrender.com
```

Para desenvolvimento local, use a URL e a porta em que o Backend estiver executando, por exemplo:

```env
VITE_API_BASE_URL=http://localhost:8000
```

O projeto também lê `VITE_API_TOKEN` em um caminho de desenvolvimento. Variáveis com prefixo `VITE_` são incorporadas ao bundle enviado ao navegador; não coloque chaves privadas ou segredos de produção nelas. Prefira a autenticação pela tela de login, que armazena o token de sessão no `localStorage`.

### 4. Iniciar o servidor de desenvolvimento

```bash
npm run dev
```

O Vite informa no terminal o endereço local, normalmente `http://localhost:5173`.

## Comandos disponíveis

```bash
npm run dev       # inicia o ambiente de desenvolvimento
npm run build     # executa a checagem TypeScript e gera o build
npm run lint      # executa Oxlint
npm run preview   # serve localmente a pasta de build
```

## Integração com a API

A configuração principal do Axios está em `src/services/api.ts`. Ela utiliza `VITE_API_BASE_URL` e acrescenta o token Bearer salvo no navegador.

As chamadas de negócio estão em `src/services/venueApi.ts`:

| Método | Rota | Utilização no Frontend |
|---|---|---|
| `POST` | `/api/v1/auth/login` | Login pelo `AuthContext`. |
| `GET` | `/api/v1/pdv/status` | Consulta de zonas para escolher o alvo do despacho. |
| `GET` | `/api/v1/venue/cameras` | Atualiza os dados do painel das câmeras. |
| `POST` | `/api/v1/ops/dispatch` | Registra o despacho operacional. |

Veja também `docs/INTEGRACAO_COM_BACKEND.md` para as limitações encontradas na versão enviada.

## Testes e validação

Antes de publicar, executar:

```bash
npm run build
npm run lint
```

Registre aqui o resultado dos comandos executados pela equipe antes da entrega: `[PREENCHER DATA E RESULTADO]`.

## Estrutura principal

```text
src/
├── App.tsx
├── components/       # Dashboard, mapa 3D, heatmap, câmeras e predições
├── context/          # Contexto de autenticação
├── data/             # Dados iniciais de demonstração
├── hooks/            # Hooks de telemetria, histórico e ações
├── mocks/            # Dados simulados
├── services/         # Comunicação HTTP com o Backend
├── types/            # Tipos TypeScript
└── utils/            # Cálculos de heatmap, público e predição
```

## Limitações desta cópia do repositório

O ZIP do repositório independente recebido para a documentação não contém os componentes `DriveVideosView.tsx`, `CameraVideoModal.tsx` nem o modelo ONNX que aparecem na pasta `frontend/` do ZIP do Backend. Portanto, este README descreve a versão que está neste repositório independente, e não a cópia mais recente embutida no Backend.

Antes da entrega, a equipe deve alinhar essas duas versões. Também existe em `src/App.tsx` uma consulta de status com URL fixa (`https://api-evento-ia.onrender.com/status-pdvs`), enquanto as demais chamadas Axios usam `VITE_API_BASE_URL`. Essa diferença deve ser corrigida no código ou confirmada pela equipe; não basta alterar o `.env.local` para mudar essa chamada específica.

## Segurança dos arquivos locais

Não publique `.env`, `.env.local`, tokens ou credenciais. Mantenha `.env.example` no Git com valores vazios ou demonstrativos. Instale Node.js no ambiente de desenvolvimento; não é necessário versionar executáveis dentro de uma pasta `node/`.
