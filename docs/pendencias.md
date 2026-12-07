# Pendências

Coisas anotadas para ver depois, fora do trabalho em andamento.

## Subir a barra de gavetas para o pacote (SideRail / SidePanel)

- **Origem:** pedido do Marketing, anotado em 2026-10-04.
- **Pedido:** a barra de gavetas agora existe no Slides e no Marketing, com o mesmo desenho. Pela regra da cozinha, ela deveria subir para o `@deckdoo/design` como `SideRail` / `SidePanel`.
- **Estado:** feito em 2026-11-03 (v0.10.0).
- **Próximo passo:** comparar as duas implementações (Slides e Marketing), extrair o desenho comum para o pacote e só então trocar os apps para consumi-lo.

## `Progress` com `color="inverse"` sai vazio

- **Origem:** Marketing, 2026-10-04 (fase 3, tela da Marca).
- **Pedido:** com `color="inverse"`, o Mantine grava a palavra `inverse` no estilo inline da barra, e ela vence a variável do tema: a barra fica vazia. O Marketing usa `color="var(--dd-inverse)"` enquanto isso.
- **Estado:** feito em 2026-11-03 (v0.10.0).

## `label` em todas as cenas

- **Origem:** Marketing, 2026-10-04 (acesso negado e cenas de espera).
- **Pedido:** só o `SceneEmpty` aceita `label`. `SceneLocked`, `SceneGenerating`, `SceneDone`, `SceneNoResults` e `SceneAllClear` têm o rótulo fixo em português, e um app com catálogo em inglês não consegue traduzir. O Marketing pôs o `SceneLocked` num wrapper `aria-hidden`.
- **Estado:** feito em 2026-11-03 (v0.10.0).

## `null` do tema: o contrato diz claro, o pacote diz sistema

- **Origem:** Slides, 2026-11-03 (adoção da v0.10.0).
- **Pedido:** o contrato do control plane (`EloquentCore/docs/contrato-app-externo.md`, "O `preferredColorScheme` e o clarão") diz que `null` é "nunca escolheu" e que quem nunca escolheu vê o **claro** ("o tema do sistema não entra"; com o Mantine, `defaultColorScheme="light"`). O `useColorSchemePreference` aplica `null` como `"auto"` (sistema), o README manda `defaultColorScheme="auto"`, e o `UserMenu` oferece "Sistema", que grava `null`. Os apps seguem o pacote; um dos dois documentos precisa mudar para os apps não divergirem.
- **Estado:** feito em 2026-11-03 (v0.11.0). Vale o contrato (o hub já tinha mudado, na 0.3.48 do EloquentCore): `useColorSchemePreference` aplica `null` como claro, e um `"auto"` que tenha ficado no cache vira claro; o seletor (`AppearanceControl` e o do `UserMenu`) tem só Claro e Escuro; o README manda `defaultColorScheme="light"`.
- **Para os apps:** quebra de tipo de propósito. `AppearanceValue` agora é `"light" | "dark"`: o `next === "auto" ? null : next` da gravação vira só `next` (o compilador aponta onde), e `labels.auto` saiu. No `main.tsx`, `defaultColorScheme="light"`. O `value` ainda aceita o `colorScheme` do Mantine como vem.

## `StatusScreen` dentro do `AppShell`

- **Origem:** Slides, 2026-11-03 (acesso negado dentro do cabeçalho da suíte).
- **Pedido:** a `StatusScreen` tem `min-height: 100vh`, e dentro do `AppShell` (abaixo do `SuiteHeader`) a página rola a altura do cabeçalho. O Slides envolve num `.access-screen` que troca a altura para `calc(100dvh - var(--app-shell-header-height))`. Também não há jeito declarado de tirar a marca de cima (o cabeçalho já a mostra): `brand={null}` cai no `Logo` pelo `??`, e só `brand={false}` some. Sugestão: uma prop (`inShell`, ou `className` + `brand={false}` documentado).
- **Estado:** feito em 2026-11-03 (v0.11.0). `<StatusScreen inShell>`: altura `calc(100dvh - var(--app-shell-header-height))`, sem marca e como `div` (o `AppShell.Main` já é o `main`); `brand` e `component` ainda mandam. `brand={null}` agora tira a marca, como `false`. Ganhou `className`.
- **Para o Slides:** o `.access-screen` e o `brand={false}` saem; `component="div"` também.

