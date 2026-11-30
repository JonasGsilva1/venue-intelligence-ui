
# Venue Intelligence — Frontend

Aplicação web do Venue Intelligence, utilizada para acompanhar informações operacionais de eventos, visualizar zonas e câmeras configuradas no painel, consultar vídeos armazenados em nuvem e analisar arquivos de vídeo com o modelo YOLOv8n executado no navegador.

O Frontend foi desenvolvido com React, TypeScript e Vite. A comunicação com o Backend é feita por HTTP, com atualizações de eventos por WebSocket e consulta inicial por SSE.

## Repositórios relacionados

- **Frontend:** https://github.com/luizaaraujo22022-lab/venue-intelligence-ui
- **Backend:** https://github.com/JonasGsilva1/api-venue
- **Serviço de IA:** https://github.com/JonasGsilva1/venue-inteligence-ia

## Tecnologias utilizadas

- React 19 e TypeScript;
- Vite;
- Tailwind CSS 4;
- Axios;
- Three.js;
- ONNX Runtime Web;
- Motion e Lucide React;
- Oxlint.

## Funcionalidades

- Painel principal com indicadores e informações operacionais;
- Visualização 3D do espaço e representação de sete câmeras configuradas no código;
- Consulta de telemetria das câmeras e das zonas associadas na API;
- Seleção de arquivos de vídeo locais para análise com YOLOv8n ONNX;
- Ajuste manual das regiões de fila e estande sobre o vídeo;
- Apresentação de detecções, rastreamento, contagens e indicadores da análise;
- Envio periódico das coordenadas detectadas para o Backend;
- Consulta e reprodução de vídeos listados pelo Backend a partir da pasta configurada no Google Drive;
- Visualização de predições de gargalos, síntese do evento, heatmap e pontos instagramáveis;
- Registro de ações operacionais e atualização de dados por WebSocket.

## Como funciona a análise de vídeo

A análise principal disponível nesta interface é executada no próprio navegador.

O operador abre a opção **Analisar vídeo** em uma das câmeras representadas no painel, seleciona um arquivo de vídeo do computador e inicia a análise. O Frontend carrega o modelo `public/models/yolov8n.onnx` por meio do ONNX Runtime Web.

O runtime tenta utilizar WebGPU quando o navegador oferece esse recurso e consegue inicializar o provedor. Caso contrário, utiliza WASM.

O código considera a classe `0` do modelo como pessoa, utiliza limiar de confiança inicial de `0,35` e aplica supressão de caixas sobrepostas (NMS) com limiar de IoU de `0,45`. O controle da interface permite ajustar a confiança entre `0,20` e `0,70`.

As detecções são associadas a regiões poligonais de fila e estande. Os vértices dessas regiões podem ser ajustados sobre o vídeo.

Um rastreador simples por proximidade dos pontos dos pés estima entradas, saídas e permanência. Esses valores são estimativas do rastreador implementado, não identificação biométrica nem reconhecimento persistente de pessoas.

Durante a análise, o Frontend envia coordenadas e informações de telemetria ao Backend por meio do endpoint:

`POST /api/v1/telemetry/frame-analysis`

O arquivo selecionado é carregado localmente pelo navegador. Essa chamada envia as coordenadas detectadas, não o conteúdo binário do vídeo.

### Teste de análise no servidor

Há também o botão **Testar no servidor**, que chama:

`POST /api/v1/telemetry/yolo-scan`

Essa chamada utiliza o nome do vídeo, o índice do frame e os identificadores de zona. Ela não envia o arquivo de vídeo do navegador.

O processamento desse caminho depende de o Backend conseguir localizar a origem informada em seu próprio ambiente.

## Vídeos do Google Drive

A seção **Vídeos em Nuvem** consulta o endpoint:

`GET /api/v1/videos`

O Backend retorna os metadados dos arquivos e um `content_url`. O Frontend utiliza esse caminho para reproduzir o vídeo por meio do próprio Backend.

A listagem e a reprodução na seção de vídeos em nuvem são independentes da janela **Analisar vídeo**.

Nesta versão, selecionar um item na lista do Drive não o envia automaticamente para o fluxo de análise YOLO. Para analisar um vídeo, o operador seleciona o arquivo na janela de análise.

A configuração de acesso ao Google Drive é realizada no Backend, não em uma variável `VITE_` do Frontend. Consulte o README do repositório da API para configurar a integração no lado do servidor.

## Dados reais e dados de demonstração

Nem todos os elementos visuais representam equipamentos físicos ou medições reais.

