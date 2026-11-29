# Representação de câmeras e hardware no Frontend

Este documento descreve o que está cadastrado no código do Frontend enviado. A lista abaixo é uma configuração visual usada pelo dashboard; não é um inventário de equipamentos físicos instalados.

## 1. Câmeras representadas na interface

A lista está definida em `src/components/Venue3DScene.tsx`, na constante `HARDWARE_CAMERAS`.

| Código | Nome exibido | Setor | FPS configurado na interface |
|---|---|---|---:|
| CAM-ENT-01 | Entrada Portão A (Perímetro Norte) | Acesso / Perímetro Norte | 30 |
| CAM-ENT-02 | Entrada Catracas VIP | Acesso / VIP | 30 |
| CAM-ENT-03 | Entrada Pista Principal | Acesso / Geral | 30 |
| CAM-ENT-04 | Entrada Perímetro Leste | Acesso / Leste | 30 |
| CAM-FLUXO-01 | Controlo de Acesso & Densidade Oeste | Setor Oeste | 60 |
| CAM-FLUXO-02 | Controlo de Acesso & Densidade Central | Setor Central | 60 |
| CAM-FLUXO-03 | Controlo de Acesso & Densidade Leste | Setor Leste | 60 |

Os valores de posição 3D, status e métricas iniciais também são definidos no código. Não devem ser interpretados como medições de câmeras físicas.

## 2. O que é consultado na API

O hook `src/hooks/useCameraTelemetry.ts` consulta `GET /api/v1/venue/cameras` a cada 10 segundos, enquanto a página está visível. A resposta da API é associada aos identificadores locais das câmeras.

Quando há uma leitura vinculada a uma zona, o painel exibe os valores recebidos da API, como quantidade de pessoas, espera, densidade, status e confiança informada pela API.

Quando não existe zona correspondente ou leitura disponível, o Frontend apresenta as métricas estáticas configuradas em `HARDWARE_CAMERAS` e marca os valores como simulados.

## 3. Ausência de integração física nesta versão

No código enviado não foi encontrada conexão direta com câmeras físicas por RTSP, ONVIF ou SDK de fabricante. Os FPS e posições são dados de apresentação. Não há configuração de IP, usuário/senha de câmera ou dispositivo de borda no Frontend.

A análise de vídeo deve ser descrita conforme o fluxo implementado no Backend e no serviço de IA. Não afirmar que as sete câmeras listadas estão transmitindo ao vivo.

## 4. Dados que precisam ser confirmados pela equipe

Preencher somente se houver equipamentos físicos definidos ou homologados:

- Modelos reais de câmera: [PREENCHER]
- Dispositivo de borda utilizado: [PREENCHER]
- Topologia e infraestrutura de rede: [PREENCHER]
- Alimentação elétrica/PoE/UPS: [PREENCHER]
- Altura, ângulo e posição de instalação: [PREENCHER]
- Responsável pela instalação e manutenção: [PREENCHER]

Se o projeto continuar utilizando vídeos simulados e não houver câmeras físicas no escopo do MVP, informar isso explicitamente em vez de preencher os campos com modelos hipotéticos.