## Texto do `NOT_ENTITLED` sem a lista

- **Origem:** Slides, 2026-11-03 (`ApiErrorNotice`).
- **Pedido:** o `ACCESS_DENIAL_TEXT.NOT_ENTITLED.body` aponta para os apps "abaixo", e um alerta curto (a negação que chega no meio de uma tela, sem a `AppList`) não tem lista. O Slides mantém um texto próprio sem essa parte. Sugestão: um `bodyWithoutList` (ou `short`) no mesmo registro.
- **Estado:** feito em 2026-11-03 (v0.11.0). Todo código de `ACCESS_DENIAL_TEXT` tem `short` (tipo `AccessDenialText`), igual ao `body` menos no `NOT_ENTITLED`, onde não fala da lista. O `AccessDenied` usa o `short` sozinho quando não recebe `services`.
- **Para o Slides:** o `INLINE_BODY` do `ApiErrorNotice` vira `ACCESS_DENIAL_TEXT[code].short`.

## Gavetas: chave tipada e item de pé da barra

- **Origem:** Slides, 2026-11-03 (`studio/SidePanels.tsx`).
- **Pedido:** `requestPanel` e `usePanelRequests` falam `string`, então o app embrulha os dois para amarrar às chaves dele (o `SideRail` já é genérico em `K`). E o pé da barra (o seletor de layout do Slides, um `Menu`) não tem peça: o app repete o botão com as classes `dd-rail-item`/`dd-rail-icon`/`dd-rail-label`. Sugestão: `requestPanel<K>`/`usePanelRequests<K>` genéricos e um `RailButton` exportado.
- **Estado:** feito em 2026-11-03 (v0.11.0). `requestPanel<K>` e `usePanelRequests<K>(open, event, keys?)`: com `keys`, só as chaves da lista chegam a `open`, já como `K` (o `isPanelKey` do Slides fica no pacote). `RailButton` exportado (ícone, rótulo, `active`; repassa `ref`, então serve de alvo de `Menu.Target`); o `SideRail` usa ele por dentro.
- **Para o Slides:** os dois embrulhos de `SidePanels.tsx` podem sair (ou ficar finos, só para fixar o evento), e o `LayoutSwitch` troca o `UnstyledButton` com as classes por `<RailButton icon={…} label="Layout" aria-label="Layout da tela" />`.

## `SystemNotice` fora de coluna flex

- **Origem:** Marketing, 2026-11-03 (adoção da v0.10.0, conversa do Assistente).
- **Pedido:** o `.dd-chat-notice` só se centraliza com `align-self: center`, isto é, quando o pai é uma coluna flex. Na conversa do Assistente o aviso fica numa coluna em bloco (`max-width: 760px; margin-inline: auto`) e no compositor, e lá ele ocupava a largura toda. O Marketing pôs `width: fit-content; margin-inline: auto` por cima, nos dois lugares. Sugestão: o pacote levar as duas linhas no `.dd-chat-notice`, que funcionam com pai flex ou em bloco.
- **Estado:** feito em 2026-11-03 (v0.11.0). O `.dd-chat-notice` leva `width: fit-content; margin-inline: auto`, além do `align-self: center`.
- **Para o Marketing:** as duas sobrescritas saem.

## Gaveta: quando flutuar depende do app, não da janela

- **Origem:** Marketing, 2026-11-03 (bancada do Estúdio).
- **Pedido:** a gaveta flutua abaixo de `62em` de janela, fixo no CSS. No Marketing a barra lateral do app (260px) come o palco, e entre 62em e 75em a gaveta encaixada espremeria a peça; o Marketing liga a flutuação em `75em` com `.elq-bench .dd-drawer` e repete o número num `matchMedia` (a gaveta de saída só abre onde encaixa). Sugestões: medir o contêiner e não a janela (container query no pai da barra), ou uma variável/prop para o ponto; e um `className` no `SidePanel`, porque hoje o ajuste de densidade do app (rótulos de campo, acordeão) tem de ir por seletor descendente.
- **Estado:** feito em 2026-11-03 (v0.11.0). A classe `dd-bench` na linha com o palco, a gaveta e a barra a torna contêiner (e `position: relative`), e a gaveta flutua abaixo de 960 px **dela** (`DRAWER_FLOAT_BELOW`, `60em` na container query), com a barra lateral do app já descontada. Sem `dd-bench`, vale a janela (62em), como antes. Para outro ponto, ou para o JS saber: `useDrawerFloats(bench, below?)` mede a bancada com `ResizeObserver`, e `SidePanel floating={…}` passa por cima do CSS. `SidePanel` e `SideRail` ganharam `className`.
- **Para o Marketing:** `dd-bench` na `.elq-bench` (que já é `position: relative`); a regra de `75em` e o `matchMedia` saem — `useDrawerFloats(bench)` diz se a gaveta de saída encaixa (ou `useDrawerFloats(bench, N)` + `floating`, se 960 px de bancada não servir). A densidade vai por `className` no `SidePanel`.

