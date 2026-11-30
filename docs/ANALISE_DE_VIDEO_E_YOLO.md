# Análise de vídeo com YOLO no Frontend

## 1. Onde a funcionalidade está implementada

A janela de análise está em `src/components/camera/CameraVideoModal.tsx`. O processamento do modelo está em `src/services/yoloBrowser.ts`. O modelo utilizado está versionado em `public/models/yolov8n.onnx`.

A análise principal desta interface é realizada no navegador por meio do ONNX Runtime Web. O arquivo escolhido pelo operador é carregado localmente com `URL.createObjectURL`; o Frontend não envia o arquivo completo ao Backend no fluxo de análise de frames.

## 2. Carregamento e execução do modelo

Ao abrir a janela de análise, a aplicação pré-carrega o modelo ONNX. O código configura os arquivos WASM em `/ort/` e define uma thread WASM. Quando o navegador possui a API WebGPU, o runtime tenta inicializar com o provedor WebGPU e WASM. Se essa inicialização falhar ou WebGPU não estiver disponível, tenta executar com WASM.

O modelo recebe uma imagem preparada em tensor `float32` com dimensão `[1, 3, 640, 640]`. A imagem mantém a proporção original por letterbox antes de ser processada. O código considera a classe `0` do tensor de saída como a classe pessoa.

## 3. Parâmetros encontrados no código

| Parâmetro | Valor/configuração |
|---|---|
| Modelo | YOLOv8n em formato ONNX |
| Arquivo | `public/models/yolov8n.onnx` |
| Entrada | 640 × 640 pixels |
| Classe considerada | `0` (pessoa) |
| Confiança inicial | `0,35` |
| Faixa ajustável na interface | `0,20` a `0,70`, passo `0,05` |
| IoU da supressão de caixas (NMS) | `0,45` |
| Quantidade de posições de saída percorridas | `8400` |
| Provedor de execução | WebGPU quando inicializa; caso contrário, WASM |

O limiar de confiança inicial é definido em `CameraVideoModal.tsx`. O limiar de IoU é o valor padrão de `detectPeopleInFrame` no serviço `yoloBrowser.ts`.

## 4. Detecção, zonas e rastreamento

Em cada frame analisado, o código:

1. prepara a imagem para o tamanho de entrada do modelo;
2. executa a inferência e filtra as detecções abaixo do limiar de confiança;
3. aplica NMS para remover caixas com sobreposição acima do limiar configurado;
4. calcula o ponto dos pés de cada caixa delimitadora;
5. verifica em qual polígono esse ponto está localizado: fila, estande ou fora;
6. associa detecções próximas a rastros anteriores usando distância entre os pontos dos pés.

As zonas de fila e estande possuem polígonos padrão definidos no código. O operador pode arrastar seus vértices sobre o vídeo e também restaurar a configuração inicial.

O rastreador é uma implementação simples por proximidade (centroide dos pés), não um sistema de reconhecimento de identidade. Ele considera distância máxima de `0,09` nas coordenadas normalizadas e encerra um rastro após mais de seis frames sem correspondência. Por isso, entradas, saídas e permanência devem ser entendidas como estimativas do rastreador.

## 5. Frequência de processamento e envio à API

O loop de reprodução agenda a análise com `requestAnimationFrame`, mas só inicia uma nova inferência quando passaram pelo menos 140 ms desde a inferência anterior e não existe outra em andamento. A frequência efetiva depende do desempenho do dispositivo e do tempo gasto pelo modelo.

A sincronização com o Backend é iniciada em intervalos de aproximadamente 800 ms durante a reprodução. O Frontend envia as coordenadas em uma requisição `POST /api/v1/telemetry/frame-analysis`, junto com o `pdv_id`, estado do sensor e campos auxiliares do contrato. As coordenadas são normalizadas para a escala de 0 a 1000.

Se a chamada falhar, a interface calcula localmente estimativas de contagem, espera e densidade para manter a visualização. A interface identifica o modo de contingência e mostra o erro; esse processamento local não confirma que a leitura foi persistida no Backend.

## 6. Teste de processamento no servidor

A janela também apresenta o botão **Testar no servidor**, que chama `POST /api/v1/telemetry/yolo-scan`. O corpo enviado inclui o nome do arquivo selecionado (`video_origem`), o índice do frame e os identificadores dos PDVs de fila e estande.

Esse botão não envia o conteúdo binário do vídeo. A análise no servidor depende de o Backend/serviço de IA conseguir acessar a origem de vídeo indicada no seu próprio ambiente. O resultado retornado pela API é usado para atualizar as detecções exibidas na janela.

## 7. Relação com os vídeos do Google Drive

A seção **Vídeos em Nuvem** lista arquivos por meio de `GET /api/v1/videos` e reproduz o conteúdo usando a URL entregue pelo Backend. Essa função não seleciona automaticamente o arquivo na janela de análise.

Para usar um vídeo na análise YOLO do navegador, o operador deve selecionar o arquivo na própria janela **Analisar vídeo**. A equipe deve confirmar o procedimento operacional adotado para obter localmente os arquivos que estão armazenados no Drive.

## 8. Limitações e validações pendentes

- O repositório contém o modelo, o código de inferência e o rastreador; isso, por si só, não comprova a precisão das contagens em vídeos reais.
- O desempenho varia conforme o navegador, hardware disponível, resolução, iluminação, ângulo e oclusão das pessoas.
- O rastreador por proximidade pode perder ou trocar associações quando há cruzamento, oclusão ou deslocamento grande entre frames.
- Os polígonos de fila e estande precisam ser calibrados para cada enquadramento; os valores padrão são apenas uma referência inicial.
- A análise principal depende do navegador conseguir decodificar o formato do vídeo e carregar o modelo ONNX.
- Não foi incluído neste documento um resultado de validação quantitativa com vídeos reais. A equipe deve registrar os vídeos testados, o total de pessoas contado manualmente, o total detectado, as diferenças observadas e os ajustes realizados.

### Registro de validação da equipe

- Vídeo utilizado: [PREENCHER]
- Origem do vídeo e autorização de uso: [PREENCHER]
- Navegador e dispositivo: [PREENCHER]
- Contagem de referência (verificação manual): [PREENCHER]
- Resultado do modelo: [PREENCHER]
- Diferenças/ocorrências observadas: [PREENCHER]
- Ajustes realizados: [PREENCHER]
- Responsável pela validação e data: [PREENCHER]
