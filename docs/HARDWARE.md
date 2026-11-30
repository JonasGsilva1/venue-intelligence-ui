# Câmeras e hardware representados no Frontend

Este documento descreve os elementos de câmera cadastrados na interface. A lista é uma configuração visual do dashboard; não é um inventário de equipamentos instalados no evento.

## Câmeras configuradas na interface

Os dados estão definidos na constante `HARDWARE_CAMERAS`, em `src/components/Venue3DScene.tsx`.

| Código | Nome exibido | Setor | FPS configurado |
|---|---|---|---:|
| CAM-ENT-01 | Entrada Portão A (Perímetro Norte) | Acesso / Perímetro Norte | 30 |
| CAM-ENT-02 | Entrada Catracas VIP | Acesso / VIP | 30 |
| CAM-ENT-03 | Entrada Pista Principal | Acesso / Geral | 30 |
| CAM-ENT-04 | Entrada Perímetro Leste | Acesso / Leste | 30 |
| CAM-FLUXO-01 | Controlo de Acesso & Densidade Oeste | Setor Oeste | 60 |
| CAM-FLUXO-02 | Controlo de Acesso & Densidade Central | Setor Central | 60 |
| CAM-FLUXO-03 | Controlo de Acesso & Densidade Leste | Setor Leste | 60 |

As posições 3D, o status inicial e as métricas usadas como fallback também estão definidos no código. Esses valores não comprovam que exista uma câmera física instalada, ligada ou transmitindo.

## Dados consultados na API

O hook `src/hooks/useCameraTelemetry.ts` consulta `GET /api/v1/venue/cameras` e associa as câmeras retornadas pelo Backend às configurações locais pelo identificador.

Quando existe zona e última leitura correspondentes, o painel apresenta os dados retornados pela API, como contagem, tempo de espera, densidade, status e confiança.

Quando não há zona ou leitura correspondente, o painel apresenta as métricas configuradas localmente e sinaliza que são valores simulados. A consulta é repetida em intervalos de 10 segundos, com pausa enquanto a página está oculta.

## Análise de arquivo de vídeo

Ao selecionar **Analisar vídeo** em um cartão de câmera, a aplicação abre `CameraVideoModal`. Nessa janela, o operador escolhe um arquivo de vídeo no próprio computador. O vídeo é carregado pelo navegador e analisado com o modelo ONNX; o arquivo não é recebido pelo Frontend como uma transmissão de câmera ao vivo.

O operador pode ajustar as regiões de fila e estande desenhadas sobre o vídeo. As detecções e as coordenadas são sincronizadas com o Backend durante a reprodução. Os detalhes desse fluxo estão em `ANALISE_DE_VIDEO_E_YOLO.md`.

## Limites da integração física

No código desta versão não foi identificada integração direta com câmeras por RTSP, ONVIF ou SDK de fabricante. Também não há configuração de endereço IP, usuário ou senha de câmera no Frontend.

Portanto, não afirmar que as sete câmeras configuradas estão instaladas ou transmitem imagens ao vivo. O cenário demonstrado utiliza arquivos de vídeo selecionados pelo operador e dados de telemetria retornados ou simulados conforme indicado na interface.

## Informações de infraestrutura a confirmar

Preencher estes dados apenas se equipamentos físicos fizerem parte do escopo efetivamente implantado:

- Modelos de câmera utilizados: [PREENCHER]
- Dispositivo de borda: [PREENCHER]
- Topologia e infraestrutura de rede: [PREENCHER]
- Alimentação elétrica, PoE ou UPS: [PREENCHER]
- Altura, ângulo e posição de instalação: [PREENCHER]
- Responsável pela instalação e manutenção: [PREENCHER]

Caso não existam câmeras físicas no MVP, registrar que a demonstração é feita com vídeos de teste, sem preencher os campos com modelos hipotéticos.
