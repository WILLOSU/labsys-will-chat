# labsys-will-chat

Estudo prático: um chat pronto (o **Will**) dentro de outros sistemas (o **LabSys** e o **Portal do Produtor**), usando **iframe**.

Cenário inventado de um laboratório de FIV (fertilização in vitro) de embriões. Página de estudo que explica a teoria: [Um chat dentro do outro: iframe](https://willosu.github.io/estudos/iframe-chat.html).

## Os 4 sites

Cada site roda numa porta diferente. Pro navegador, porta diferente = site diferente. É isso que deixa testar o CORS e o frame-ancestors de verdade.

| Site               | Endereço                        | Papel                                            |
| ------------------ | ------------------------------- | ------------------------------------------------ |
| LabSys             | http://localhost:3000           | sistema interno do laboratório (recebe o chat)   |
| Portal do Produtor | http://localhost:3001           | site do cliente (recebe o mesmo chat, outra cor) |
| Will               | http://localhost:4000/chat.html | o projeto do chat: tela + endpoints + segurança  |
| Site estranho      | http://localhost:5000           | site de fora, pra testar o bloqueio              |

## Como rodar

```bash
npm install          # baixa o Express (só na primeira vez)
npm start            # liga os 4 sites
npm run staging      # liga os 4 sites no modo teste (faixa amarela no chat)
```

Pra desligar: `Ctrl+C` no terminal.

## Roteiro de teste: cada termo funcionando

| Termo                 | Onde ver                        | Deu certo quando                           |
| --------------------- | ------------------------------- | ------------------------------------------ |
| Caminho B (iframe)    | localhost:3000                  | o chat aparece na caixa da direita         |
| div                   | labsys/index.html               | a janela fica dentro da caixa .div-do-chat |
| Endpoint enviar       | escreve no chat e envia         | o Will responde                            |
| Sessão / persistir    | aperta F5                       | a conversa continua lá                     |
| Paginação             | manda 6 mensagens               | aparece "ver mensagens antigas"            |
| Gota                  | bolinha azul no canto           | o chat abre e fecha                        |
| Motion                | clica na gota                   | a janela abre com animação                 |
| Tag / ?cor=           | compara 3000 com 3001           | LabSys azul, Portal verde                  |
| "1 linha no Portal"   | portal/index.html               | o chat entra com a mesma linha             |
| Caminho A (endpoints) | localhost:3000/caminho-a.html   | chat feito no LabSys, chamando o Will      |
| CORS                  | localhost:5000, teste 2         | aparece BLOQUEADO pelo CORS                |
| frame-ancestors       | localhost:5000, teste 1         | a janela fica vazia (F12 mostra o aviso)   |
| Staging               | npm run staging                 | faixa amarela AMBIENTE DE TESTE            |

## Onde fica cada coisa

```
labsys-will-chat/
├─ iniciar.js            liga os 4 sites
├─ will/
│  ├─ servidor.js        endpoints, CORS, frame-ancestors, conversas salvas
│  └─ publico/chat.html  a tela do chat (vai dentro do iframe)
├─ labsys/
│  ├─ index.html         Caminho B: div + 1 linha de iframe + gota
│  └─ caminho-a.html     Caminho A: chat feito do zero chamando os endpoints
├─ portal/index.html     o mesmo chat em outro sistema, só mudando a cor
├─ site-estranho/        tenta usar o chat e é barrado
└─ dados/conversas.json  criado sozinho ao mandar a 1ª mensagem (fica fora do Git)
```

## Próximo passo

Projeto 2: trocar as respostas prontas do Will por uma IA de verdade.
