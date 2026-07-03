# Cápsula do Tempo Digital

Site estático (HTML/CSS/JS puro) que mostra uma contagem regressiva até uma
data escolhida e, quando o dia chega, libera a abertura de uma cápsula com
animação e um áudio gravado no passado.

## Estrutura

```
index.html                       # marcação das duas telas (fechada / aberta)
style.css                        # visual (cores, fontes, animações)
script.js                        # contagem regressiva, modo preview, abertura, partículas
assets/                          # coloque o arquivo de áudio aqui
.github/workflows/notify-email.yml  # aviso por e-mail no dia da abertura
robots.txt                       # pede a buscadores para não indexar o site
```

## Como testar localmente

Não precisa de build nem servidor especial. Basta abrir `index.html` no
navegador, ou rodar um servidor simples, por exemplo:

```
python -m http.server 8000
```

e acessar `http://localhost:8000`.

## Modo preview (ver a Tela 2 antes da hora)

Acesse o site com `?preview=true` no final da URL, por exemplo:

```
http://localhost:8000/?preview=true
https://amorimste.github.io/capsula-do-tempo/?preview=true
```

Isso pula a checagem de data e mostra direto a cápsula aberta, com um aviso
amarelo no topo ("MODO PREVIEW"). Use isso para validar a animação, o áudio e
as partículas antes do dia real.

**Depois de validar tudo, "lacre" o site removendo o acesso antecipado:**
abra `script.js` e troque a função `isPreviewMode()` — ela fica logo no topo
do arquivo, com um comentário `>>> REMOVER ANTES DE "LACRAR" DEFINITIVAMENTE <<<`
— para simplesmente `return false;`. Assim ninguém mais consegue ver a
cápsula aberta usando `?preview=true` na URL.

## Como trocar o áudio

1. Coloque seu arquivo de áudio dentro da pasta `assets/`.
2. Por padrão o site espera o arquivo em `assets/mensagem.mp4` (o mesmo
   formato que o WhatsApp exporta para áudios). Se seu arquivo tiver outro
   nome ou formato (`.mp3`, `.m4a`, `.ogg`...), abra `index.html` e ajuste a
   linha:
   ```html
   <source src="assets/mensagem.mp4" type="audio/mp4">
   ```
   trocando o `src` e o `type` (`audio/mpeg` para `.mp3`, `audio/ogg` para
   `.ogg`, etc).

## Como trocar a data de abertura

Abra `script.js` e edite o topo do arquivo:

```js
const CONFIG = {
  unlockDateISO: '2027-07-03T00:00:00-03:00',
};
```

O `-03:00` é o horário de Brasília (fixo, o Brasil não usa mais horário de
verão desde 2019). Se quiser outro horário do dia ou fuso, ajuste o valor —
o formato é `AAAA-MM-DDTHH:mm:ss±HH:mm`.

Se você reaproveitar este projeto para outra cápsula, lembre também de
atualizar `TARGET_DATE` no arquivo `.github/workflows/notify-email.yml` para
a mesma data (formato `AAAA-MM-DD`), senão o e-mail de aviso nunca vai
disparar.

## Como trocar o link do site (e destinatários do e-mail)

No arquivo `.github/workflows/notify-email.yml`, na seção `env:`:

```yaml
env:
  SITE_URL: 'https://amorimste.github.io/capsula-do-tempo/'
  TARGET_DATE: '2027-07-03'
  RECIPIENT_1: 'amorim.stephanie@outlook.com'
  RECIPIENT_2: 'thamirez.98@gmail.com'
```

Troque `SITE_URL` pelo endereço real do seu GitHub Pages, e os `RECIPIENT_*`
pelos e-mails que devem ser avisados.

## Publicando no GitHub Pages