## `SuiteService.kind` mais estreito que o contrato

- **Origem:** Marketing, 2026-11-03 (`AppSwitcher` e `AppList`).
- **Pedido:** o contrato de `GET /api/me/services` manda `kind` como texto (o app valida `z.string()`), e o `SuiteService` do pacote aceita só `"app" | "external"`. O Marketing converte (o que não é `external` vira `app`) antes de passar a lista. Sugestão: `kind: "app" | "external" | (string & {})`, já que a peça só testa `=== "external"`.
- **Estado:** feito em 2026-11-03 (v0.11.0). `kind: "app" | "external" | (string & {})`: as peças só testam `=== "external"`.
- **Para o Marketing:** a conversão sai; a lista do `z.string()` passa direto.

## Sublinhado no link da marca do `SuiteHeader`

- **Origem:** Pages, 2026-11-04 (conferência no navegador).
- **Pedido:** `.dd-suite-brand a` não tira o `text-decoration` do link. Com só o logotipo (máscara) o
  sublinhado não aparece; com o nome do produto ao lado (o Pages põe "Pages"), aparece. O Pages
  contorna com `text-decoration: none` no próprio `BrandMark`.
- **Estado:** não iniciado.

## `SideBar` sem menu no celular

- **Origem:** Marketing, 2026-11-04 (adoção da v0.12.0).
- **Pedido:** abaixo de 48em a `SideBar` vira o topo da página e mostra tudo: `top`, a navegação inteira e o `foot`. No Marketing isso empurra a página para baixo da dobra, então a navegação fica atrás de um botão de menu. O botão mora dentro de `brand`, e o estado aberto vai por `className` (`elq-side--open`). Uma regra local esconde `.dd-side-top`, `.dd-side-scroll` e `.dd-side-foot` enquanto o menu está fechado. Sugestão: a `SideBar` ter o menu do celular, com o botão no `.dd-side-head` no lugar do botão de recolher, fechando ao navegar, e o rótulo em `labels`.
- **Também:** a `.dd-side-brand` tem `overflow: hidden`, que corta o anel de foco de um controle posto em `brand` (o Marketing põe o `AppSwitcher` ao lado da assinatura). O Marketing compensa com um respiro de 3px.
- **Estado:** não iniciado.

## Tag `v0.12.0` saiu sem `dist/`

- **Origem:** Marketing, 2026-11-04.
- **Pedido:** a tag foi criada à mão sobre o commit da `main` (`6a6c6b6`), e a `main` não leva a `dist/`. O pnpm não compila dependência, então o app recebeu o pacote sem o código pronto. As tags anteriores ficam no commit "vX.Y.Z (dist)" que o `scripts/release.mjs` cria.
- **Estado:** corrigido em 2026-11-04 pela sessão do Marketing, com o sim do usuário. O commit `57daf12` ("v0.12.0 (dist)") foi feito sobre o `6a6c6b6`, a tag anotada foi refeita nele, e o push da tag foi forçado. A `main` não mudou. Para as próximas versões, usar `pnpm release X.Y.Z`.

## Bots: a página do bot, com a linha direta

