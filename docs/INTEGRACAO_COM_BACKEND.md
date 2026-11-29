# Integração do Frontend com o Backend

## 1. Configuração HTTP

O cliente Axios está em `src/services/api.ts`. O endereço base é obtido de `VITE_API_BASE_URL`; quando a variável não existe, o código usa `http://localhost:3000`.

O interceptor inclui o token Bearer que estiver salvo em `localStorage` na chave `@venue-intelligence:token`. Em respostas HTTP 401, remove token e usuário salvos.

## 2. Login

`src/context/AuthContext.tsx` envia os dados de login para `POST /api/v1/auth/login`. O token e os dados do usuário retornados são armazenados no `localStorage` para as próximas chamadas.

## 3. Chamadas implementadas

`src/services/venueApi.ts` implementa:

- `GET /api/v1/pdv/status` para consultar as zonas e a última leitura;
- `GET /api/v1/venue/cameras` para consultar as câmeras e associá-las às zonas;
- `POST /api/v1/ops/dispatch` para registrar uma ação operacional.

O hook `useCameraTelemetry` atualiza o painel de câmeras a cada 10 segundos. O hook `useOpsActions` consulta as zonas e registra um despacho para a zona com maior tempo de espera entre as zonas que possuem leitura.

## 4. Cálculos realizados no navegador

O histórico utilizado pela seção `Predição de Gargalos (IA)` é mantido temporariamente pelo hook `useHistoricoTelemetria`. A função `preverGargalo`, em `src/utils/predicao.ts`, aplica regressão linear sobre as amostras locais e exige pelo menos cinco amostras.

O componente `PredicaoGargalosView` usa esse cálculo local. Nesta cópia do Frontend, não foi encontrada chamada direta ao endpoint `GET /api/v1/predicoes/filas`.

## 5. Consulta de status com endereço fixo

Em `src/App.tsx`, a função `fetchDadosBackend` chama diretamente:

```text
https://api-evento-ia.onrender.com/status-pdvs
```

Essa URL não é montada a partir de `VITE_API_BASE_URL`. Já os serviços Axios utilizam a variável de ambiente. A equipe deve conferir se esse endereço antigo ainda é necessário e, se não for, alterar o código para usar o mesmo cliente/base URL configurado.

## 6. Recursos não encontrados nesta cópia

O ZIP independente do Frontend recebido não contém a tela de vídeos do Google Drive, a janela de análise de vídeo nem o modelo ONNX que aparecem na pasta `frontend/` do ZIP do Backend. Os repositórios precisam ser sincronizados antes de documentar essas funções como parte do Frontend publicado.
