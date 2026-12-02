<p align="center">
  <img src="assets/icon.png" width="128" height="128" alt="Ícone da Folhinha">
</p>

<h1 align="center">Folhinha</h1>

<p align="center">
  Um calendário simples e bonito para o desktop, numa janela de verdade.
</p>

<p align="center">
  <a href="https://github.com/nanovision80/folhinha/releases/latest"><img src="https://img.shields.io/github/v/release/nanovision80/folhinha?label=vers%C3%A3o&color=0067c0" alt="Versão"></a>
  <a href="https://github.com/nanovision80/folhinha/releases"><img src="https://img.shields.io/github/downloads/nanovision80/folhinha/total?label=downloads&color=0067c0" alt="Downloads"></a>
  <img src="https://img.shields.io/badge/Windows-10%20%7C%2011-0078D4?logo=windows&logoColor=white" alt="Windows 10 e 11">
  <img src="https://img.shields.io/badge/Tauri-2-24C8DB?logo=tauri&logoColor=white" alt="Tauri 2">
  <img src="https://img.shields.io/badge/Rust-stable-000000?logo=rust&logoColor=white" alt="Rust">
  <img src="https://img.shields.io/badge/HTML%2FCSS%2FJS-puro-F7DF1E?logo=javascript&logoColor=black" alt="HTML, CSS e JavaScript puros">
  <img src="https://img.shields.io/badge/idioma-pt--BR-009C3B" alt="Português do Brasil">
  <a href="LICENSE"><img src="https://img.shields.io/github/license/nanovision80/folhinha?label=licen%C3%A7a&color=0067c0" alt="Licença MIT"></a>
</p>

<p align="center">
  <a href="https://github.com/nanovision80/folhinha/releases/latest"><b>⬇️ Baixar a versão mais recente</b></a>
</p>

---

O calendário do Windows 11 fica preso ao painel de notificações e some assim que você clica em outro lugar. A **Folhinha** é um aplicativo comum: você abre e aparece uma janela com o mês atual. Ela pode ficar ao lado dos seus outros programas (Snap), maximizada ou em tela cheia.

![Folhinha: visão do mês](screenshots/mes-light.png)

## ✨ Recursos

- 📅 **Três visualizações:**
  - **Mês** (padrão)
  - **Semana**, em colunas para anotar
  - **Ano**, com os 12 meses de uma vez
- 🇧🇷 **Feriados nacionais do Brasil**, calculados offline para qualquer ano:
  - feriados em **vermelho**
  - pontos facultativos (Carnaval, Quarta-feira de Cinzas, Páscoa, Corpus Christi) em **âmbar**
- 📝 **Anotações por dia**:
  - clique em qualquer dia para escrever
  - na visão de semana, digite direto na coluna
  - tudo é salvo automaticamente
- 🗂️ **Painel lateral:**
  - **mês anterior** e **próximo mês**; clicar em um deles abre o mês na janela principal
  - legenda de cores
  - **próximos eventos** (anotações e feriados a partir de hoje)
  - some sozinho em janelas estreitas e na visão anual
- ➕ **Nova anotação** e 🖨️ **Imprimir** no rodapé; a impressão sai em paisagem, só com o calendário
- ⚙️ **Configurações:**
  - semana começando no **domingo ou na segunda**
  - tema **Sistema, Claro ou Escuro** (a barra de título acompanha)
  - mostrar ou ocultar o painel lateral
- 🪟 **Janela normal do Windows:** Snap Layouts (Win+Z), maximizar, redimensionar
- 💾 **Lembra** o tamanho, a posição e a última visualização usada
- 🪶 **Leve:** instalador de ~1,4 MB, sem Electron
- 🔒 **Offline e privado:** nada sai do seu computador

## 🖼️ Screenshots

| Mês (claro) | Mês (escuro) |
|---|---|
| ![Mês, tema claro](screenshots/mes-light.png) | ![Mês, tema escuro](screenshots/mes-dark.png) |
| **Semana** | **Ano** |
| ![Semana](screenshots/semana.png) | ![Ano](screenshots/ano.png) |
| **Anotação de um dia** | **Configurações** |
| ![Anotação](screenshots/anotacao.png) | ![Configurações](screenshots/configuracoes.png) |
| **Meia tela (Snap)** | |
| ![Janela em meia tela](screenshots/meia-tela.png) | |

## ⬇️ Instalação