- **Origem:** EloquentCore, 2026-12-07 (`docs/bots-e-board.md`, P7; fase B1b).
- **Pedido:** a vista "A turma" (`playground/bots/Estudo.tsx`) mostra cada bot num cartão com o papel, e a conversa só existe dentro de um card (`CardChat`, em `card.tsx`). O Core vai servir uma conversa contínua por bot e pessoa (a "linha direta": sempre a mesma, sem "nova conversa", resumida de tempos em tempos), a memória do bot, os lembretes abertos dele e o diário (o que fez, quando, em que card, o que avisou e a quem). Falta a tela onde isso aparece.
- **Sugestão:** clicar num bot da turma abre a página dele: a conversa em primeiro plano, com a mesma peça de chat do card, e ao lado Memória, Lembretes e Diário. Na conversa, o desfecho de um card entra como uma linha com a etiqueta do card (não a conversa do card inteira), e a pergunta endereçada à pessoa aparece ali também. Com o DuDoo, essa conversa é a porta de "dar o card": o campo da home pode ser o começo dela.
- **Estado:** feito em 2026-12-07, no estudo (`playground/bots/`, `/bots.html`), sem commit ainda. Vista "O bot" (`botpage.tsx`, `#bot`); clicar num bot da turma abre a dele. Três colunas: o bot (rosto, papel, o que faz agora, quantos cards em cada casa), a linha direta (a mesma peça `Chat` do card, com "Resumido até aqui") e, ao lado, Memória, Lembretes, Diário e Sabe fazer. O desfecho de um card entra como linha com a etiqueta do card (`CardTag`: mostra a casa de agora e abre o card); a pergunta endereçada a você aparece ali com os botões; pedido que é trabalho vira card na hora, com a etiqueta. Na home, "Conversar" abre a linha do DuDoo. Para o Core: a conversa é só de quem fala ("a equipe vê o diário"), e a memória do workspace mora dentro da página do bot (escopo "este bot | Workspace todo"), não numa tela à parte.

## Bots: a sala (o chat em grupo da mesa)

- **Origem:** EloquentCore, 2026-12-07 (`docs/bots-e-board.md`, P8; fase B3b).
- **Pedido:** hoje a entrada por texto é o campo "O que precisa ser feito? Vira um card." (`give`, em `home.tsx` e `Estudo.tsx`, com "DuDoo escolhe"). O Core vai servir uma sala por mesa, com as pessoas e os bots dela: `@nome` chama só aquele bot; sem menção, responde o bot líder, que resolve ou encaminha; `@todos` pede uma rodada única em que cada bot responde curto ou passa; o pedido que exige trabalho vira um card, que aparece na sala com o estado ao vivo, e o desfecho dele volta para a sala. Bot não chama bot na sala: a passagem é pela mesa.
- **Sugestão:** uma vista "A sala", ou um painel ao lado da mesa. O que desenhar: a menção com os rostos na lista de sugestões; o bot que passa a vez sem poluir a conversa (um sinal discreto, não uma fala); o card nascendo de uma mensagem (a animação de dar a carta, `fresh`, já existe); a etiqueta de card dentro da conversa, com o estado e o clique que abre; a rodada de `@todos` com as respostas curtas agrupadas.
- **Estado:** feito em 2026-12-07, no estudo (`playground/bots/`, `/bots.html`), sem commit ainda. Vista "A sala" (`sala.tsx`, `#sala`). `@` abre a lista com os rostos (setas, Tab, Enter, Esc) e `@todos` no topo; sem menção responde o DuDoo; `@Nome` só aquele bot; `@todos` vira um bloco só ("Rodada de @todos"), com quem falou em uma linha cada e quem passou a vez numa linha de rostos ("Lupa, Pena, Selo passaram a vez"). Trabalho pedido vira card com a etiqueta ao vivo (passa a "Fazendo" sozinho). Ao lado: "Na mesa, ao vivo" (os cards de que a sala fala) e "Quem responde" (as quatro regras, incluindo bot não chama bot). Para o Core: a pergunta de um card aparece na sala com Devolver e Aprovar para quem ela é endereçada; para os outros, só a etiqueta "Espera Caio".

## Bots: hora marcada no card (lembrete e rotina)

