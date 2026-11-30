# Integração do Frontend com o Backend

Este documento registra as chamadas encontradas no código do Frontend. Os contratos TypeScript usados nas requisições e respostas estão principalmente em `src/types/ops.ts`, `src/types/venue.ts`, `src/types/publico.ts` e `src/types/videos.ts`.

## 1. Configuração da comunicação

O cliente Axios é criado em `src/services/api.ts`. A URL base é lida de `VITE_API_BASE_URL`. Se a variável não for definida, o código usa `http://<host-do-frontend>:8000` no desenvolvimento e a origem atual da aplicação em produção.

O token é obtido de `localStorage`, na chave `@venue-intelligence:token`. O interceptor acrescenta `Authorization: Bearer <token>` às chamadas. Quando uma resposta retorna HTTP 401, o cliente remove o token e o usuário armazenados.

O `src/context/AuthContext.tsx` implementa o login e a geração de token:

- `POST /api/v1/auth/login` recebe as credenciais de login;
- `POST /api/v1/auth/token` solicita um token a partir de usuário e papel.

O código também possui um token padrão de desenvolvimento. Essa opção é destinada a testes locais e não deve ser tratada como credencial de produção.

## 2. Principais chamadas HTTP

As chamadas abaixo estão implementadas nos serviços e componentes do Frontend.

| Método | Rota | Uso no Frontend |
|---|---|---|
| `GET` | `/health` | Consulta estado do serviço e informações de saúde da API. |
| `GET` | `/status-pdvs` | Mede a latência de uma chamada de status. |
| `GET` | `/api/v1/pdv/status` | Carrega zonas e últimas leituras. |
| `GET` | `/api/v1/venue/cameras` | Consulta as câmeras e suas zonas/leitura associadas. |
| `GET` | `/api/v1/venue/cameras/{camera_id}` | Carrega os detalhes de uma câmera ao abrir a janela de análise. |
| `GET` | `/api/v1/videos` | Lista os vídeos disponibilizados pelo Backend a partir da pasta configurada em nuvem. |
| `POST` | `/api/v1/telemetry/frame-analysis` | Envia coordenadas detectadas no navegador e recebe a leitura calculada pela API. |
| `POST` | `/api/v1/telemetry/yolo-scan` | Aciona o teste de análise no servidor, enviando metadados como nome de vídeo e índice de frame. |
| `GET` | `/api/v1/ops/dispatch` | Consulta ordens de despacho. |
| `POST` | `/api/v1/ops/dispatch` | Registra um despacho operacional. |
| `GET` | `/api/v1/predicoes/gargalos` | Consulta a predição de gargalos retornada pela API. |
| `POST` | `/api/v1/predicoes/acionar-fluxo` | Registra o acionamento de uma ação sugerida. |
| `POST` | `/api/v1/inferencia` | Envia coordenadas de teste para obter uma inferência de telemetria. |
| `GET` | `/api/v1/venue/instagramavel` | Consulta os pontos instagramáveis. |
| `POST` | `/api/v1/venue/instagramavel/{id}/captura` | Registra uma captura. |
| `POST` | `/api/v1/venue/instagramavel/{id}/modo-luz` | Altera o modo de iluminação. |
| `POST` | `/api/v1/venue/instagramavel/{id}/toggle-status` | Alterna o status do ponto. |
| `POST` | `/api/v1/venue/atracao` | Cria um registro de atração. |
| `GET` | `/api/v1/venue/sintese` | Consulta a síntese do evento. |
| `POST` | `/api/v1/venue/simular-pico` | Solicita a simulação de pico de fluxo. |
| `GET` | `/api/v1/venue/readiness-heatmap` | Consulta dados para o heatmap de prontidão. |
| `GET` | `/api/v1/analytics/dropoff-summary` | Consulta o resumo de abandono/fluxo. |
| `GET` | `/api/v1/telemetry/stream?limite_eventos=1` | Obtém um snapshot inicial por SSE. |
| WebSocket | `/api/v1/live/stream?token=...` | Recebe eventos operacionais em tempo real. |