Baixe na página de [**Releases**](https://github.com/nanovision80/folhinha/releases/latest):

| Arquivo | Para quê |
|---|---|
| `Folhinha_X.Y.Z_x64-setup.exe` | **Instalador** (recomendado). Instala só para o seu usuário, sem pedir administrador, e cria atalho no Menu Iniciar. |
| `Folhinha-portatil.exe` | **Portátil.** Roda direto, sem instalar. |

> **Aviso do SmartScreen:** o executável não tem assinatura digital, então o Windows pode mostrar *"O Windows protegeu o computador"*. Clique em **Mais informações → Executar assim mesmo**.

**Requisito:** o [WebView2](https://developer.microsoft.com/microsoft-edge/webview2/) da Microsoft. Ele já vem no Windows 11 e na maioria dos Windows 10 atualizados; se faltar, o instalador baixa sozinho.

## ⌨️ Atalhos

| Tecla | Ação |
|---|---|
| `←` / `→` · `PgUp` / `PgDn` · roda do mouse | Período anterior / próximo |
| `H` ou `Home` | Ir para hoje |
| `S` · `M` · `A` | Visão de **S**emana · **M**ês · **A**no |
| `N` | **N**ova anotação para hoje |
| `Esc` | Fechar a anotação |

## 🗂️ Onde ficam as anotações

As anotações ficam no armazenamento local do app, dentro do seu perfil do Windows:

```
%LOCALAPPDATA%\br.folhinha.app\EBWebView
```

Desinstalar o app ou apagar essa pasta remove as anotações.

---

## 🛠️ Compilando a partir do código

A Folhinha usa o [Tauri 2](https://tauri.app):

- a interface é **HTML, CSS e JavaScript puros**, sem framework e sem bundler (pasta `src/`)
- a janela é um programa **Rust** pequeno (pasta `src-tauri/`)
- no Windows, quem desenha a interface é o **WebView2**, o motor do Edge

### Estrutura do projeto

```
folhinha/
├── src/                     # Interface (o "app" em si)
│   ├── index.html
│   ├── styles.css           # Visual, temas claro/escuro, layout responsivo
│   ├── app.js               # Visões semana/mês/ano, navegação, anotações
│   └── holidays.js          # Feriados do Brasil (cálculo da Páscoa incluso)
├── src-tauri/               # Janela nativa (Rust)
│   ├── src/main.rs
│   ├── tauri.conf.json      # Nome, tamanho da janela, instalador
│   ├── capabilities/        # Permissões da janela
│   └── icons/               # Ícones gerados a partir de assets/icon.png
├── assets/icon.svg          # Ícone-fonte
└── screenshots/
```

### Pré-requisitos

| Ferramenta | Versão | Observação |
|---|---|---|
| [Node.js](https://nodejs.org) | 18 ou mais recente | Só para rodar a CLI do Tauri |
| [Rust](https://rustup.rs) | estável (testado com 1.97) | Instale com `rustup` |
| Dependências do sistema | — | Variam por sistema; veja abaixo |

### 🪟 No Windows

1. Instale o **[Microsoft C++ Build Tools](https://visualstudio.microsoft.com/visual-cpp-build-tools/)** com a carga de trabalho **"Desenvolvimento para desktop com C++"**.
2. Instale o **Rust** com o [rustup](https://rustup.rs). O padrão (`x86_64-pc-windows-msvc`) serve.
3. Instale o **Node.js** LTS.
4. O **WebView2** já vem no Windows 11.

Depois, no PowerShell:

```powershell
git clone https://github.com/nanovision80/folhinha.git
cd folhinha
npm install
npm run dev       # abre o app em modo desenvolvimento, com recarga automática
npm run build     # gera o instalador
```

Arquivos gerados:

```
src-tauri\target\release\folhinha.exe                                 # executável
src-tauri\target\release\bundle\nsis\Folhinha_1.1.0_x64-setup.exe      # instalador
```

### 🐧 No Linux, gerando o executável para Windows (compilação cruzada)

As versões publicadas foram geradas assim, no Ubuntu:

```bash
# Ferramentas
rustup target add x86_64-pc-windows-gnu
sudo apt install mingw-w64 nsis

# Compilação
git clone https://github.com/nanovision80/folhinha.git
cd folhinha
npm install
npx tauri build --target x86_64-pc-windows-gnu
```

Arquivos gerados:

```
src-tauri/target/x86_64-pc-windows-gnu/release/folhinha.exe
src-tauri/target/x86_64-pc-windows-gnu/release/bundle/nsis/Folhinha_1.1.0_x64-setup.exe
```

> A compilação cruzada é marcada como *experimental* pelo Tauri. Funciona bem para este projeto, mas o instalador sai sem assinatura digital.

### 🐧🍎 Rodando nativamente no Linux ou macOS

O código é multiplataforma. Para rodar fora do Windows, instale as [dependências do Tauri para o seu sistema](https://v2.tauri.app/start/prerequisites/). No Ubuntu/Debian:

```bash
sudo apt install libwebkit2gtk-4.1-dev build-essential curl wget file \
  libxdo-dev libssl-dev libayatana-appindicator3-dev librsvg2-dev
```

Depois rode `npm run dev`. Para gerar pacotes `.deb`/`.AppImage` ou `.dmg`, troque `"targets"` em `src-tauri/tauri.conf.json` (por exemplo, `"all"`).

### 🎨 Mexendo só no visual

A interface não depende de nada do Tauri. Abra `src/index.html` direto no navegador e edite `styles.css` ou `app.js`. Para testar o tema escuro, use as DevTools do navegador (*Rendering → prefers-color-scheme: dark*).

### 🖌️ Trocando o ícone

Edite `assets/icon.svg`, exporte como PNG de 1024×1024 em `assets/icon.png` e gere todos os tamanhos:

```bash
npx tauri icon assets/icon.png
```

### 📦 Publicando uma nova versão

As releases são geradas automaticamente pelo GitHub Actions (`.github/workflows/release.yml`), que compila num Windows de verdade:

1. Atualize `"version"` em `src-tauri/tauri.conf.json`, `src-tauri/Cargo.toml` e `package.json`.
2. Escreva as novidades em `.github/RELEASE_NOTES.md`.
3. Faça o commit e dispare o workflow de um destes jeitos:
   - na aba **Actions → Release → Run workflow**, informando a versão (ex.: `v1.1.0`); ou
   - enviando uma tag: `git tag v1.1.0 && git push origin v1.1.0`
4. Em poucos minutos, a release aparece em *Releases* com o instalador e a versão portátil anexados.

---

## 🗺️ Ideias para o futuro

- [ ] Feriados estaduais e municipais
- [ ] Exportar e importar anotações (backup)
- [ ] Número da semana do ano

## 📄 Licença

Distribuído sob a [licença MIT](LICENSE). Você pode usar, copiar, modificar e redistribuir livremente, inclusive para fins comerciais, desde que mantenha o aviso de copyright e a licença.

<p align="center"><sub>Feito com ☕ e <a href="https://tauri.app">Tauri</a>.</sub></p>