- **Origem:** EloquentCore, 2026-12-07 (`docs/bots-e-board.md`, P6; fase B1b).
- **Pedido:** o `Stage` de `data.ts` tem quatro casas, e a dica da fila diz "Espera um bot ou outro card". O Core vai servir o lembrete que o próprio bot marca ("conferir na quinta às 18h se o cliente respondeu": a hora, a nota, quem marcou, e a pessoa pode cancelar) e a rotina que repete (toda sexta, o relatório). O card que dorme até a hora marcada não tem cara, e o deck "Rotina da semana" não mostra que os cards dele se repetem.
- **Sugestão:** uma etiqueta de relógio no card ("volta qui 18h") enquanto ele espera na fila, e a dica da fila ganha "ou uma hora marcada". Na bancada, a lista dos lembretes abertos do card, com cancelar. No card de rotina, a marca da recorrência ("toda sexta, 9h"). E um registro discreto na conversa para a rodada que acordou e não tinha o que avisar ("Conferiu às 9h. Nada novo."), porque ser acordado não obriga o bot a falar.
- **Estado:** feito em 2026-12-07, no estudo (`playground/bots/`, `/bots.html`), sem commit ainda. `CardMarks` em `card.tsx`: etiqueta de relógio "volta qui 18h" na frente do card (mesa, leque, card aberto) e a marca da rotina ("toda segunda, 8h", ícone de repetir, também no chip do deck de rotina). A dica da fila virou "Espera um bot, outro card ou uma hora marcada". Aba Lembretes na bancada do card e na página do bot (hora, o que vai conferir, quem marcou, Cancelar). Na conversa, linhas discretas de relógio: "Marcou para qui 18h: conferir…" e "Conferiu às 9h. Nada novo.". Exemplo: card "Confirmar a arte com a cliente" (c19).

## Bots: os estados parado e cancelado

- **Origem:** EloquentCore, 2026-12-07 (`docs/bots-e-board.md`, P1, P4 e "Estado e etapa"; fases B2 e B3).
- **Pedido:** `Stage = "fila" | "fazendo" | "vez" | "pronto"` (`data.ts`), com `STAGE_TONE` e `STAGE_MOOD`. No Core, o run que bate num teto (passos, tempo, crédito) ou que falha não some nem vira erro mudo: fica **parado**, esperando uma pessoa. E o card pode ser **cancelado**. Nenhum dos dois tem cara no estudo, e a regra da marca é não ter cara de erro.
- **Sugestão:** o parado mora na coluna "Sua vez", com outro tom e o motivo numa linha ("Parou no teto de 60 créditos", "O envio falhou 3 vezes"), e os botões Continuar, Devolver e Cancelar no lugar do verbo da pergunta. O olhar do bot fica dentro do vocabulário que já existe (esperando ou de-canto). O cancelado sai da mesa; dizer onde ele fica (no deck guardado, esmaecido?).
- **Estado:** feito em 2026-12-07, no estudo (`playground/bots/`, `/bots.html`), sem commit ainda. O parado não é uma casa: mora em "Sua vez" com o tom de perigo (anel, pílula "Parado", olhar de-canto), o motivo em uma linha ("Parou no teto de 60 créditos", "O envio falhou duas vezes") e, no card aberto, feito/gasto/falta com Continuar (ação principal), Devolver e Cancelar. O cancelado sai da mesa: fica no deck (por último no leque, tracejado e riscado, com "· 1 cancelado" na conta) e numa gaveta "Cancelados" no pé da mesa, com Reabrir; os avulsos só na gaveta. Toda decisão grava uma linha na conversa. Para o Core: `halt` (motivo, detalhe, ação) num card em `vez`, e `cancelado` como estado fora das quatro casas (não conta no progresso do deck).

## Bots: de quem é a vez (o produto é de equipe)

- **Origem:** EloquentCore, 2026-12-07 (`docs/bots-e-board.md`, decisão 1; fase B1).
- **Pedido:** o estudo é de uma pessoa só: `who: "voce"` vira "Vc" (`Who`, em `card.tsx`), a home diz "4 cards esperam você" e a mão é "Na sua mão". No Core, a pergunta de um card vai para uma pessoa ou um papel (o dono do card, a pessoa fixa da etapa), e as outras pessoas da equipe veem o card parado na vez de alguém. Quem respondeu fica registrado.
- **Sugestão:** no card em "Sua vez", o avatar e o nome de quem precisa responder. A mão mostra só as minhas; a mesa ganha o filtro "minhas ou de todos". Na conversa, a fala de cada pessoa leva o nome e o avatar dela. Depois do sim, a linha "Ana aprovou, seg 10h20".
- **Estado:** feito em 2026-12-07, no estudo (`playground/bots/`, `/bots.html`), sem commit ainda. Card que espera outra pessoa mostra a pílula com o avatar e o nome ("Espera Caio") e, na caixa da pergunta, "Pergunta para Caio"; os botões de decidir só aparecem para quem é a vez. A mão da home e a vista Sua vez trazem só as minhas ("Mais 3 esperam outras pessoas"). Na mesa, filtro "De todos | Minhas": em "De todos" a coluna se chama "Vez de alguém". Fala de pessoa na conversa leva nome e avatar (`PersonFace`), e a decisão vira a linha "Caio aprovou · seg 10h20". Para o Core: o card precisa de `owner` e a pergunta de `to`; sem `to`, é do dono do card.