A lista descreve as rotas referenciadas pelo código do Frontend; a disponibilidade efetiva depende da versão e da configuração do Backend implantado.

## 3. Fluxo da análise de vídeo

A análise principal com YOLO é executada no navegador. O operador seleciona um arquivo local na janela `CameraVideoModal`. O módulo `src/services/yoloBrowser.ts` carrega `public/models/yolov8n.onnx` usando ONNX Runtime Web, detecta pessoas e classifica as detecções conforme os polígonos de fila e estande.

Durante a reprodução, o Frontend envia coordenadas normalizadas para `POST /api/v1/telemetry/frame-analysis`. O campo do contrato enviado chama-se `coordenadas_simuladas`, embora, nesse fluxo, as posições sejam produzidas pelas detecções executadas no navegador. A requisição também envia o identificador do PDV e os dados auxiliares definidos em `FrameAnalysisRequest`.

A sincronização com a API ocorre em intervalos de aproximadamente 800 ms. O vídeo em si não é enviado nessa chamada. Se a API não responder, a janela calcula métricas locais de contingência e informa o erro na interface; esses valores locais não representam uma gravação confirmada no Backend.

O botão **Testar no servidor** utiliza `POST /api/v1/telemetry/yolo-scan`. A requisição contém `video_origem`, `frame_indice` e identificadores de PDV. O código do Frontend não envia o arquivo de vídeo nessa requisição; o servidor precisa conseguir localizar a origem informada em seu próprio ambiente.

## 4. Listagem e reprodução dos vídeos em nuvem

A tela `src/components/DriveVideosView.tsx` consulta `GET /api/v1/videos`, por meio de `src/services/videosApi.ts`.

A resposta contém uma lista com identificador, nome, tipo MIME, tamanho opcional, miniatura opcional e `content_url`. O Frontend transforma o `content_url` em uma URL completa relativa à URL base da API e usa essa URL como fonte do elemento HTML `<video>`.

O Frontend não consulta o Google Drive diretamente. A integração com a pasta e a transmissão do conteúdo ficam a cargo do Backend. A tela de nuvem lista e reproduz os vídeos, mas não os envia automaticamente à janela de análise YOLO.

## 5. Predição de gargalos

A tela de gargalos utiliza duas fontes:

- A regressão linear calculada no Frontend por `src/utils/predicao.ts`, alimentada pelo histórico temporário mantido em `src/hooks/useHistoricoTelemetria.ts`. São necessárias pelo menos cinco amostras por alvo; o buffer fica em memória no navegador.
- A resposta consultada em `GET /api/v1/predicoes/gargalos`, usada pela interface para apresentar a informação da API e registrar uma ação por `POST /api/v1/predicoes/acionar-fluxo`.

A tela também possui um formulário de inferência de teste que envia dados para `POST /api/v1/inferencia`.

## 6. Atualizações em tempo real

O hook `src/hooks/useRealtimeStream.ts` solicita um snapshot inicial por SSE e abre uma conexão WebSocket em `/api/v1/live/stream`. As mensagens recebidas são convertidas em eventos e provocam a atualização dos dados do painel, exceto mensagens de heartbeat.

## 7. Arquivos relacionados

- `src/services/api.ts`: configuração Axios e URL base;
- `src/services/venueApi.ts`: autenticação, telemetria, zonas, predições, ações e síntese;
- `src/services/videosApi.ts`: listagem e URL de reprodução dos vídeos;
- `src/hooks/useCameraTelemetry.ts`: atualização das câmeras;
- `src/hooks/useRealtimeStream.ts`: SSE e WebSocket;
- `src/components/camera/CameraVideoModal.tsx`: seleção e análise do vídeo;
- `src/services/yoloBrowser.ts`: carregamento do modelo, detecção e rastreador;
- `src/components/DriveVideosView.tsx`: listagem e reprodução dos vídeos em nuvem.
