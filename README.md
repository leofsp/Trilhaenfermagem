# Trilha EBSERH · Enfermagem

Plano de estudos para o concurso EBSERH (Enfermeiro, FGV), com login e progresso salvo por pessoa.

Site: https://trilhaenfermagem.pages.dev/ (Cloudflare Pages, publica a cada commit no ramo `main`)

Firebase: projeto `trilha-ebserh` (login Google e e-mail/senha, Firestore em southamerica-east1) — já configurado.

## Ativar o login (uma vez, ~10 min, grátis)

1. Acesse https://console.firebase.google.com e crie um projeto (pode desativar o Google Analytics).
2. **Authentication → Começar → Método de login**: ative **Google** e **E-mail/senha**.
3. **Authentication → Configurações → Domínios autorizados**: adicione `trilhaenfermagem.pages.dev` (Cloudflare) e/ou `leofsp.github.io`.
4. **Firestore Database → Criar banco de dados** (modo produção). Na aba **Regras**, cole o conteúdo de `firestore.rules` e publique.
5. **Configurações do projeto → Seus apps → Web (</>)**: registre um app e copie `apiKey`, `authDomain`, `projectId` e `appId` para `firebase-config.js`.
6. Faça commit. Em ~1 minuto o site já pede login.

Enquanto `firebase-config.js` estiver vazio, o site abre em "modo local" (sem login, progresso só no navegador).

## Arquivos

- `index.html` – a trilha (metas, edital, desempenho, ajustes)
- `auth.js` – tela de login e sincronização com o Firestore
- `firebase-config.js` – configuração do seu projeto Firebase
- `firestore.rules` – regras: cada pessoa só acessa o próprio progresso