## Bots: o que o bot pode, no criador

- **Origem:** EloquentCore, 2026-12-07 (`docs/bots-e-board.md`, P1, P3 e "Persona e instruções em Markdown"; fases B1 e B4).
- **Pedido:** o criador (`maker.tsx`) tem o rosto, o nome, o papel, a personalidade, o modelo e as ferramentas em chips (`TOOLS`). O Core serve mais do que isso, e é o que decide a confiança no bot: de cada ferramenta, o efeito (lê, escreve, envia) e a regra (faz sem perguntar, pergunta antes, nunca); o teto por dia e por card; as skills; as instruções de operação, separadas da personalidade; o volume de avisos (o padrão é quieto); e a importação de uma pasta (`SOUL.md`, `AGENTS.md`, `MEMORY.md`, `skills/`). Dos oito chips, Navegador, Planilhas e Anúncios não têm ferramenta no Core hoje; o Navegador depende da decisão 13 do doc. A lista de modelos vem do Core, e os nomes do estudo são exemplo.
- **Sugestão:** um painel "O que ele pode", com cada grupo de ferramenta e as três posições, começando no mais apertado (só ler; tudo que envia para fora pergunta). Um painel "Limites" (tetos e volume de avisos). "Sabe fazer", com as skills. E "Trazer um bot", ao lado do sorteio, para a pasta importada.
- **Estado:** feito em 2026-12-07, no estudo (`playground/bots/`, `/bots.html`), sem commit ainda. `maker.tsx` (`#criar`). "Instruções" separado de "Personalidade"; painel "O que ele pode": uma linha por ferramenta, com o efeito (Lê, Escreve, Envia) e três posições (Faz sozinho, Pergunta, Nunca), começando no mais apertado (ler sozinho, escrever e enviar perguntando); criar regra é travado em "Pergunta sempre". Navegador, Planilhas e Anúncios aparecem como "Em breve", desligados. "Limites": teto por dia, teto por card e volume de avisos (Quieto, Normal, Falante). "Sabe fazer": as skills em chips. "Trazer um bot": a pasta (SOUL.md, AGENTS.md, MEMORY.md, skills/) e o que cada arquivo vira. O modelo diz "A lista vem do workspace". O cartão do bot mostra os grupos liberados e a conta "Faz sozinho 1 · pergunta 6 · nunca 0".

## Bots: a memória em dois níveis

- **Origem:** EloquentCore, 2026-12-07 (`docs/bots-e-board.md`, P2; fase B1b).
- **Pedido:** a aba Memória da bancada (`Bench`, em `card.tsx`) tem "Usou neste card" e "Quer lembrar", com Dispensar e Guardar ("Guardado na memória do workspace."). No Core, a proposta é a escrita em dois níveis: a nota comum (o que o bot aprendeu sobre um cliente, um card, uma pessoa) é gravada sem pergunta, com autor, histórico e Desfazer; a pergunta fica só para o que vira regra, isto é, o que passa a entrar em toda rodada ou vale para o workspace. O exemplo do estudo ("As quintas às 9h abrem mais e-mails nesta lista") é nota, não regra. A decisão ainda está em aberto no doc (decisão 3).
- **Sugestão:** três blocos na aba: "Usou neste card", "Anotou" (com Desfazer em cada linha) e "Quer que vire regra" (com Dispensar e Guardar). Fora do card, falta a tela da memória (as regras e as notas, por bot e do workspace, com quem gravou) e a das skills.
- **Estado:** feito em 2026-12-07, no estudo (`playground/bots/`, `/bots.html`), sem commit ainda. Aba Memória da bancada em três blocos: "Usou neste card" (as regras que entraram), "Anotou" (nota do bot, com quem e quando, e Desfazer) e "Quer que vire regra" (a frase proposta, Dispensar e Guardar). Fora do card, na página do bot: regras e notas por escopo ("este bot | Workspace todo"), cada uma com quem gravou e quando, e a aba "Sabe fazer" com as skills, de onde vieram e quem usa. Para o Core: nota grava sozinha e dá para desfazer; regra só com o sim de uma pessoa (no criador, a linha travada diz o mesmo).

