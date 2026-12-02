# Folhinha

Um calendário simples para o desktop. É uma janela comum: pode ser arrastada para o lado (Snap do Windows 11), maximizada ou deixada em tela cheia.

![Visão do mês](screenshots/mes-light.png)

## Recursos

- **Mês** (padrão), **Semana** e **Ano**
- **Feriados nacionais do Brasil**, calculados offline:
  - feriados aparecem em vermelho
  - pontos facultativos (Carnaval, Corpus Christi…) aparecem em âmbar
- **Anotações por dia**:
  - clique num dia para anotar
  - na visão de semana, digite direto na coluna
- Tema **claro/escuro** automático, seguindo o Windows
- Lembra o tamanho e a posição da janela, além da última visualização usada

### Atalhos

| Tecla | Ação |
|---|---|
| `←` / `→` (ou PgUp/PgDn, ou a roda do mouse) | Período anterior / próximo |
| `H` | Ir para hoje |
| `S` / `M` / `A` | Semana / Mês / Ano |
| `Esc` | Fechar anotação |

## Onde ficam as anotações

No perfil do WebView do app: `%LOCALAPPDATA%\br.folhinha.app\EBWebView`. Elas não saem do seu computador.

## Desenvolvimento

O projeto usa [Tauri 2](https://tauri.app): a interface é HTML/CSS/JS puro (pasta `src/`) e a janela é feita em Rust (pasta `src-tauri/`). No Windows, ela usa o WebView2, que já vem no Windows 11.

```bash
npm install
npm run dev      # abre o app em modo desenvolvimento
npm run build    # gera o instalador em src-tauri/target/release/bundle/nsis/
```

Para mexer só no visual, também dá para abrir `src/index.html` direto no navegador.

Para compilar no Windows, é preciso ter [Rust](https://rustup.rs) e Node.js.

Para compilar no Linux gerando o executável do Windows:

```bash
rustup target add x86_64-pc-windows-gnu
sudo apt install mingw-w64 nsis
npx tauri build --target x86_64-pc-windows-gnu
```