> Para este projeto isso já está feito: repositório
> [amorimste/capsula-do-tempo](https://github.com/amorimste/capsula-do-tempo)
> (público) com Pages publicado em
> **https://amorimste.github.io/capsula-do-tempo/**. Os passos abaixo são
> para quando você reaproveitar este projeto em outro repositório.

1. Crie um repositório no GitHub e suba estes arquivos (`git init`,
   `git add .`, `git commit`, `git remote add origin ...`, `git push`).
2. No repositório, vá em **Settings > Pages**.
3. Em "Build and deployment", escolha **Deploy from a branch**, selecione a
   branch `main` e a pasta `/ (root)`.
4. Salve. Em alguns minutos o site estará disponível em
   `https://SEU-USUARIO.github.io/SEU-REPOSITORIO/`.
5. Atualize o `SITE_URL` no workflow (`.github/workflows/notify-email.yml`)
   com esse endereço.

## Configurando o envio de e-mail (Gmail SMTP)

O workflow `.github/workflows/notify-email.yml` roda todo dia às 00:10
(horário de Brasília) e verifica se a data bate com `TARGET_DATE`. Se bater,
envia um e-mail para os dois destinatários configurados, usando a conta
Gmail de origem via SMTP (action
[dawidd6/action-send-mail](https://github.com/dawidd6/action-send-mail)).

> Testamos primeiro com a Resend, mas o plano gratuito só permite enviar
> para o próprio e-mail da conta sem verificar um domínio — como os dois
> destinatários aqui são endereços diferentes do dono da conta, trocamos
> para Gmail SMTP, que envia para qualquer destinatário sem precisar de
> domínio próprio.

**Passo a passo:**

1. Na conta Gmail que vai ser a remetente (ex: `thamirez.98@gmail.com`),
   ative a **verificação em duas etapas**, se ainda não tiver:
   [myaccount.google.com/signinoptions/two-step-verification](https://myaccount.google.com/signinoptions/two-step-verification).
2. Com a verificação em duas etapas ativa, gere uma **senha de app** em
   [myaccount.google.com/apppasswords](https://myaccount.google.com/apppasswords)
   (nome sugerido: "capsula-do-tempo"). O Google mostra uma senha de 16
   caracteres — copie, ela só aparece uma vez.
3. No GitHub, abra o repositório e vá em
   **Settings > Secrets and variables > Actions**.
4. Clique em **New repository secret** e crie dois secrets:
   - Name: `GMAIL_USERNAME` → Secret: o e-mail Gmail remetente (ex:
     `thamirez.98@gmail.com`).
   - Name: `GMAIL_APP_PASSWORD` → Secret: a senha de app de 16 caracteres
     gerada no passo 2.
5. Pronto — os secrets ficam guardados de forma criptografada pelo GitHub e
   nunca aparecem no código nem nos logs.

**Como testar o envio sem esperar até 2027:** vá na aba **Actions** do
repositório, escolha o workflow "Aviso de abertura da cápsula", clique em
**Run workflow** e marque a opção `force_send` como `true`. Isso dispara o
envio imediatamente, ignorando a checagem de data — útil para confirmar que
tudo está configurado certo.

**Limitações a ter em mente:**
- O GitHub desativa workflows agendados (`schedule`) automaticamente depois
  de **60 dias sem nenhuma atividade** no repositório. Se você não mexer no
  repo por muito tempo antes de 2027-07-03, entre no repositório de vez em
  quando (ou faça um commit qualquer) para mantê-lo "ativo", ou reative o
  workflow manualmente em **Actions** antes da data.
- Cron jobs do GitHub Actions não são exatos ao minuto — em horários de pico
  podem atrasar alguns minutos (raramente, até horas). Não é crítico aqui,
  já que o objetivo é só avisar que o dia chegou.

## Privacidade: repositório privado ou senha no site?

Vale pensar nisso já que o áudio é pessoal. Resumo direto:

- **GitHub Pages gratuito só publica a partir de repositórios públicos.**
  Repositório privado com Pages funcionando exige plano pago (GitHub Pro ou
  superior).
- **Mesmo com repositório privado (em planos pagos), o site publicado no
  GitHub Pages continua público na internet** — qualquer pessoa com o link
  consegue acessar, baixar o áudio, etc. Repositório privado esconde o
  código-fonte e o histórico do GitHub, mas não protege a página publicada
  em si.
- Ou seja: um site 100% estático não tem como ter autenticação "de verdade"
  sem backend. Qualquer senha implementada em JavaScript é só um obstáculo
  cosmético — dá pra contornar vendo o código-fonte.

**Recomendação:** para o seu caso (uma cápsula pessoal, não um segredo de
alta sensibilidade), o mais equilibrado é manter o **repositório público**
(gratuito) e tratar a proteção como "por obscuridade":
- já deixei um `robots.txt` bloqueando indexação e uma tag `noindex` no
  `<head>` do `index.html`, para o site não aparecer em buscas do Google;
- evite postar o link publicamente (redes sociais, etc.) — compartilhe só
  com quem deve ter acesso;
- se quiser uma camada a mais (mesmo sabendo que não é segurança real), dá
  pra adicionar um campo de senha simples em JavaScript que só libera a
  visualização se o valor digitado bater com um código combinado — posso
  implementar isso se você quiser, mas não é o que fiz por padrão, já que
  passa uma falsa sensação de segurança.

Se o áudio for realmente sensível e você quiser proteção de verdade, a opção
correta seria um mini-backend com autenticação (ex: Cloudflare Pages +
Functions com senha, ou um serviço como Netlify com password protection nos
planos pagos) — nesse caso não seria mais "site estático puro no GitHub
Pages", então avise se quiser que eu explore essa rota.

## Reaproveitando o projeto para outra cápsula no futuro

Checklist do que trocar:

1. `script.js` → `CONFIG.unlockDateISO` (nova data/hora de abertura).
2. `assets/` → novo arquivo de áudio (e ajuste o `<source>` em `index.html`
   se o formato mudar).
3. `.github/workflows/notify-email.yml` → `TARGET_DATE`, `SITE_URL` e
   `RECIPIENT_1` / `RECIPIENT_2`.
4. Se for outro repositório, refaça a configuração do secret
   `RESEND_API_KEY` (ele não é copiado junto quando você duplica um repo).
