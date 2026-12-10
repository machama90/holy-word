# ✝ Holy Word

## 📲 Links

| | |
|---|---|
| **Descarregar a app Android (APK)** | **[HolyWord.apk](https://github.com/machama90/holy-word/releases/latest/download/HolyWord.apk)**: aponta sempre para a versão mais recente |
| **Versão web** (iPhone, computador) | **[machama90.github.io/holy-word](https://machama90.github.io/holy-word/)** |
| **Todas as versões** | [github.com/machama90/holy-word/releases](https://github.com/machama90/holy-word/releases) |

App bíblica pessoal: mensagens de **bom dia, boa tarde e boa noite** com versículos, um **devocional diário** (passagem, explicação clara e oração), **35 histórias bíblicas completas**, a **Bíblia completa** offline e um **calendário com os feriados de Moçambique**.

## O que tem

| Aba | Funcionalidades |
|---|---|
| **Hoje** | Saudação de acordo com a hora e com o teu nome; versículo do momento; devocional do dia com explicação e oração; navegar entre dias; partilhar e guardar; leitura do plano; Provérbio do dia; próximo feriado; dias seguidos 🔥 |
| **Bíblia** | 66 livros (Almeida Corrigida Fiel), offline; continuar onde paraste; tamanho de letra; tocar num versículo para guardar, marcar, copiar ou partilhar; pesquisa; favoritos |
| **Histórias** | Separadores **Histórias** e **Cânticos**. 35 histórias (21 do Antigo e 14 do Novo Testamento), da Criação a Paulo: narração completa, lição para hoje, texto bíblico integral, marcar como lida, partilhar. 19 cânticos da Bíblia (Moisés, Ana, Débora, Maria, Zacarias, Simeão, Apocalipse...) e 16 Salmos para cantar, na língua escolhida, com áudio |
| **Plano** | Bíblia num ano (cerca de 3 capítulos por dia) com progresso |
| **Calendário** | Feriados nacionais de Moçambique (com a regra de domingo para segunda), datas cristãs calculadas e o devocional de cada dia |
| **Definições** | Região e língua da Bíblia, Português ao lado, horários das 3 notificações, janela de versículo ao abrir, testar notificação, tema, tamanho da letra |

**Também inclui:**
- 🌍 **Bíblia na tua língua.** Ao entrar, escolhes a província e depois a língua: Português (principal) ou uma língua local. A Bíblia, o versículo do dia, as notificações, o widget e os cânticos passam para essa língua. Podes mudar em Definições e ver o Português por baixo de cada versículo.
- 🔊 **Ouvir em áudio** os capítulos da Bíblia, o devocional e as histórias, com pausa e 3 velocidades. Usa a voz portuguesa do telemóvel.
- 🙏 **Diário de oração**, acessível pela aba Hoje: pedidos em oração e respondidos, com o testemunho de como Deus respondeu.
- 🖼 **Imagem do versículo** para o estado do WhatsApp (vertical ou quadrada). Encontra-se na aba Hoje e ao tocar em qualquer versículo.
- 📱 **Widget «Versículo do dia»** no ecrã principal (só Android). Muda sozinho todos os dias.

**Regra de texto:** nenhum travessão. As referências aparecem como «1 Pedro 5:6 a 7». O hífen só aparece dentro das palavras, onde a ortografia o exige («disse-lhe»).

## Instalar no telemóvel Android (APK)

1. Cria uma conta gratuita em <https://github.com> e um repositório novo (por exemplo `holy-word`).
2. Envia esta pasta para o repositório (**Add file → Upload files**, arrasta todo o conteúdo de `d:\Bible`, incluindo a pasta `.github`).
3. Abre o separador **Actions**: o workflow **Compilar APK Android** demora cerca de 5 minutos.
4. No telemóvel, abre **Releases** no repositório e descarrega **HolyWord.apk**.
5. Abre o ficheiro e autoriza «instalar apps desconhecidas».
6. Abre o Holy Word e toca em **Ativar notificações diárias**.

> Em Tecno, Infinix, Xiaomi e Samsung: *Definições → Apps → Holy Word → Bateria → Sem restrições*, senão as notificações podem atrasar.

### Atualizar sem desinstalar (opcional)
Cada compilação usa uma chave temporária. Para atualizar sem perder os teus favoritos, cria uma chave fixa uma vez (precisa de Java):
```
keytool -genkey -v -keystore holyword.keystore -alias androiddebugkey -storepass android -keypass android -keyalg RSA -validity 10000 -dname "CN=Holy Word"
```
Converte-a para base64 (`[Convert]::ToBase64String([IO.File]::ReadAllBytes("holyword.keystore"))` no PowerShell) e guarda o resultado em **Settings → Secrets and variables → Actions** com o nome `LIFE_KEYSTORE_B64`.

## Versão web (iPhone, computador)

1. No repositório: **Settings → Pages → Source: GitHub Actions**.
2. O workflow **Publicar versão web** gera o endereço `https://<utilizador>.github.io/holy-word/`.
3. No telemóvel: **Adicionar ao ecrã principal**.

Na web, as notificações dependem do navegador; as garantidas são as da versão Android.

## Experimentar no computador

```
powershell -ExecutionPolicy Bypass -File .\serve.ps1
```
Depois abre <http://localhost:8080>.

## Estrutura

```
www/                 a app (HTML/CSS/JS, sem dependências)
  data/bible.json    Bíblia completa (Almeida Corrigida Fiel)
  js/content.js      devocionais e mensagens de manhã, tarde e noite
  js/stories.js      histórias bíblicas completas
  js/canticles.js    cânticos da Bíblia e Salmos para cantar
  js/languages.js    províncias, línguas e origem de cada Bíblia
bibles/              Bíblias em línguas locais (descarregadas pela app quando escolhidas)
  js/holidays.js     feriados de Moçambique e datas cristãs
  js/app.js          interface, leitor, histórias, plano, calendário, notificações
assets/              ícone e ecrã de abertura (para o APK)
native/android/      widget do ecrã principal (código Android)
scripts/             instala o widget e as permissões no projeto Android
.github/workflows/   compilação automática do APK e publicação web
```

Para acrescentar histórias, adiciona entradas a `STORIES` em `www/js/stories.js` (id, título, ícone, referências, resumo, parágrafos e lição). O texto bíblico integral é lido automaticamente das referências.

Texto bíblico ACF (Sociedade Bíblica Trinitariana do Brasil), de github.com/thiagobodruk/biblia, para uso pessoal.

## Línguas da Bíblia

| Província | Línguas e Bíblia disponível |
|---|---|
| Maputo Cidade e Província | Xichangana (completa); Xironga (ainda sem Bíblia digital, sugere Xichangana) |
| Gaza | Xichangana (completa); Cicopi (ainda sem Bíblia digital) |
| Inhambane | Gitonga, Cicopi (ainda sem Bíblia digital); Xitswa (sugere Xichangana) |
| Sofala | Cisena (completa); Cindau (completa) |
| Manica | Cimanyika/Shona (completa); Cindau; Cisena |
| Tete | Cinyanja (completa); Cinyungwe (sugere Cinyanja); Cisena |
| Zambézia | Elomwe (Novo Testamento); Cisena; Echuwabo (ainda sem Bíblia digital) |
| Nampula | Emakhuwa (completa) |
| Cabo Delgado | Emakhuwa-Meetto, Shimakonde, Kimwani (Novo Testamento); Kiswahili (completa) |
| Niassa | Ciyao (Novo Testamento); Cinyanja; Emakhuwa |
| Fora de Moçambique | English (completa); Kiswahili |

A Bíblia na língua local é descarregada uma vez, quando a escolhes, e fica guardada no telemóvel para funcionar sem internet. Os livros que ainda não existem nessa língua aparecem em Português.

- `bibles/*.json`: textos com licença livre, do [eBible.org](https://ebible.org): World English Bible (domínio público); Biblica Open Chichewa, Shona e Swahili (CC BY-SA 4.0); Makhuwa-Meetto e Yao (The Word for the World, CC BY / CC BY-SA 4.0); Makonde e Mwani (Pioneer Bible Translators e Wycliffe, CC BY-NC-ND, texto não alterado).
- Xichangana, Cisena, Cindau, Elomwe e Emakhuwa não estão neste repositório: a app lê-os no próprio telemóvel a partir de [Beblia/Holy-Bible-XML-Format](https://github.com/Beblia/Holy-Bible-XML-Format). Os direitos pertencem às respetivas sociedades bíblicas.

Para acrescentar uma língua, edita `www/js/languages.js`.