## Bots: a conversa durante a rodada e depois do resumo

- **Origem:** EloquentCore, 2026-12-07 (`docs/bots-e-board.md`, P5 e P7; fases B1 e B1b).
- **Pedido:** no `CardChat` (`card.tsx`), a fala entra, o bot "escreve" e responde em 1,4 s. No Core, a mensagem que chega enquanto o bot trabalha não o interrompe: espera a próxima rodada, e várias mensagens seguidas recebem uma resposta só. E a conversa longa é resumida para o modelo, mas a transcrição inteira continua na tela.
- **Sugestão:** na fala enviada durante o trabalho, o estado "na fila: entra quando a Pena terminar este passo". Na conversa longa, a marca "Resumido até aqui", com o que veio antes recolhido e um clique para abrir.
- **Estado:** feito em 2026-12-07, no estudo (`playground/bots/`, `/bots.html`), sem commit ainda. No `Chat` de `card.tsx`: fala enviada com o bot em "Fazendo" fica esmaecida com "na fila: entra quando a Pena terminar este passo"; quando o passo acaba, entra uma linha discreta "Leu o que você escreveu" e uma resposta só (não uma por fala). A marca "Resumido até aqui" mostra o resumo em duas linhas e "Ver as 6 falas de antes", que abre o anterior no lugar (vale no card, na linha direta e na sala). Exemplo: card "Carrossel de 5 telas" (c03).

## Bots: colunas por estado ou por etapa (o board)

