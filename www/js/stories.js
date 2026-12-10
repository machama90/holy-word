// Histórias bíblicas completas: narração clara + lição + texto bíblico integral (lido de data/bible.json).
// Regra do projeto: nenhum travessão; hífen só dentro das palavras, onde a ortografia o exige.
window.STORIES = [
  {
    id: "criacao", t: "ot", icon: "🌍", title: "A Criação do mundo", refs: ["gn 1", "gn 2:1-3"],
    summary: "Em seis dias Deus criou tudo o que existe, e no sétimo descansou.",
    story: [
      "No princípio não havia nada além de Deus. A terra era sem forma e vazia, e havia trevas sobre o abismo. Mas o Espírito de Deus pairava sobre as águas. Então Deus falou: «Haja luz». E a luz apareceu. Deus separou a luz das trevas e chamou à luz dia e às trevas noite. Foi o primeiro dia.",
      "No segundo dia, Deus fez o céu, separando as águas de cima das águas de baixo. No terceiro, juntou os mares e fez aparecer a terra seca, e a terra encheu-se de erva, árvores e frutos. No quarto dia, Deus colocou no céu o sol, a lua e as estrelas, para marcar os dias, as estações e os anos.",
      "No quinto dia, os mares encheram-se de peixes e o céu de aves. No sexto dia, Deus fez os animais da terra. E depois fez a sua obra mais especial: o ser humano, homem e mulher, criados à imagem de Deus. Deus abençoou-os e entregou-lhes o cuidado de toda a criação.",
      "Deus olhou para tudo o que tinha feito, e era muito bom. No sétimo dia, Deus descansou de toda a sua obra, abençoou esse dia e santificou-o."
    ],
    lesson: "Não és um acaso. Foste criado à imagem de Deus, com valor e propósito. Tudo o que existe pertence a Ele, e Ele chama-nos a cuidar da criação e a separar tempo para descansar na Sua presença."
  },
  {
    id: "eden", t: "ot", icon: "🍎", title: "Adão, Eva e o jardim do Éden", refs: ["gn 2:15-25", "gn 3"],
    summary: "O primeiro casal desobedeceu a Deus, mas Deus não os abandonou.",
    story: [
      "Deus plantou um jardim maravilhoso no Éden e colocou ali Adão para o cultivar e guardar. Podia comer de todas as árvores, exceto de uma: a árvore do conhecimento do bem e do mal. Deus disse que, no dia em que comesse dela, morreria. Como não era bom que o homem estivesse só, Deus formou a mulher, Eva, e trouxe-a até Adão. Viviam em paz com Deus e um com o outro.",
      "Um dia, a serpente, que era astuta, perguntou a Eva: «É assim que Deus disse, que não comereis de toda a árvore do jardim?». Lançou dúvidas sobre a bondade de Deus e prometeu que, se comessem, seriam como Deus. Eva olhou para o fruto, achou-o desejável, comeu e deu também a Adão, que comeu.",
      "Logo os seus olhos se abriram, sentiram vergonha e esconderam-se de Deus. Quando Deus os chamou, «Onde estás?», Adão culpou Eva e Eva culpou a serpente. O pecado trouxe dor, trabalho pesado e morte, e tiveram de sair do jardim.",
      "Mas mesmo ali Deus mostrou graça: fez-lhes roupas de peles para os cobrir e prometeu que um descendente da mulher esmagaria a cabeça da serpente. Era a primeira promessa de Jesus."
    ],
    lesson: "O pecado começa quando duvidamos da bondade de Deus. Esconder e culpar os outros não resolve nada. Mas Deus continua a procurar-nos e já tinha um plano para nos salvar por meio de Jesus."
  },
  {
    id: "noe", t: "ot", icon: "🌈", title: "Noé e o grande dilúvio", refs: ["gn 6:5-22", "gn 7", "gn 8", "gn 9:8-17"],
    summary: "Num mundo cheio de maldade, um homem justo obedeceu a Deus e foi salvo.",
    story: [
      "Com o passar do tempo, a maldade espalhou-se pela terra e o coração dos homens só pensava no mal. Deus ficou muito triste. Mas havia um homem justo, Noé, que andava com Deus. Deus disse-lhe que viria um dilúvio e mandou-o construir uma grande arca de madeira, com medidas exatas, para salvar a sua família e casais de todos os animais.",
      "Noé obedeceu em tudo, mesmo sem ver ainda nenhuma chuva. Quando a arca ficou pronta, entraram Noé, a mulher, os três filhos e as suas mulheres, e os animais, e o próprio Senhor fechou a porta. Então choveu quarenta dias e quarenta noites, e as águas cobriram até os montes mais altos.",
      "Deus lembrou-se de Noé. Fez soprar um vento e as águas começaram a baixar. A arca pousou nos montes de Ararate. Noé soltou um corvo e depois uma pomba, que voltou com uma folha de oliveira no bico: a terra estava a secar. Quando Deus mandou, todos saíram da arca, e Noé construiu um altar para agradecer.",
      "Deus fez então uma aliança: nunca mais destruiria a terra com um dilúvio. E como sinal, pôs o seu arco nas nuvens. Cada vez que o arco aparece no céu, lembra a fidelidade de Deus."
    ],
    lesson: "Obedecer a Deus pode parecer estranho aos olhos dos outros, mas é o lugar mais seguro. Deus cumpre as suas promessas, e cada arco no céu lembra-nos de que Ele é fiel."
  },
  {
    id: "babel", t: "ot", icon: "🏛️", title: "A Torre de Babel", refs: ["gn 11:1-9"],
    summary: "Os homens quiseram chegar ao céu pelo seu próprio orgulho.",
    story: [
      "Depois do dilúvio, toda a terra falava a mesma língua. Os homens instalaram-se numa planície chamada Sinear e decidiram: «Vamos fazer tijolos, edificar uma cidade e uma torre cujo cume toque nos céus, e façamos um nome para nós». Não queriam espalhar-se pela terra, como Deus tinha mandado, e queriam glória para si mesmos.",
      "O Senhor desceu para ver a cidade e a torre. Viu que, unidos no orgulho, não haveria limite para o que tentariam fazer longe d'Ele. Então confundiu a sua língua, para que não entendessem uns aos outros.",
      "A construção parou. As pessoas dispersaram-se por toda a terra, e a cidade ficou conhecida como Babel, porque ali o Senhor confundiu a língua de toda a terra."
    ],
    lesson: "Quando construímos a vida para fazer um nome para nós, sem Deus, o projeto desmorona. Muitos séculos depois, no Pentecostes, Deus fez o contrário: pessoas de muitas línguas ouviram e entenderam o Evangelho. A verdadeira união nasce em Deus."
  },
  {
    id: "abraao", t: "ot", icon: "⭐", title: "Abraão, o amigo de Deus", refs: ["gn 12:1-9", "gn 15:1-6", "gn 21:1-7"],
    summary: "Deus chamou Abraão a deixar tudo e prometeu-lhe uma família numerosa como as estrelas.",
    story: [
      "Abrão vivia em Harã com a sua família quando Deus lhe falou: «Sai da tua terra e da casa de teu pai, para a terra que eu te mostrarei. Farei de ti uma grande nação, abençoar-te-ei, e em ti serão benditas todas as famílias da terra». Abrão tinha setenta e cinco anos, mas partiu como o Senhor lhe tinha dito, levando Sarai, a sua mulher, e o sobrinho Ló.",
      "Os anos passaram e Abrão continuava sem filhos. Um dia, perguntou a Deus como seria cumprida a promessa. Deus levou-o para fora, à noite, e disse: «Olha para os céus e conta as estrelas, se as podes contar. Assim será a tua descendência». E Abrão creu no Senhor, e isso lhe foi contado como justiça. Mais tarde, Deus mudou-lhe o nome para Abraão, pai de muitas nações.",
      "Aos cem anos de Abraão e aos noventa de Sara, aconteceu o impossível: nasceu Isaque, cujo nome quer dizer riso. Sara disse: «Deus me deu motivo de riso, e todos os que ouvirem rirão comigo»."
    ],
    lesson: "A fé é confiar em Deus antes de ver o resultado. As promessas de Deus podem demorar, mas nunca falham. Ele é capaz de fazer o impossível na tua vida."
  },
  {
    id: "isaque", t: "ot", icon: "🐏", title: "Abraão e Isaque no monte", refs: ["gn 22:1-19"],
    summary: "Abraão foi provado na sua fé, e Deus proveu um cordeiro.",
    story: [
      "Deus quis provar Abraão e disse-lhe: «Toma agora o teu filho, o teu único filho Isaque, a quem amas, e oferece-o em holocausto sobre um dos montes que eu te disser». Abraão levantou-se cedo, preparou a lenha, chamou dois servos e partiu com Isaque para a terra de Moriá.",
      "Ao terceiro dia viram o lugar. Isaque carregava a lenha e perguntou: «Meu pai, eis aqui o fogo e a lenha, mas onde está o cordeiro?». Abraão respondeu com fé: «Deus proverá para si o cordeiro, meu filho». No alto do monte, Abraão construiu o altar, amarrou Isaque e estendeu a mão.",
      "Nesse instante, o Anjo do Senhor chamou do céu: «Abraão, Abraão! Não estendas a tua mão sobre o moço, porque agora sei que temes a Deus». Abraão olhou e viu um carneiro preso pelos chifres num arbusto, e ofereceu-o no lugar do filho. Chamou àquele lugar «O Senhor proverá». E Deus renovou a promessa de abençoar todas as nações por meio da sua descendência."
    ],
    lesson: "Deus não quis a vida de Isaque, mas mostrou o que Ele próprio faria: séculos depois, no mesmo lugar de Jerusalém, Deus deu o seu Filho único, Jesus, o Cordeiro que tira o pecado do mundo. Deus provê."
  },
  {
    id: "jose", t: "ot", icon: "🧥", title: "José, do poço ao palácio", refs: ["gn 37", "gn 39", "gn 41:1-45", "gn 45:1-15"],
    summary: "Vendido pelos irmãos, José foi levantado por Deus para salvar muitas vidas.",
    story: [
      "Jacó amava José mais do que aos outros filhos e deu-lhe uma túnica de várias cores. José teve sonhos em que os irmãos se inclinavam diante dele, e os irmãos ficaram cheios de inveja. Um dia, quando José os foi visitar no campo, atiraram-no para um poço e depois venderam-no a mercadores que iam para o Egito. Ao pai disseram que uma fera o tinha devorado.",
      "No Egito, José foi servo na casa de Potifar. O Senhor estava com ele e tudo lhe corria bem. Mas a mulher de Potifar acusou-o falsamente e José foi parar à prisão. Mesmo ali, Deus estava com ele: tornou-se responsável pelos presos e interpretou os sonhos do copeiro e do padeiro do faraó.",
      "Dois anos depois, o faraó teve sonhos que ninguém entendia: sete vacas gordas comidas por sete magras. José foi chamado e explicou: viriam sete anos de fartura e sete anos de fome. Aconselhou guardar comida nos anos bons. O faraó nomeou José governador de todo o Egito.",
      "Quando chegou a fome, os irmãos de José vieram ao Egito comprar trigo, sem o reconhecer. Depois de os provar, José chorou e disse: «Eu sou José, vosso irmão. Não vos entristeçais, porque para conservação da vida Deus me enviou adiante de vós». Perdoou-os e trouxe toda a família para viver com ele."
    ],
    lesson: "Os outros podem planear o mal contra ti, mas Deus pode transformá-lo em bem. José não deixou que a injustiça o tornasse amargo. Fidelidade no poço e na prisão prepara para o palácio, e o perdão restaura famílias."
  },
  {
    id: "moises", t: "ot", icon: "🔥", title: "Moisés e a sarça ardente", refs: ["ex 2:1-10", "ex 3:1-15"],
    summary: "Salvo no rio quando era bebé, Moisés foi chamado por Deus para libertar o Seu povo.",
    story: [
      "Os israelitas eram escravos no Egito, e o faraó mandou lançar ao rio todos os meninos hebreus. Uma mãe escondeu o seu bebé durante três meses. Quando já não o podia esconder, colocou-o num cesto calafetado e pô-lo entre os juncos do rio Nilo. A irmã, Miriã, ficou a observar de longe.",
      "A filha do faraó desceu para se banhar, viu o cesto e teve compaixão do menino. Miriã ofereceu-se para chamar uma ama hebreia, e chamou a própria mãe do bebé! A princesa adotou-o e chamou-lhe Moisés, porque das águas o tirou.",
      "Já adulto, Moisés fugiu do Egito e foi pastor em Midiã durante quarenta anos. Um dia, no monte Horebe, viu uma sarça que ardia sem se consumir. Quando se aproximou, Deus chamou-o do meio da sarça: «Moisés, Moisés! Tira as sandálias dos teus pés, porque o lugar em que estás é terra santa».",
      "Deus disse que tinha visto o sofrimento do seu povo e que o enviaria ao faraó para o libertar. Moisés sentiu-se incapaz: «Quem sou eu?». Deus respondeu: «Certamente eu serei contigo». E revelou o seu nome: «EU SOU O QUE SOU»."
    ],
    lesson: "Deus guarda a tua vida desde o início, mesmo em situações perigosas. Quando te sentires pequeno demais para o que Ele te pede, lembra-te: a pergunta não é «quem sou eu?», mas «quem está comigo?»."
  },
  {
    id: "marvermelho", t: "ot", icon: "🌊", title: "A travessia do Mar Vermelho", refs: ["ex 12:29-42", "ex 14"],
    summary: "Deus abriu um caminho no meio do mar para salvar o Seu povo.",
    story: [
      "Depois de dez pragas, o faraó finalmente deixou Israel partir. Na noite da Páscoa, o povo saiu do Egito, depois de 430 anos, guiado por Deus numa coluna de nuvem de dia e numa coluna de fogo de noite.",
      "Mas o faraó arrependeu-se e perseguiu-os com os seus carros de guerra. O povo ficou encurralado: à frente o mar, atrás o exército. Gritaram de medo. Moisés respondeu: «Não temais; estai quietos, e vede o livramento do Senhor. O Senhor pelejará por vós».",
      "Deus mandou Moisés estender a vara sobre o mar. Um forte vento soprou toda a noite e as águas abriram-se, formando muros à direita e à esquerda. Os israelitas passaram a pé enxuto pelo meio do mar! A nuvem colocou-se entre eles e os egípcios.",
      "Quando os egípcios entraram atrás deles, Moisés estendeu novamente a mão e as águas voltaram, cobrindo carros e cavaleiros. Israel viu o grande poder do Senhor, temeu ao Senhor e creu n'Ele. Do outro lado, Moisés e Miriã cantaram e dançaram em louvor a Deus."
    ],
    lesson: "Há momentos em que parece não haver saída. Deus pode abrir caminhos onde não existe caminho. A tua parte é confiar e avançar; a luta é d'Ele."
  },
  {
    id: "mandamentos", t: "ot", icon: "📜", title: "Os Dez Mandamentos", refs: ["ex 19:16-20", "ex 20:1-17"],
    summary: "No monte Sinai, Deus deu ao Seu povo as palavras para viver em liberdade.",
    story: [
      "Três meses depois de saírem do Egito, os israelitas acamparam diante do monte Sinai. Ao terceiro dia houve trovões, relâmpagos, uma nuvem espessa e um som de trombeta muito forte. O monte fumegava, porque o Senhor tinha descido sobre ele em fogo. O povo tremia.",
      "Então Deus falou todas estas palavras, começando por lembrar quem Ele é: «Eu sou o Senhor teu Deus, que te tirei da terra do Egito, da casa da servidão». Primeiro libertou-os; depois ensinou-os a viver como povo livre.",
      "Os mandamentos são: não ter outros deuses; não fazer imagens para adorar; não tomar o nome de Deus em vão; guardar o dia de descanso; honrar pai e mãe; não matar; não adulterar; não furtar; não dar falso testemunho; não cobiçar o que é do próximo.",
      "Os quatro primeiros falam do nosso amor a Deus, e os outros seis do amor ao próximo. Mais tarde, Moisés escreveu-os em duas tábuas de pedra."
    ],
    lesson: "Os mandamentos não são correntes, são proteção para quem já foi libertado. Jesus resumiu-os assim: amar a Deus de todo o coração e amar o próximo como a ti mesmo."
  },
  {
    id: "jerico", t: "ot", icon: "🎺", title: "As muralhas de Jericó", refs: ["js 6"],
    summary: "As muralhas caíram não pela força, mas pela obediência e pelo louvor.",
    story: [
      "Depois de Moisés morrer, Josué guiou o povo para a terra prometida. A primeira cidade era Jericó, rodeada de muralhas enormes e fechada por completo. Deus deu a Josué um plano muito estranho para uma batalha.",
      "Durante seis dias, o exército devia dar uma volta à cidade por dia, em silêncio, com sete sacerdotes a tocar trombetas à frente da arca da aliança. No sétimo dia, deviam dar sete voltas, e quando os sacerdotes tocassem longamente, todo o povo devia gritar.",
      "Josué e o povo obedeceram exatamente. Imagina os habitantes de Jericó a observar das muralhas aquele desfile silencioso, dia após dia! No sétimo dia, depois da sétima volta, as trombetas soaram, o povo deu um grande grito e as muralhas caíram por terra.",
      "Israel tomou a cidade. E Raabe, a mulher que antes tinha escondido os espias de Israel e confiado no Deus de Israel, foi salva com toda a sua família, como lhe tinham prometido."
    ],
    lesson: "Os planos de Deus nem sempre fazem sentido para nós, mas a obediência paciente abre portas que a força não abre. E Raabe mostra que a graça de Deus alcança qualquer pessoa que confia n'Ele."
  },
  {
    id: "gideao", t: "ot", icon: "🏺", title: "Gideão e os trezentos", refs: ["jz 6:11-16", "jz 7:1-22"],
    summary: "Deus usou um homem com medo e um exército pequeno para dar uma grande vitória.",
    story: [
      "Os midianitas oprimiam Israel e roubavam as colheitas. Gideão estava escondido a malhar trigo num lagar quando o Anjo do Senhor lhe apareceu e disse: «O Senhor é contigo, varão valoroso». Gideão não se sentia nada valente: «A minha família é a mais pobre, e eu o menor na casa de meu pai». Deus respondeu: «Eu serei contigo».",
      "Gideão reuniu trinta e dois mil homens. Mas Deus disse: «É demasiado povo, para que Israel não diga que se livrou pela sua própria mão». Primeiro voltaram para casa os que tinham medo, e ficaram dez mil. Depois, Deus escolheu só os trezentos que beberam água levando-a à boca com a mão.",
      "Durante a noite, Gideão deu a cada homem uma trombeta e um cântaro vazio com uma tocha lá dentro. Rodearam o acampamento inimigo. Ao sinal, quebraram os cântaros, levantaram as tochas, tocaram as trombetas e gritaram: «Espada do Senhor e de Gideão!».",
      "Os midianitas acordaram em pânico, confundiram-se e lutaram uns contra os outros, fugindo. Israel venceu, e ficou claro que a vitória vinha de Deus."
    ],
    lesson: "Deus vê em ti mais do que tu vês. Ele não precisa de grandes números nem de pessoas perfeitas; precisa de corações disponíveis. Quando somos fracos, fica claro que a glória é d'Ele."
  },
  {
    id: "sansao", t: "ot", icon: "💪", title: "Sansão e Dalila", refs: ["jz 16:4-30"],
    summary: "O homem mais forte de Israel perdeu a força quando brincou com o seu chamado.",
    story: [
      "Sansão foi consagrado a Deus desde o nascimento e nunca devia cortar o cabelo. O Espírito do Senhor dava-lhe uma força extraordinária contra os filisteus, inimigos de Israel. Mas Sansão apaixonou-se por Dalila, e os chefes filisteus ofereceram-lhe muito dinheiro para descobrir o segredo da sua força.",
      "Dalila perguntou várias vezes. Sansão enganou-a três vezes, mas ela insistiu dia após dia, até ele ficar angustiado e contar tudo: «Nunca passou navalha pela minha cabeça; se for rapado, a minha força me deixará». Enquanto dormia, cortaram-lhe o cabelo. Ele acordou sem saber que o Senhor se tinha retirado dele.",
      "Os filisteus prenderam-no, furaram-lhe os olhos e puseram-no a moer na prisão. Mas o cabelo começou a crescer de novo. Numa grande festa ao seu deus Dagom, trouxeram Sansão para o humilhar.",
      "Sansão pediu ao rapaz que o guiava para o encostar às colunas do templo e orou: «Senhor Deus, lembra-te de mim e fortalece-me só esta vez». Empurrou as colunas com toda a força e o templo desabou sobre os chefes filisteus."
    ],
    lesson: "Os dons de Deus não são brinquedos. Pequenas concessões repetidas podem levar a grandes quedas. Mas a história termina com esperança: mesmo depois de falharmos, Deus ouve a oração de quem volta para Ele."
  },
  {
    id: "rute", t: "ot", icon: "🌾", title: "Rute e Noemi", refs: ["rt 1", "rt 2", "rt 4:13-17"],
    summary: "Uma estrangeira leal encontrou um novo lar e entrou na família de Jesus.",
    story: [
      "Em tempo de fome, Noemi foi com o marido e os dois filhos para Moabe. Ali os filhos casaram com moabitas, Orfa e Rute. Mas, com os anos, morreram o marido e os dois filhos de Noemi. Ela decidiu voltar a Belém e disse às noras que regressassem às suas famílias.",
      "Orfa despediu-se com lágrimas, mas Rute agarrou-se a Noemi e disse: «Aonde quer que tu fores, irei eu; o teu povo é o meu povo, o teu Deus é o meu Deus». As duas chegaram a Belém no início da colheita da cevada, pobres e sozinhas.",
      "Rute foi apanhar as espigas que caíam atrás dos ceifeiros, e foi parar ao campo de Boaz, um parente de Noemi. Boaz tinha ouvido falar da sua bondade para com a sogra e tratou-a com generosidade, mandando deixar espigas de propósito para ela.",
      "Boaz, como parente resgatador, casou com Rute. Tiveram um filho, Obede, que foi avô do rei David. As mulheres de Belém disseram a Noemi: «Bendito seja o Senhor, que não deixou hoje de te dar remidor». A tristeza transformou-se em alegria."
    ],
    lesson: "A lealdade e a bondade nunca passam despercebidas a Deus. Ele cuida dos estrangeiros, das viúvas e dos que estão sozinhos, e escreve histórias de redenção a partir das nossas perdas. Rute, uma estrangeira, entrou na linhagem de Jesus."
  },
  {
    id: "samuel", t: "ot", icon: "🕯️", title: "O menino Samuel ouve Deus", refs: ["1sm 3"],
    summary: "Uma noite, Deus chamou um menino pelo nome.",
    story: [
      "Samuel era um menino que servia ao Senhor no templo, junto ao sacerdote Eli. Naqueles dias, a palavra do Senhor era rara. Uma noite, quando Samuel estava deitado perto da arca de Deus, ouviu uma voz a chamar: «Samuel!».",
      "Ele correu até Eli: «Eis-me aqui, porque tu me chamaste». Eli respondeu: «Não te chamei; torna a deitar-te». Aconteceu o mesmo uma segunda e uma terceira vez. Samuel ainda não conhecia a voz do Senhor.",
      "Então Eli percebeu que era Deus quem chamava o menino, e ensinou-lhe: «Se te chamar, dirás: Fala, Senhor, porque o teu servo ouve». Samuel voltou a deitar-se. O Senhor veio e chamou como das outras vezes: «Samuel, Samuel!». E ele respondeu: «Fala, porque o teu servo ouve».",
      "Deus confiou-lhe uma mensagem séria. Samuel cresceu, o Senhor estava com ele e não deixou cair em terra nenhuma das suas palavras. Todo o Israel reconheceu que Samuel era profeta do Senhor."
    ],
    lesson: "Deus fala também com os pequenos e chama nos pelo nome. Às vezes precisamos de alguém mais experiente que nos ajude a reconhecer a Sua voz. Aprende a orar como Samuel: «Fala, Senhor, que o teu servo ouve»."
  },
  {
    id: "david", t: "ot", icon: "🪨", title: "David e Golias", refs: ["1sm 17:1-11", "1sm 17:32-50"],
    summary: "Um jovem pastor venceu um gigante com uma funda e com fé em Deus.",
    story: [
      "Os exércitos de Israel e dos filisteus estavam frente a frente, separados por um vale. Todos os dias, o gigante Golias, com quase três metros de altura e armadura pesada, desafiava Israel: «Escolhei um homem que venha lutar comigo!». Durante quarenta dias, o rei Saul e os seus soldados tremiam de medo.",
      "David, um jovem pastor, foi levar comida aos irmãos e ouviu o desafio. Ficou indignado: quem era aquele para desafiar os exércitos do Deus vivo? Disse a Saul: «Eu irei lutar com ele. O Senhor que me livrou do leão e do urso me livrará da mão deste filisteu».",
      "Saul quis vesti-lo com a sua armadura, mas era pesada demais. David foi só com o cajado, a funda e cinco pedras lisas do ribeiro. Golias riu-se dele. David respondeu: «Tu vens a mim com espada e lança; eu vou a ti em nome do Senhor dos Exércitos. A batalha é do Senhor».",
      "David correu em direção ao gigante, pôs uma pedra na funda e atirou. A pedra acertou na testa de Golias, que caiu com o rosto em terra. Os filisteus fugiram, e Israel teve uma grande vitória."
    ],
    lesson: "Os gigantes da vida parecem enormes quando olhamos para eles; parecem pequenos quando olhamos para Deus. Usa o que Deus já te deu, lembra-te das vitórias passadas e enfrenta os desafios em nome do Senhor."
  },
  {
    id: "elias", t: "ot", icon: "🔥", title: "Elias e o fogo do céu", refs: ["1rs 18:20-39"],
    summary: "No monte Carmelo, Deus mostrou quem é o verdadeiro Deus.",
    story: [
      "Israel tinha-se afastado de Deus para adorar o ídolo Baal, e havia anos de seca. O profeta Elias reuniu o povo e 450 profetas de Baal no monte Carmelo e perguntou: «Até quando coxeareis entre dois pensamentos? Se o Senhor é Deus, segui-o; se é Baal, segui-o». O povo ficou calado.",
      "Elias propôs um teste: cada lado prepararia um novilho sobre lenha, sem pôr fogo. O Deus que respondesse com fogo seria o verdadeiro Deus. Os profetas de Baal clamaram desde a manhã até à tarde, dançaram e gritaram, mas não houve voz nem resposta.",
      "Então Elias reconstruiu o altar do Senhor com doze pedras, cavou um rego à volta e mandou encharcar o sacrifício e a lenha com água, três vezes, até a água encher o rego. Depois orou com simplicidade: «Responde-me, Senhor, para que este povo conheça que tu és o Senhor Deus».",
      "Caiu fogo do Senhor e consumiu o holocausto, a lenha, as pedras, o pó e até a água! O povo prostrou-se e exclamou: «Só o Senhor é Deus! Só o Senhor é Deus!». Pouco depois, a chuva voltou a cair."
    ],
    lesson: "Não dá para viver dividido entre Deus e outros ídolos. O Deus verdadeiro ouve e responde. Uma oração simples, feita com fé, vale mais do que muito barulho."
  },
  {
    id: "fornalha", t: "ot", icon: "✨", title: "Os três amigos na fornalha", refs: ["dn 3:13-30"],
    summary: "Três jovens recusaram adorar uma estátua, e Deus esteve com eles no fogo.",
    story: [
      "O rei Nabucodonosor mandou fazer uma enorme estátua de ouro e ordenou que todos se prostrassem diante dela quando ouvissem a música. Quem não o fizesse seria lançado numa fornalha de fogo ardente. Três jovens judeus, Sadraque, Mesaque e Abednego, recusaram-se a adorar a estátua.",
      "Furioso, o rei deu-lhes mais uma oportunidade. A resposta deles foi corajosa: «O nosso Deus pode livrar-nos da fornalha. E, se não, fica sabendo, ó rei, que não serviremos os teus deuses nem adoraremos a estátua».",
      "O rei mandou aquecer a fornalha sete vezes mais e lançá-los lá dentro, amarrados. O fogo era tão forte que matou os soldados que os levaram. Mas, de repente, o rei levantou-se espantado: «Não lançámos três homens? Eu vejo quatro homens soltos, a passear no meio do fogo, sem dano, e o aspeto do quarto é semelhante ao filho dos deuses!».",
      "Os três saíram da fornalha. Nem um cabelo estava queimado, nem havia cheiro de fogo nas suas roupas. O rei louvou o Deus deles, que livrou os seus servos."
    ],
    lesson: "Fidelidade a Deus às vezes custa caro. Deus nem sempre nos livra de entrar no fogo, mas promete estar connosco dentro dele. A fé verdadeira diz: «Deus pode livrar-me; e se não, continuarei fiel»."
  },
  {
    id: "daniel", t: "ot", icon: "🦁", title: "Daniel na cova dos leões", refs: ["dn 6"],
    summary: "Daniel continuou a orar, mesmo sob ameaça de morte, e Deus fechou a boca dos leões.",
    story: [
      "Daniel era um dos governantes mais importantes do rei Dario, porque havia nele um espírito excelente. Os outros governantes, invejosos, procuraram uma falha nele, mas não encontraram nenhuma. Então decidiram atacá-lo na sua fé.",
      "Convenceram o rei a assinar uma lei: durante trinta dias, quem fizesse uma petição a qualquer deus ou homem, além do rei, seria lançado na cova dos leões. Daniel soube da lei, foi para casa, abriu as janelas viradas para Jerusalém e, como fazia sempre, ajoelhou-se três vezes por dia para orar e dar graças a Deus.",
      "Os inimigos apanharam-no a orar e denunciaram-no. O rei ficou muito triste, porque gostava de Daniel, mas a lei não podia ser mudada. Daniel foi lançado na cova e o rei disse: «O teu Deus, a quem tu continuamente serves, ele te livrará». O rei passou a noite em jejum, sem dormir.",
      "De madrugada correu à cova e chamou. Daniel respondeu: «O meu Deus enviou o seu anjo e fechou a boca dos leões». Daniel saiu sem nenhum ferimento, porque tinha crido no seu Deus. O rei mandou que todo o reino temesse o Deus de Daniel."
    ],
    lesson: "Hábitos de oração construídos nos dias calmos sustentam-nos nos dias difíceis. Daniel não mudou a sua fidelidade por causa da pressão. Deus honra quem O honra."
  },
  {
    id: "jonas", t: "ot", icon: "🐋", title: "Jonas e o grande peixe", refs: ["jn 1", "jn 2", "jn 3"],
    summary: "Jonas fugiu de Deus, mas Deus não desistiu dele nem de Nínive.",
    story: [
      "Deus mandou o profeta Jonas ir a Nínive, uma grande cidade cheia de maldade, e avisá-la do juízo. Mas Jonas não queria que os inimigos de Israel recebessem misericórdia. Fugiu na direção oposta e entrou num navio para Társis.",
      "Deus enviou uma grande tempestade. Os marinheiros, aterrorizados, descobriram que a culpa era de Jonas. Ele próprio disse: «Lançai-me ao mar, e o mar se aquietará». Assim fizeram, e o mar acalmou. Mas o Senhor preparou um grande peixe que engoliu Jonas, e ele ficou três dias e três noites no ventre do peixe.",
      "Lá dentro, Jonas orou a Deus e reconheceu: «Do Senhor vem a salvação». O Senhor falou ao peixe, e este vomitou Jonas em terra seca. Deus voltou a falar-lhe uma segunda vez: «Levanta-te, vai a Nínive».",
      "Desta vez Jonas foi e anunciou: «Ainda quarenta dias, e Nínive será subvertida». Para surpresa dele, todo o povo creu em Deus, desde o rei até ao mais pequeno: jejuaram e deixaram os maus caminhos. Deus viu o arrependimento deles e teve compaixão da cidade."
    ],
    lesson: "Não conseguimos fugir de Deus, e Ele dá segundas oportunidades. O Seu amor alcança até aqueles que achamos que não merecem. Deus quer que todos se arrependam e vivam."
  },
  {
    id: "ester", t: "ot", icon: "👑", title: "Ester, a rainha corajosa", refs: ["et 4", "et 5:1-3", "et 7"],
    summary: "Uma jovem judia arriscou a vida para salvar o seu povo.",
    story: [
      "Ester era uma jovem judia órfã, criada pelo primo Mardoqueu, que se tornou rainha da Pérsia. Hamã, o homem mais poderoso do reino depois do rei, odiava Mardoqueu porque ele não se inclinava diante dele. Por vingança, Hamã conseguiu uma lei para destruir todos os judeus do império num só dia.",
      "Mardoqueu pediu a Ester que intercedesse junto do rei. Mas havia um problema: quem entrasse sem ser chamado podia ser condenado à morte. Mardoqueu disse-lhe: «Quem sabe se para tal tempo como este chegaste a este reino?». Ester pediu a todos os judeus que jejuassem por ela três dias e respondeu: «Irei ter com o rei, e se perecer, pereci».",
      "Ao terceiro dia, Ester vestiu as roupas reais e entrou. O rei estendeu-lhe o cetro de ouro: estava salva! Ela convidou o rei e Hamã para dois banquetes. No segundo, revelou: «Pede-se a minha vida e a do meu povo, porque fomos vendidos para sermos destruídos». O rei perguntou quem tinha feito aquilo. Ester apontou: «Este mau Hamã!».",
      "Hamã foi castigado, Mardoqueu foi honrado, e os judeus receberam o direito de se defender. A tristeza tornou-se festa, celebrada até hoje como Purim."
    ],
    lesson: "Deus nem é mencionado pelo nome no livro de Ester, mas a Sua mão está em cada detalhe. Talvez estejas onde estás «para um tempo como este». A coragem nasce da oração e da confiança em Deus."
  },
  {
    id: "nascimento", t: "nt", icon: "🌟", title: "O nascimento de Jesus", refs: ["lc 1:26-38", "lc 2:1-20"],
    summary: "O Filho de Deus nasceu numa manjedoura em Belém.",
    story: [
      "Em Nazaré, o anjo Gabriel apareceu a uma jovem chamada Maria, noiva de José. Disse-lhe: «Alegra-te, muito favorecida! O Senhor é contigo». Anunciou que ela daria à luz um filho, a quem chamaria Jesus, o Filho do Altíssimo, cujo reino não teria fim. Maria perguntou como seria possível, e o anjo explicou que o Espírito Santo viria sobre ela, porque para Deus nada é impossível. Maria respondeu: «Eis aqui a serva do Senhor».",
      "Pouco antes do nascimento, o imperador mandou fazer um recenseamento, e José teve de ir com Maria a Belém, a cidade de David. Lá chegou o tempo do parto. Como não havia lugar na estalagem, Maria deu à luz o seu filho, envolveu-o em panos e deitou-o numa manjedoura.",
      "Naquela noite, nos campos, pastores guardavam os rebanhos. Um anjo apareceu-lhes, a glória do Senhor brilhou à volta deles e disse: «Não temais, eis aqui vos trago novas de grande alegria: hoje vos nasceu o Salvador, que é Cristo, o Senhor». De repente, uma multidão de anjos louvava: «Glória a Deus nas alturas, paz na terra».",
      "Os pastores foram depressa a Belém e encontraram Maria, José e o menino na manjedoura. Contaram a todos o que tinham ouvido e voltaram glorificando a Deus. Maria guardava todas estas coisas no coração."
    ],
    lesson: "Deus veio até nós da forma mais humilde, para que ninguém se sinta longe demais d'Ele. A primeira notícia foi dada a pastores simples: o Evangelho é boa notícia para todos."
  },
  {
    id: "batismo", t: "nt", icon: "🕊️", title: "O batismo e as tentações de Jesus", refs: ["mt 3:13-17", "mt 4:1-11"],
    summary: "O Pai confirmou o Filho, e Jesus venceu o diabo com a Palavra.",
    story: [
      "Jesus foi da Galileia ao rio Jordão para ser batizado por João Batista. João quis impedi-lo: «Eu careço de ser batizado por ti, e vens tu a mim?». Jesus respondeu que convinha cumprir toda a justiça. Quando saiu da água, os céus abriram-se, o Espírito de Deus desceu como uma pomba sobre Ele e uma voz do céu disse: «Este é o meu Filho amado, em quem me comprazo».",
      "Logo depois, o Espírito levou Jesus ao deserto. Jesus jejuou quarenta dias e quarenta noites e teve fome. Então o tentador aproximou-se: «Se tu és o Filho de Deus, manda que estas pedras se transformem em pães». Jesus respondeu: «Está escrito: Nem só de pão viverá o homem, mas de toda a palavra que sai da boca de Deus».",
      "O diabo levou-o ao alto do templo e desafiou-o a atirar-se, citando um salmo. Jesus respondeu: «Também está escrito: Não tentarás o Senhor teu Deus». Depois mostrou-lhe todos os reinos do mundo e disse: «Tudo isto te darei se, prostrado, me adorares». Jesus ordenou: «Vai-te, Satanás, porque está escrito: Ao Senhor teu Deus adorarás, e só a ele servirás».",
      "O diabo deixou-o, e anjos vieram servi-lo."
    ],
    lesson: "A tua identidade vem do amor do Pai, antes de qualquer conquista. Nas tentações, Jesus não discutiu: usou a Palavra de Deus. Conhecer a Bíblia é a tua melhor defesa."
  },
  {
    id: "cana", t: "nt", icon: "🍷", title: "As bodas de Caná", refs: ["jo 2:1-11"],
    summary: "O primeiro milagre de Jesus aconteceu numa festa de casamento.",
    story: [
      "Houve um casamento em Caná da Galileia. Maria, a mãe de Jesus, estava lá, e Jesus e os seus discípulos também foram convidados. A meio da festa, aconteceu algo muito embaraçoso para os noivos: acabou o vinho.",
      "Maria foi ter com Jesus e disse: «Não têm vinho». Depois disse aos empregados: «Fazei tudo quanto ele vos disser». Havia ali seis talhas de pedra, cada uma com capacidade para muitos litros, usadas para as purificações.",
      "Jesus disse: «Enchei de água essas talhas». E encheram-nas até cima. Depois disse: «Tirai agora, e levai ao mestre-sala». Quando o mestre-sala provou a água transformada em vinho, sem saber de onde vinha, chamou o noivo e disse: «Todo o homem põe primeiro o vinho bom, mas tu guardaste até agora o bom vinho».",
      "Este foi o primeiro dos sinais de Jesus. Manifestou a sua glória, e os seus discípulos creram n'Ele."
    ],
    lesson: "Jesus importa-se com as nossas alegrias e com os nossos embaraços. O conselho de Maria continua atual: «Fazei tudo quanto ele vos disser». Quando obedecemos nas coisas simples, como encher talhas de água, Ele faz o extraordinário."
  },
  {
    id: "tempestade", t: "nt", icon: "⛵", title: "Jesus acalma a tempestade", refs: ["mc 4:35-41"],
    summary: "Os ventos e o mar obedecem à voz de Jesus.",
    story: [
      "Ao fim de um dia de ensino, Jesus disse aos discípulos: «Passemos para a outra margem». Entraram no barco e partiram pelo mar da Galileia. Jesus estava tão cansado que adormeceu na popa, com a cabeça numa almofada.",
      "De repente levantou-se uma grande tempestade de vento. As ondas batiam no barco e ele começou a encher-se de água. Os discípulos, muitos deles pescadores experientes, ficaram aterrorizados. Acordaram Jesus: «Mestre, não te importa que pereçamos?».",
      "Jesus levantou-se, repreendeu o vento e disse ao mar: «Cala-te, aquieta-te». O vento parou e fez-se grande bonança. Depois perguntou-lhes: «Porque sois tão tímidos? Ainda não tendes fé?».",
      "Os discípulos ficaram cheios de temor e diziam uns aos outros: «Quem é este, que até o vento e o mar lhe obedecem?»."
    ],
    lesson: "Ter Jesus no barco não impede as tempestades, mas garante que não afundamos. Ele não está indiferente ao teu medo. A Sua voz tem autoridade sobre qualquer tempestade da tua vida."
  },
  {
    id: "aguas", t: "nt", icon: "👣", title: "Pedro caminha sobre as águas", refs: ["mt 14:22-33"],
    summary: "Enquanto olhou para Jesus, Pedro andou sobre o mar.",
    story: [
      "Depois de alimentar a multidão, Jesus mandou os discípulos atravessarem o mar de barco e subiu ao monte para orar sozinho. Durante a noite, o barco estava no meio do mar, açoitado pelas ondas, com o vento contrário.",
      "De madrugada, Jesus foi ter com eles, andando sobre o mar. Os discípulos gritaram de medo: «É um fantasma!». Mas Jesus falou logo: «Tende bom ânimo, sou eu, não temais».",
      "Pedro respondeu: «Senhor, se és tu, manda-me ir ter contigo por cima das águas». Jesus disse: «Vem». Pedro desceu do barco e andou sobre as águas em direção a Jesus. Mas, ao sentir o vento forte, teve medo, começou a afundar e gritou: «Senhor, salva-me!».",
      "Imediatamente Jesus estendeu a mão, segurou-o e disse: «Homem de pouca fé, porque duvidaste?». Quando subiram para o barco, o vento acalmou. Os que estavam no barco adoraram Jesus, dizendo: «És verdadeiramente o Filho de Deus»."
    ],
    lesson: "Enquanto olhamos para Jesus, fazemos o impossível; quando olhamos para o vento, afundamos. Mas mesmo quando a fé falha, basta clamar «Senhor, salva-me», e a Sua mão está logo ali."
  },
  {
    id: "paes", t: "nt", icon: "🍞", title: "Cinco pães e dois peixes", refs: ["jo 6:1-14"],
    summary: "Jesus alimentou milhares com o lanche de um rapaz.",
    story: [
      "Uma grande multidão seguia Jesus porque via os milagres que Ele fazia pelos doentes. Jesus subiu a um monte com os discípulos e, ao ver tanta gente, perguntou a Filipe: «Onde compraremos pão, para estes comerem?». Jesus já sabia o que ia fazer, mas queria provar a fé de Filipe.",
      "Filipe fez as contas: nem duzentos dinheiros de pão chegariam para cada um comer um pouco. André disse: «Está aqui um rapaz que tem cinco pães de cevada e dois peixinhos; mas que é isto para tantos?».",
      "Jesus mandou que o povo se sentasse na relva. Eram cerca de cinco mil homens, além de mulheres e crianças. Jesus tomou os pães, deu graças e repartiu-os, e fez o mesmo com os peixes, tanto quanto queriam.",
      "Quando todos estavam saciados, Jesus disse: «Recolhei os pedaços que sobraram, para que nada se perca». Encheram doze cestos! O povo, vendo o sinal, dizia: «Este é verdadeiramente o profeta que devia vir ao mundo»."
    ],
    lesson: "O pouco que entregas nas mãos de Jesus pode tornar-se muito. Não olhes só para o que te falta; oferece o que tens, dá graças, e deixa Deus multiplicar."
  },
  {
    id: "samaritano", t: "nt", icon: "❤️", title: "O bom samaritano", refs: ["lc 10:25-37"],
    summary: "Jesus ensinou quem é o nosso próximo com uma história inesquecível.",
    story: [
      "Um doutor da lei perguntou a Jesus o que devia fazer para herdar a vida eterna. Jesus devolveu a pergunta, e ele respondeu corretamente: amar a Deus de todo o coração e ao próximo como a si mesmo. Querendo justificar-se, perguntou: «E quem é o meu próximo?». Jesus contou esta história.",
      "Um homem descia de Jerusalém para Jericó e caiu nas mãos de salteadores. Roubaram-no, espancaram-no e deixaram-no meio morto à beira do caminho. Passou por ali um sacerdote, viu o e passou ao largo. Depois passou um levita, que também o viu e seguiu em frente.",
      "Mas um samaritano, que os judeus desprezavam, ao vê-lo teve compaixão. Aproximou-se, tratou as feridas com azeite e vinho, ligou as, pô-lo sobre o seu animal, levou-o para uma estalagem e cuidou dele. No dia seguinte, deu dinheiro ao estalajadeiro e disse: «Cuida dele, e tudo o que gastares a mais eu to pagarei quando voltar».",
      "Jesus perguntou: «Qual destes três te parece que foi o próximo daquele que caiu nas mãos dos salteadores?». O doutor da lei respondeu: «O que usou de misericórdia para com ele». Jesus disse: «Vai, e faz da mesma maneira»."
    ],
    lesson: "A pergunta certa não é «quem é o meu próximo?», mas «de quem posso ser próximo hoje?». O amor verdadeiro atravessa barreiras de tribo, religião e nação, e custa tempo e dinheiro."
  },
  {
    id: "prodigo", t: "nt", icon: "🏠", title: "O filho pródigo", refs: ["lc 15:11-32"],
    summary: "Um pai que corre para abraçar o filho que voltou.",
    story: [
      "Um homem tinha dois filhos. O mais novo pediu a sua parte da herança, como se o pai já tivesse morrido, e foi para uma terra distante, onde desperdiçou tudo numa vida desregrada. Quando gastou tudo, houve uma grande fome. Ele foi trabalhar a guardar porcos e desejava comer da comida dos animais, mas ninguém lhe dava nada.",
      "Então caiu em si e pensou: «Quantos trabalhadores do meu pai têm pão com fartura, e eu aqui morro de fome! Levantar-me-ei, irei ter com o meu pai e dir-lhe-ei: Pai, pequei contra o céu e perante ti. Já não sou digno de ser chamado teu filho; faz-me como um dos teus trabalhadores».",
      "Quando ainda estava longe, o pai viu-o, encheu-se de compaixão, correu, lançou-se ao seu pescoço e beijou-o. O filho começou o discurso, mas o pai mandou trazer a melhor roupa, um anel e sandálias, e preparar uma festa: «Este meu filho estava morto e reviveu, tinha-se perdido e foi achado».",
      "O filho mais velho, ao voltar do campo, ficou irado e não quis entrar. O pai saiu e pediu-lhe que entrasse: «Filho, tu sempre estás comigo, e todas as minhas coisas são tuas. Era justo alegrarmo-nos»."
    ],
    lesson: "Não importa quão longe foste: o Pai está à tua espera e corre ao teu encontro. E se és o irmão mais velho, cuidado com o orgulho: a graça é para celebrar, não para invejar."
  },
  {
    id: "zaqueu", t: "nt", icon: "🌳", title: "Zaqueu, o homem da árvore", refs: ["lc 19:1-10"],
    summary: "Um cobrador de impostos desprezado encontrou Jesus e mudou de vida.",
    story: [
      "Jesus estava a passar por Jericó. Ali vivia Zaqueu, chefe dos cobradores de impostos e muito rico. Os cobradores eram odiados porque trabalhavam para Roma e muitas vezes roubavam o povo. Zaqueu queria ver quem era Jesus, mas era de pequena estatura e a multidão não o deixava ver.",
      "Então correu à frente e subiu a uma figueira brava, por onde Jesus havia de passar. Quando Jesus chegou àquele lugar, olhou para cima e disse: «Zaqueu, desce depressa, porque hoje me convém pousar em tua casa». Zaqueu desceu a correr e recebeu-o com alegria.",
      "A multidão murmurava: «Entrou para ser hóspede de um homem pecador». Mas Zaqueu levantou-se e disse: «Senhor, eis que eu dou aos pobres metade dos meus bens; e, se em alguma coisa tenho defraudado alguém, o restituo quadruplicado».",
      "Jesus respondeu: «Hoje veio a salvação a esta casa, porque o Filho do homem veio buscar e salvar o que se havia perdido»."
    ],
    lesson: "Jesus conhece o teu nome e quer estar na tua casa, mesmo quando os outros te desprezam. Um encontro verdadeiro com Ele muda o coração, e um coração mudado muda a maneira como usamos o dinheiro e tratamos os outros."
  },
  {
    id: "lazaro", t: "nt", icon: "✨", title: "Lázaro sai do túmulo", refs: ["jo 11:1-44"],
    summary: "Jesus chorou com os amigos e depois chamou Lázaro de volta à vida.",
    story: [
      "Lázaro, irmão de Marta e Maria, de Betânia, estava muito doente. As irmãs mandaram dizer a Jesus: «Senhor, eis que está enfermo aquele que tu amas». Jesus amava aquela família, mas ficou ainda dois dias onde estava, dizendo que aquela doença era para a glória de Deus.",
      "Quando chegou a Betânia, Lázaro já estava no sepulcro havia quatro dias. Marta foi ao seu encontro: «Senhor, se tu estivesses aqui, o meu irmão não teria morrido». Jesus disse-lhe: «Eu sou a ressurreição e a vida; quem crê em mim, ainda que esteja morto, viverá. Crês tu isto?». Marta respondeu: «Sim, Senhor, creio que tu és o Cristo, o Filho de Deus».",
      "Maria também veio, chorando, e caiu aos pés de Jesus. Ao ver o seu choro e o dos que estavam com ela, Jesus comoveu-se profundamente. E Jesus chorou. Os judeus diziam: «Vede como o amava».",
      "Junto ao túmulo, uma gruta fechada com uma pedra, Jesus mandou tirar a pedra. Orou ao Pai e clamou em alta voz: «Lázaro, sai para fora!». E o que estava morto saiu, com as mãos e os pés ligados com faixas. Jesus disse: «Desligai-o, e deixai-o ir». Muitos creram n'Ele."
    ],
    lesson: "Jesus chora connosco na nossa dor; Ele não é indiferente. Mas também tem a última palavra sobre a morte. Às vezes Ele parece atrasado, mas o Seu tempo traz uma glória maior."
  },
  {
    id: "cruz", t: "nt", icon: "✝️", title: "A morte de Jesus na cruz", refs: ["lc 23:26-49"],
    summary: "Jesus deu a sua vida por nós e perdoou até os que o crucificaram.",
    story: [
      "Depois de ser preso, julgado injustamente e açoitado, Jesus foi levado para ser crucificado. Como estava muito fraco, os soldados obrigaram um homem chamado Simão de Cirene a levar a cruz atrás de Jesus. Muitas mulheres seguiam-no, chorando.",
      "No lugar chamado Calvário, crucificaram Jesus entre dois malfeitores. E Jesus orou: «Pai, perdoa-lhes, porque não sabem o que fazem». As pessoas escarneciam: «Salvou os outros; salve-se a si mesmo». Um dos malfeitores também o insultava, mas o outro repreendeu-o e disse: «Senhor, lembra-te de mim quando entrares no teu reino». Jesus respondeu: «Hoje estarás comigo no Paraíso».",
      "Ao meio-dia, houve trevas sobre toda a terra até às três da tarde. O véu do templo rasgou-se ao meio. Então Jesus clamou em alta voz: «Pai, nas tuas mãos entrego o meu espírito». E, dizendo isto, expirou.",
      "O centurião romano, vendo o que tinha acontecido, deu glória a Deus e disse: «Na verdade, este homem era justo». José de Arimateia pediu o corpo de Jesus e colocou-o num sepulcro novo, escavado na rocha."
    ],
    lesson: "Na cruz, Jesus levou o castigo que era nosso. O véu rasgado mostra que o caminho para Deus está aberto. Ninguém está longe demais: até um ladrão arrependido recebeu a promessa do Paraíso."
  },
  {
    id: "ressurreicao", t: "nt", icon: "🌅", title: "Jesus ressuscitou!", refs: ["jo 20:1-18", "lc 24:13-35"],
    summary: "O túmulo ficou vazio e Jesus apareceu vivo aos seus amigos.",
    story: [
      "No primeiro dia da semana, ainda escuro, Maria Madalena foi ao sepulcro e viu que a pedra tinha sido tirada. Correu a avisar Pedro e João, que vieram a correr e encontraram apenas os panos de linho dobrados. O corpo não estava lá.",
      "Maria ficou do lado de fora, a chorar. Viu dois anjos, e depois um homem que pensou ser o jardineiro. Ele perguntou: «Mulher, porque choras?». Então chamou-a pelo nome: «Maria!». Ela reconheceu-o imediatamente: «Mestre!». Era Jesus, vivo! Ele enviou-a a anunciar aos discípulos, e ela foi dizer: «Vi o Senhor!».",
      "Nesse mesmo dia, dois discípulos caminhavam tristes para Emaús. Jesus aproximou-se e caminhou com eles, mas não O reconheceram. Explicou-lhes, desde Moisés e todos os profetas, o que as Escrituras diziam sobre Ele. Ao chegarem, convidaram-no a ficar.",
      "À mesa, Jesus tomou o pão, abençoou-o, partiu-o e deu-lho. Abriram-se-lhes os olhos e reconheceram-no, e Ele desapareceu. Disseram: «Porventura não ardia em nós o nosso coração quando pelo caminho nos falava?». Voltaram logo a Jerusalém para contar: «O Senhor ressuscitou verdadeiramente!»."
    ],
    lesson: "A ressurreição muda tudo: a morte foi vencida e Jesus está vivo hoje. Ele chama-te pelo nome como chamou Maria, e caminha contigo mesmo quando não O reconheces. Lê as Escrituras e deixa o teu coração arder."
  },
  {
    id: "pentecostes", t: "nt", icon: "🔥", title: "O Pentecostes", refs: ["atos 2:1-41"],
    summary: "O Espírito Santo desceu e a Igreja nasceu com poder.",
    story: [
      "Antes de subir ao céu, Jesus pediu aos discípulos que esperassem em Jerusalém pela promessa do Pai. No dia de Pentecostes, estavam todos reunidos no mesmo lugar. De repente veio do céu um som como de um vento veemente e impetuoso, que encheu toda a casa, e apareceram línguas como de fogo, que pousaram sobre cada um deles.",
      "Todos foram cheios do Espírito Santo e começaram a falar noutras línguas. Em Jerusalém havia judeus de muitas nações, e cada um ouvia os discípulos a falar na sua própria língua as grandes obras de Deus. Uns ficaram maravilhados; outros zombavam, dizendo que estavam embriagados.",
      "Então Pedro, o mesmo que semanas antes tinha negado Jesus com medo, levantou-se com coragem e pregou. Explicou que aquilo era o cumprimento da profecia de Joel e anunciou que Jesus, crucificado, tinha ressuscitado e era Senhor e Cristo.",
      "As pessoas ficaram com o coração compungido e perguntaram: «Que faremos?». Pedro respondeu: «Arrependei-vos, e cada um de vós seja batizado em nome de Jesus Cristo, e recebereis o dom do Espírito Santo». Naquele dia, cerca de três mil pessoas creram e foram batizadas."
    ],
    lesson: "O Espírito Santo transforma pessoas medrosas em testemunhas corajosas. A promessa é para ti também. Deus quer encher-te do Seu Espírito para viveres e partilhares o Evangelho."
  },
  {
    id: "paulo", t: "nt", icon: "⚡", title: "Saulo no caminho de Damasco", refs: ["atos 9:1-22"],
    summary: "O maior perseguidor da Igreja tornou-se o seu maior missionário.",
    story: [
      "Saulo era um fariseu zeloso que perseguia os cristãos com ódio. Pediu cartas ao sumo sacerdote para ir a Damasco prender todos os que seguiam o Caminho e levá-los presos para Jerusalém.",
      "Perto de Damasco, de repente, uma luz do céu brilhou à sua volta. Saulo caiu por terra e ouviu uma voz: «Saulo, Saulo, porque me persegues?». Ele perguntou: «Quem és, Senhor?». E a voz respondeu: «Eu sou Jesus, a quem tu persegues». Quando se levantou, Saulo estava cego, e levaram-no pela mão até Damasco. Ficou três dias sem ver, sem comer e sem beber.",
      "Em Damasco vivia um discípulo chamado Ananias. Deus mandou-o ir orar por Saulo. Ananias teve medo, porque conhecia a fama daquele homem. Mas o Senhor disse: «Vai, porque este é para mim um vaso escolhido, para levar o meu nome diante dos gentios e dos reis».",
      "Ananias foi, pôs as mãos sobre ele e disse: «Irmão Saulo, o Senhor Jesus enviou-me para que tornes a ver e sejas cheio do Espírito Santo». Logo caíram dos seus olhos como que umas escamas, e ele voltou a ver. Foi batizado e começou imediatamente a pregar que Jesus é o Filho de Deus. Mais tarde ficou conhecido como o apóstolo Paulo."
    ],
    lesson: "Ninguém está longe demais da graça de Deus. Deus pode transformar o pior inimigo num grande servo. E repara em Ananias: às vezes Deus pede-nos para acolher como irmão quem nós temíamos."
  }
];