- As sete câmeras, seus nomes, posições 3D, FPS, status iniciais e métricas de fallback são configurações mantidas em `src/components/Venue3DScene.tsx`.
- O painel tenta associar cada câmera às informações retornadas pela API. Quando não há zona ou leitura correspondente, a interface apresenta valores de fallback e identifica a condição como simulada.
- A execução do YOLO no navegador utiliza o modelo ONNX incluído no repositório. A qualidade das detecções depende do vídeo, do posicionamento da câmera, da iluminação, da resolução e do ajuste das zonas.
- Se o Backend não responder durante a sincronização da análise, a interface calcula valores locais de contingência para manter os indicadores visíveis. Esses valores não representam uma gravação confirmada na API.
- A predição apresentada na tela de gargalos utiliza uma regressão linear calculada no navegador sobre amostras temporárias de espera. O histórico é mantido em memória durante a sessão e exige pelo menos cinco amostras. A tela também consulta a API para obter dados de predição e registrar ações.

Para mais detalhes, consulte:

- `docs/HARDWARE.md`
- `docs/ANALISE_DE_VIDEO_E_YOLO.md`
- `docs/INTEGRACAO_COM_BACKEND.md`

## Requisitos

- Node.js 20 ou superior recomendado;
- npm;
- acesso ao Backend configurado;
- navegador compatível com reprodução de vídeo e recursos necessários ao ONNX Runtime Web.

Quando WebGPU não estiver disponível, o código tenta utilizar WASM.

## Instalação e execução local

### 1. Clonar o repositório

```bash
git clone https://github.com/luizaaraujo22022-lab/venue-intelligence-ui.git
cd venue-intelligence-ui
```

### 2. Instalar as dependências

```bash
npm ci
```

O script de instalação copia os arquivos WASM do ONNX Runtime Web para `public/ort/`, que é o caminho configurado pelo serviço de inferência do navegador.

### 3. Configurar a URL da API

Copie o arquivo `.env.example` para `.env.local` e ajuste a URL do Backend:

```env
VITE_API_BASE_URL=https://api-venue.onrender.com
```

Para executar com o Backend local:

```env
VITE_API_BASE_URL=http://localhost:8000
```

O projeto também reconhece `VITE_API_TOKEN` como alternativa de desenvolvimento.

Não coloque tokens privados ou credenciais de produção em variáveis com prefixo `VITE_`, pois esses valores são incorporados ao código entregue ao navegador.

Para uso normal, utilize o fluxo de autenticação da aplicação e a configuração de autenticação do Backend.

### 4. Iniciar o ambiente de desenvolvimento

```bash
npm run dev
```

O Vite inicia o servidor de desenvolvimento, normalmente em:

`http://localhost:5173`

## Comandos disponíveis

```bash
npm run dev       # inicia o ambiente de desenvolvimento
npm run build     # executa a checagem TypeScript e gera a versão de produção
npm run lint      # executa Oxlint
npm run preview   # serve localmente a pasta de build
```

Antes da publicação, executar `npm run build` e `npm run lint`.

Registrar os resultados efetivamente obtidos pela equipe:

- Data da execução: [PREENCHER]
- `npm run build`: [PREENCHER RESULTADO]
- `npm run lint`: [PREENCHER RESULTADO]

Os resultados devem ser preenchidos após a execução dos comandos no ambiente da equipe.

## Integração com o Backend

O cliente HTTP está em `src/services/api.ts` e `src/services/venueApi.ts`.

A URL base é configurada por `VITE_API_BASE_URL`. O token Bearer é obtido da sessão armazenada no navegador ou da configuração de desenvolvimento.

As principais integrações incluem:

- Autenticação;
- Status das zonas;
- Telemetria de câmeras;
- Análise de frames;
- Consulta e reprodução de vídeos em nuvem;
- Ações operacionais;
- Comunicação em tempo real.

Mais detalhes estão disponíveis em `docs/INTEGRACAO_COM_BACKEND.md`.

## Estrutura principal

```text
src/
├── App.tsx
├── components/
│   ├── camera/              # painel e janela de análise de vídeo
│   ├── layout/              # cabeçalho e navegação
│   ├── predicao/            # visualização de gargalos
│   └── ...                  # heatmap, síntese e mapa 3D
├── context/                 # autenticação
├── hooks/                   # telemetria e comunicação em tempo real
├── services/                # API HTTP, vídeos e inferência YOLO
├── types/                   # contratos TypeScript
└── utils/                   # cálculos e formatação

public/
└── models/
    └── yolov8n.onnx         # modelo utilizado pelo ONNX Runtime Web

docs/
├── ANALISE_DE_VIDEO_E_YOLO.md
├── HARDWARE.md
└── INTEGRACAO_COM_BACKEND.md
```

## Segurança e arquivos locais

- Não versionar `.env`, `.env.local`, tokens ou credenciais.
- Manter `.env.example` com valores demonstrativos e sem segredos.
- Não inserir chaves privadas em variáveis `VITE_`, pois elas ficam acessíveis no código entregue ao navegador.
- `node_modules/`, `dist/` e os arquivos WASM copiados para `public/ort/` são artefatos locais/de build e não precisam ser enviados ao repositório.
- A pasta `node/` com executáveis locais também não deve ser versionada. Instale o Node.js no ambiente de desenvolvimento.