- **Origem:** EloquentCore, 2026-12-07 (`docs/bots-e-board.md`, decisão 5 e "Colunas são etapas; o estado fica no card"; fase B3).
- **Pedido:** no Core, o board tem etapas configuráveis (pedido, pesquisa, texto, arte, revisão de marca: o `LIFE` do `Estudo.tsx`), cada uma com quem faz, as skills, o modo e a conferência na saída. O estado do run (na fila, fazendo, sua vez, pronto) é outro campo do card. A mesa mostra as colunas de um jeito ou de outro, sem perder nenhum, e o que existe hoje vira um dos dois modos, sem mexer no que já está aprovado. (1) Seletor de colunas na barra da mesa, ao lado das raias: "Por estado | Por etapa". Por estado é a mesa de hoje, com os cards de todos os boards; o card ganha a etiqueta da etapa ("Arte · 3 de 5"); as colunas não aceitam arrastar (o estado é do motor), arrastar para um deck continua. Por etapa são as colunas de um board, escolhido num seletor; o card leva a pílula do estado; o cabeçalho da coluna mostra o nome, o rosto de quem faz (ou a pessoa), a contagem e se a etapa segue sozinha ou para e pergunta; arrastar de uma coluna para outra é mover à mão, com o caso em que a conferência devolve o card. Os pontos de passos do card passam a ser as colunas do board. (2) Raias: por estado ficam como estão (a raia por bot é de quem está com o card agora); por etapa, opinar. (3) Filtro de bots no alto da mesa, nos dois modos: a fileira de rostos da vista "O bot", mais de um por vez; com um só, o atalho "Abrir o bot"; em tela estreita faz o papel da raia por bot. (4) O board simples do card avulso, "Geral": Pedido, Fazendo e Pronto, em que o Fazendo usa "o bot do card". (5) Montar um board: a tela de criar e editar as colunas (nome, quem faz, skills, modo, conferência na saída), com a ordem mudada arrastando.
- **Sugestão:** em `data.ts`, o card ganha o board e a etapa atual; o `stage` continua sendo o estado; o `bot` passa a vir da etapa (ou do card, na coluna "o bot do card"). Um deck pode ter cards de mais de um board. Para opinar: qual modo abre por padrão (a proposta é por estado na mesa geral e por etapa quando se abre um board), o nome do seletor, as raias no modo por etapa e onde mora o seletor de board em relação à prateleira de decks.
- **Estado:** feito em 2026-12-07, no estudo (`playground/bots/`, `/bots.html`), sem commit ainda. Na barra da mesa (`#mesa`), o seletor "Por estado | Por etapa" ao lado das raias. **Por estado** é a mesa de antes, sem mudança de desenho: o card de board com caminho leva a marca da etapa ("Arte · 4 de 7"), e um clique nela abre o board por etapa; os pontos do card são as colunas do board; as colunas não aceitam soltar. **Por etapa**: a barra "Board" (Geral, Conteúdo, Campanhas, com a contagem, "Editar o board" e "Novo board"); cada coluna com o nome, a contagem, o rosto de quem faz (o bot, a pessoa ou o lugar tracejado de "o bot do card"), o modo (segue sozinha, para e pergunta, espera a pessoa) e um escudo que diz a conferência no toque; o card leva a pílula do estado (Na fila, Fazendo, Sua vez, Espera Caio, Parado). Arrastar para outra coluna é mover à mão (`moveCard`, em `data.ts`): para a frente roda a conferência da etapa de onde o card sai e, se falta o que ela pede, o card volta com um salto, o motivo fica nele e sobe um aviso ("A conferência devolveu…: falta a planilha de termos"); para trás conta uma volta ("volta 1 de 3"); as duas coisas vão para a conversa. Exemplos: "Guia de tamanhos para o blog" (sem artefato, volta), "Newsletter de dezembro" (sem prazo, volta), "Stories da pré-venda" (devolvido pela revisão de marca, volta 2 de 3). **Filtro de bots** (`BotFilter`, em `board.tsx`): a fileira de rostos com a contagem, mais de um por vez, e "Abrir <bot>" com um só; abaixo de 760 px a fileira rola de lado e a raia por bot sai das opções. **Geral**: Pedido, Fazendo ("o bot do card") e Pronto; é o board de todo card sem board, e a etapa dele sai do estado. **Montar um board** (`#board`, `BoardMaker`): o caminho resumido à esquerda e, por coluna, o nome, quem faz (um bot, "o bot do card" ou uma pessoa), o modo, as skills e a conferência na saída (o artefato existe e qual, os campos obrigatórios, o teto de voltas); a ordem muda arrastando pela alça ou pelas setas; coluna com card dentro não sai; o Geral não muda (dá para fazer uma cópia). No card aberto, o trilho do board com caminho são as etapas, e o estado fica na pílula. Em `data.ts`: `BOARDS`, `Step`, `Gate`, `card.board`, `card.step`, `stepOf`, `stepLabel`, `gateFail`; o `steps` saiu do card. Não foi desenhado mover de coluna pelo teclado.
- **Para o Core:** (a) Todo board abre em "Pedido" e fecha em "Pronto": são pontas fixas, sem quem faça, e o que se configura é o meio. Por isso o Conteúdo ficou com sete colunas: as cinco do documento, mais "Publicação" (a etapa que para e pergunta, que no `LIFE` aparecia como "Sua vez") e "Pronto". Sem a coluna Pronto, os entregues se empilham na última etapa. (b) Padrão: de acordo, por estado na mesa geral e por etapa ao abrir um board. No estudo, abrir um board é clicar na marca da etapa de um card, em "Por etapa" ou em "Ver na mesa", no editor. (c) Nome do seletor: "Por estado | Por etapa", sem "Colunas" na frente; as raias ao lado já dizem "Raias por…". (d) Raias por etapa: só "por deck" e "sem raias" (o padrão). A raia por bot fica apenas no board que tem a coluna "o bot do card" (o Geral), onde a coluna não diz quem faz; nos outros, o filtro de bots resolve. (e) O seletor de board mora com as colunas, numa barra própria acima dos filtros: o board decide como a mesa é desenhada, e o deck decide quais cards entram. A prateleira fica embaixo e, por etapa, mostra só os decks com cards naquele board, com a contagem daquele board. (f) No board com caminho, o card novo entra no Pedido com o DuDoo, e o `bot` do card muda quando a etapa muda; na etapa de pessoa o card fica em "vez", com a pergunta endereçada a ela, e mantém o último bot. (g) Mover à mão para a frente não pula a conferência; para trás é livre e conta volta. Falta decidir no Core o que acontece ao estourar o teto de voltas: o estudo só mostra a contagem.
