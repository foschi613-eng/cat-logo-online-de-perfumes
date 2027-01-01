/* =====================================================================
   DADOS DO CATÁLOGO.
   Os produtos são gerenciados na planilha Google indicada em LOJA.planilha
   (aba "Produtos"). A lista PRODUTOS abaixo é a reserva: aparece só quando a
   planilha não responde, e empresta foto/cor aos produtos de mesmo código.
   ===================================================================== */

const LOJA = {
  nome: "Cantinho da Béca",               // nome da loja
  assinatura: "Perfumaria",               // linha pequena abaixo do nome
  colecao: "2026",                        // aparece no topo: "Catálogo 2026"
  apresentacao:
    "Explore as notas de cada perfume e encontre o aroma que é a sua cara.",
  whatsapp: "5514997361084",              // só números, com DDI (55) e DDD
  assistente: "Béca",                     // nome da assistente virtual (a personagem do canto da tela)
  planilha: "1DsQ00CadrqyRlPYGPifuzJhugApQqv00ptmkHhQGsUk", // planilha Google de onde vêm os produtos (vazio = usa a lista abaixo)
  pagamento: "Pix ou dinheiro; outras formas, combine com a gente no WhatsApp",                          // opcional. Ex.: "Pix, dinheiro ou cartão"
  entrega: "",                            // opcional. Ex.: "Entrega grátis em Bauru; outras cidades a combinar"
  // Endereço /exec do Apps Script das avaliações (ver ferramentas/avaliacoes/LEIA-ME.md). Vazio = avaliar.html envia pelo WhatsApp
  avaliacoes: "https://script.google.com/macros/s/AKfycby15fPQcVn8kr1lQUR1Zq1HEOMVser7abBgXEaVQNWUjAcME7KgpbdSYawSK16BfODpvA/exec",
  instagram: "",                          // sem @. Ex.: "minhaloja"
  cidade: "Lins · SP",                             // Ex.: "Araçatuba · SP"

  /* Avisos de poucas unidades ("Últimas unidades", "Só 1 unidade"): aparecem quando a Quantidade da planilha
     é igual ou menor que este número. 0 = desligados. Para religar, troque por 2, por exemplo. */
  avisoPoucasUnidades: 0,

  /* Ordem da lista: Lab 8 primeiro, depois os body splashes da Wepink, depois o resto; dentro de cada grupo,
     os mais vendidos na internet antes. São os códigos dos produtos, na ordem "mais vendidos" das lojas oficiais
     (lab8oficial.com.br e wepink.com.br, consultadas em 23/12/2026). Quem não está aqui fica no fim do seu grupo.
     Esgotados continuam depois dos disponíveis, e "Em breve" continua na seção do fim. */
  maisVendidos: [
    // Lab 8
    "lab8-effervescent-summer", "lab8-codigo-8", "lab8-diamant", "lab8-dolce-blue", "lab8-blue-savana", "lab8-enigma-perfeito",
    "lab8-la-vita", "lab8-the-night", "lab8-cherry-intense", "lab8-windstorm", "lab8-al-zahabi", "lab8-vanilla", "lab8-solene",
    // Body splashes Wepink
    "vf-golden", "obsessed-lovely", "fatal-black-for-her", "obsessed", "heaven-v", "heaven-blue", "celebrate-life",
    "liberte", "heaven", "perfect-pear", "wonderful", "eternal-sucre", "brave-element", "lauv-green", "vf-aqua", "vf",
    "liberte-affair", "ever-strong", "lion-blanc", "heaven-pink", "lion-noir",
    // Perfumes, cremes, kits e desodorantes Wepink
    "vf-golden-perfume", "fatal-black-for-her-perfume", "body-cream-vf-golden", "kit-vf-golden", "kit-vf-golden-splash-cream",
    "body-cream-fatal-black-for-her", "liberte-perfume", "kit-fatal-black-for-her", "brave-element-perfume",
    "antitranspirante-heaven-santal-fig", "lion-blanc-perfume", "obsessed-lovely-perfume", "body-cream-heaven-pink"
  ],

  /* Campanha do banner do topo: terceiro slide (depois da Lab 8 e da linha árabe), aparece até o dia "fim" (inclusive). Para desligar, apague "titulo". */
  campanha: {
    selo: "Especial de Natal",
    titulo: "Presente que perfuma o Natal inteiro",
    texto: "Body splash e roll-on originais com preço de Natal. Poucas unidades: escolha o seu antes que acabe.",
    botao: "Escolher meu presente",
    fim: "2026-12-25",
    imagem: "img/cenas/natal-vf-rollon.webp",             // celular e tablet
    imagemLarga: "img/cenas/natal-vf-rollon-largo.webp",  // computador: ocupa o banner inteiro, atrás do texto
    produtos: ["vf", "antitranspirante-heaven-santal-fig"]  // os da foto; se todos esgotarem, voltam as fotos das promoções
  },

  /* Banner das Trilogias das Deusas: PRIMEIRO slide do topo (Bruno, 31/12/2026), sem preço.
     "chegada" aparece enquanto as duas estiverem "Em breve" na planilha; depois vira "Pronta entrega".
     O botão filtra o catálogo por "busca". Some quando as duas esgotarem. Para desligar, apague "titulo". */
  novidadeTrilogias: {
    selo: "Novidade",
    chegada: "Chegando em janeiro",
    titulo: "Trilogia das Deusas I\u00a0e\u00a0II",
    texto: "Seis minis de body splash da Aura Beauty, com 60 ml cada, para levar uma deusa diferente na bolsa todo dia.",
    botao: "Conhecer as trilogias",
    busca: "Trilogia",
    imagem: "img/cenas/trilogias-deusas.webp",
    produtos: ["aura-trilogia-deusas", "aura-trilogia-deusas-ii"]
  },

  /* Banner "Novidade Lab 8": um só para a marca.
     O botão filtra o catálogo por "busca"; "produtos" são os frascos da foto. Para desligar, apague "titulo". */
  novidadeLab8: {
    selo: "Novidade no catálogo",
    titulo: "Lab 8. O\u00a0rastro que\u00a0fica.",
    texto: "Inspirações dos perfumes mais desejados do mundo, em alta concentração. E muitas outras novidades...",
    botao: "Conhecer a Lab 8",
    busca: "Lab 8",
    imagem: "img/cenas/lab8-rastro.webp",
    alt: "Frascos Solène, The Night, Código 8 e Blue Savana, da Lab 8",
    produtos: ["lab8-solene", "lab8-the-night", "lab8-codigo-8", "lab8-blue-savana"]
  },

  /* Banner "Em breve" do Código 8 (Bruno, 31/12/2026): arte e frase enviadas por ele. Vem logo depois da Lab 8 e abre a ficha.
     "Em breve" sai da planilha: quando o perfume chegar, o selo vira "Pronta entrega" e "textoChegou" entra no lugar de "texto".
     Some se esgotar. Para desligar, apague "titulo". */
  emBreveCodigo8: {
    classe: "codigo8", sobre: "Lab 8 · Código 8",
    titulo: "Algumas fragrâncias não\u00a0se\u00a0esquecem.\nElas\u00a0te\u00a0marcam.",
    texto: "Em breve...",
    textoChegou: "Chegou.",
    botao: "Conhecer o Código 8", ficha: "lab8-codigo-8",
    imagem: "img/cenas/codigo-8-em-breve.webp",
    alt: "Frasco preto com o número 8 em dourado, envolto em fumaça dourada",
    produtos: ["lab8-codigo-8"]
  },

  /* Banner "Em breve" do Cherry Intense, linha Fluy da Lab 8 (Bruno, 31/12/2026): mesmo modelo do Código 8 e logo depois dele.
     Foto oficial da Lab 8 com os ingredientes das notas embaixo, junto das cerejas (Bruno, 31/12/2026). Para desligar, apague "titulo". */
  emBreveCherry: {
    classe: "codigo8 cherry", sobre: "Lab 8 · Cherry Intense",
    titulo: "Doce como cereja.\nIrresistível como\u00a0você.",
    texto: "Em breve...",
    textoChegou: "Chegou.",
    botao: "Conhecer o Cherry", ficha: "lab8-cherry-intense",
    imagem: "img/cenas/cherry-ingredientes.webp",
    alt: "Frasco do Cherry Intense com cerejas, melancia, maçã, limão, jasmim, baunilha, âmbar e cedro",
    produtos: ["lab8-cherry-intense"]
  },

  /* Banner da linha árabe: segundo slide do topo. "Em breve" ou "Pronta entrega" sai da situação dos produtos na planilha.
     Para desligar, apague "titulo". */
  linhaArabe: {
    selo: "Linha árabe",
    titulo: "Três desejos? Bastam duas borrifadas.",
    texto: "Al Zahabi, o ouro que chega antes de você. Vanilla, a baunilha que arranca elogios.",
    imagem: "img/cenas/linha-arabe.webp",
    produtos: ["lab8-al-zahabi", "lab8-vanilla"]
  },

  /* Banners "Queridinhos da Wepink" (Bruno, 31/12/2026): para a cliente conhecer os mais vendidos. Nesta ordem, depois da Lab 8,
     da linha árabe e do Natal. Aparecem SEMPRE, mesmo com o produto esgotado, e não mostram preço.
     O selo ganha "Em breve" ou "Pronta entrega" conforme a planilha. O botão filtra o catálogo por "busca" ou, com "ficha", abre
     direto a ficha daquele código. "classe" escolhe as cores (css/estilo.css). Para tirar um banner, apague o bloco dele. */
  queridinhos: [
    {
      classe: "golden", selo: "Mais vendido", sobre: "Wepink · VF Golden",
      titulo: "Seu momento de ouro, todo\u00a0dia.",
      texto: "Pimenta rosa e mandarina na chegada, jasmim no coração e um final doce de praline.",
      botao: "Conhecer o VF Golden", busca: "VF Golden",
      imagem: "img/cenas/queridos-vf-golden.webp",
      alt: "Body splash e perfume VF Golden, da Wepink, com mandarina, jasmim, peônia e praline",
      produtos: ["vf-golden", "vf-golden-perfume"]
    },
    {
      classe: "pink", selo: "Queridinho", sobre: "Wepink · Heaven Pink",
      titulo: "O céu tem cheiro. E\u00a0é\u00a0cor-de-rosa.",
      texto: "Frutas luminosas, um buquê de flores delicadas e o abraço cremoso da baunilha.",
      botao: "Conhecer o Heaven Pink", busca: "Heaven Pink",
      imagem: "img/cenas/queridos-heaven-pink.webp",
      alt: "Body splash e body cream Heaven Pink, da Wepink, com peônia, rosa e jasmim",
      produtos: ["heaven-pink", "body-cream-heaven-pink"]
    },
    {
      classe: "fatal", selo: "Mais vendido", sobre: "Wepink · Fatal Black For Her",
      titulo: "Impossível passar despercebida.",
      texto: "Flores brancas, rosa e um fundo doce de baunilha. Para mulheres memoráveis.",
      botao: "Conhecer o Fatal Black", busca: "Fatal Black",
      imagem: "img/cenas/fatal-black-flores.webp",             // celular e tablet
      imagemLarga: "img/cenas/fatal-black-flores-largo.webp",  // computador: ocupa o banner inteiro, atrás do texto
      alt: "Perfume, body cream e body splash Fatal Black For Her, da Wepink, entre jasmins, rosas e favas de baunilha",
      produtos: ["fatal-black-for-her-perfume", "body-cream-fatal-black-for-her", "fatal-black-for-her"]
    },
    {
      classe: "obsessed", selo: "Mais vendido", sobre: "Wepink · Obsessed",
      titulo: "Uma borrifada e vira obsessão.",
      texto: "Cereja e laranja sanguínea, a nobreza da gardênia e a doçura do mel com caramelo.",
      botao: "Conhecer o Obsessed", ficha: "obsessed",
      imagem: "img/cenas/queridos-obsessed.webp",
      alt: "Body splash Obsessed, da Wepink, com gardênia, laranja, baunilha e caramelo",
      produtos: ["obsessed"]
    },
    {
      classe: "lovely", selo: "Mais vendido", sobre: "Wepink · Obsessed Lovely",
      titulo: "Amor à primeira borrifada.",
      texto: "Frutas vermelhas, rosa e magnólia, com um fundo macio de baunilha.",
      botao: "Conhecer o Obsessed Lovely", busca: "Obsessed Lovely",
      imagem: "img/cenas/queridos-obsessed-lovely.webp",
      alt: "Body splash e perfume Obsessed Lovely, da Wepink, com rosa, flores brancas e baunilha",
      produtos: ["obsessed-lovely", "obsessed-lovely-perfume"]
    }
  ],

  /* Produtos com banner próprio no topo, por código e nesta ordem (vêm depois dos banners acima).
     Produto que não está aqui NÃO ganha banner, mesmo disponível ou em promoção. */
  produtosNoTopo: ["kit-vf-golden-splash-cream"],

  /* Chamada própria no banner do topo, por código do produto (sem ela, o banner usa o nome e a frase da planilha). */
  chamadas: {
    "kit-vf-golden-splash-cream": {
      sobre: "Kit VF Golden · Body Splash + Body Cream",
      titulo: "Dobre o poder do seu perfume.",
      texto: "Primeiro o hidratante, depois o body splash: a mesma fragrância em duas camadas, para intensificar o aroma e fazer ele durar mais na pele."
    }
  },

  /* Fotos com cenário (ingredientes das notas) para o banner do topo, por código do produto. */
  cenas: {
    "vf": "img/cenas/vf.webp",
    "vf-golden": "img/cenas/vf-golden.webp",
    "kit-vf-golden-splash-cream": "img/cenas/vf-golden.webp"
  },

  /* Segunda foto da ficha. Lab 8: o mesmo frasco ao lado do perfume em que ele é inspirado. Trilogias: qual é cada fragrância.
     "seta" é o que o leitor de tela diz no botão que leva à segunda foto. */
  fotos2: {
    "aura-trilogia-deusas": { img: "img/produtos/aura-trilogia-fragrancias.webp", seta: "Ver cada fragrância", alt: "Afrodite Garden: floral fresco. Aurora Shine: frutado gourmand. Radiant Hera: gourmand amendoado." },
    "aura-trilogia-deusas-ii": { img: "img/produtos/aura-trilogia-ii-fragrancias.webp", seta: "Ver cada fragrância", alt: "Afrodite Garden: floral fresco. Athena Glow: floral gourmand. Diana Glam: floral aquático." },
    "lab8-al-zahabi": { img: "img/produtos/lab8-al-zahabi-inspiracao.webp", alt: "Inspirado em Jubilation 40, da Amouage" },
    "lab8-blue-savana": { img: "img/produtos/lab8-blue-savana-inspiracao.webp", alt: "Inspirado em Bleu de Chanel e Sauvage, da Dior" },
    "lab8-diamant": { img: "img/produtos/lab8-diamant-inspiracao.webp", alt: "Inspirado em Chloé Eau de Parfum" },
    "lab8-dolce-blue": { img: "img/produtos/lab8-dolce-blue-inspiracao.webp", alt: "Inspirado em Light Blue, da Dolce & Gabbana" },
    "lab8-effervescent-summer": { img: "img/produtos/lab8-effervescent-summer-inspiracao.webp", alt: "Inspirado em God of Fire, de Stéphane Humbert Lucas, e Vibrato, da Sospiro" },
    "lab8-enigma-perfeito": { img: "img/produtos/lab8-enigma-perfeito-inspiracao.webp", alt: "Inspirado em Paradoxe, da Prada" },
    "lab8-la-vita": { img: "img/produtos/lab8-la-vita-inspiracao.webp", alt: "Inspirado em La Vie Est Belle, da Lancôme" },
    "lab8-solene": { img: "img/produtos/lab8-solene-inspiracao.webp", alt: "Inspirado em Libre Intense, da Yves Saint Laurent" },
    "lab8-vanilla": { img: "img/produtos/lab8-vanilla-inspiracao.webp", alt: "Inspirado em Vanilla 28, da Kayali" },
    "lab8-windstorm": { img: "img/produtos/lab8-windstorm-inspiracao.webp", alt: "Inspirado em Absolu Aventus, da Creed" }
  }
};

/* Cada produto:
   id          identificador único, sem espaços (vira o link direto: .../#id)
   nome, marca
   tipo        "Body Splash", "Body Cream", "Perfume"...
   genero      "Feminino" | "Masculino" | "Compartilhável"
   familia     caminho olfativo
   concentracao "Desodorante Colônia", "Eau de Parfum"...
   frase       opcional — frase curta de destaque
   descricao   texto curto
   notas       opcional — { topo: [...], coracao: [...], fundo: [...] }
   ativos      opcional — lista de ativos (para hidratantes)
   tamanhos    [{ ml: 200, preco: 59.9 }] — sem "preco" aparece "Consulte"
   imagem      opcional — caminho da foto, ex.: "img/heaven-pink.webp"
   cor         cor do frasco ilustrado (usada quando não há foto)
   destaque    opcional — true mostra o selo "Destaque"
   lancamento  opcional — true mostra o selo "Lançamento" (junto com os outros)
   emBreve     opcional — true mostra o selo "Em breve" (ainda não disponível)
   vendido     opcional — true mostra o selo "Esgotado" (já foi vendido)
   disponivel  opcional — false mostra "Esgotado"

   Notas e fotos: site oficial da Wepink (wepink.com.br), consultado em 17/12/2026.
*/
const PRODUTOS = [
  {
    id: "heaven-pink",
    nome: "Heaven Pink",
    marca: "Wepink",
    tipo: "Body Splash",
    genero: "Feminino",
    familia: "Floral Amadeirado",
    concentracao: "Desodorante Colônia",
    frase: "Uma nova atmosfera, a mesma essência.",
    descricao: "Combina a luminosidade das frutas, a delicadeza de um bouquet floral e a cremosidade das madeiras e da baunilha.",
    notas: {
      topo: ["Pêssego", "Pera", "Amora", "Mandarina", "Toranja"],
      coracao: ["Lírio-do-vale", "Jasmim", "Rosa", "Flor de laranjeira", "Frésia", "Ylang-ylang", "Magnólia", "Tuberosa", "Peônia", "Violeta"],
      fundo: ["Musk", "Cedro", "Sândalo", "Baunilha"]
    },
    tamanhos: [{ ml: 200, preco: 69 }],
    imagem: "img/heaven-pink.webp",
    cor: "#e8a9bb",
    destaque: true,
    vendido: true
  },
  {
    id: "heaven-blue",
    nome: "Heaven Blue",
    marca: "Wepink",
    tipo: "Body Splash",
    genero: "Compartilhável",
    familia: "Cítrico Aromático",
    concentracao: "Desodorante Colônia",
    frase: "Um convite divino.",
    descricao: "Refrescante e sofisticado, traz paz e serenidade como uma sessão luxuosa no spa.",
    notas: {
      topo: ["Bergamota", "Menta", "Pimenta rosa", "Cedrato", "Gengibre"],
      coracao: ["Néroli", "Cedro", "Canela", "Incenso", "Lírio-do-vale"],
      fundo: ["Chá preto", "Âmbar", "Sândalo", "Musk"]
    },
    tamanhos: [{ ml: 200, preco: 79 }],
    imagem: "img/heaven-blue.webp",
    cor: "#a9d8dc",
    vendido: true
  },
  {
    id: "heaven-v",
    nome: "Heaven V",
    marca: "Wepink",
    tipo: "Body Splash",
    genero: "Compartilhável",
    familia: "Cítrico Aromático",
    concentracao: "Desodorante Colônia",
    frase: "A arte de transcender os sentidos.",
    descricao: "Cítrico e aromático, abre com toranja e gengibre e repousa em âmbar, sândalo e musks.",
    notas: {
      topo: ["Toranja", "Bergamota", "Gengibre", "Mandarina"],
      coracao: ["Sementes de ambreta", "Vetiver", "Lírio-do-vale", "Íris", "Flor de laranjeira", "Cassis"],
      fundo: ["Âmbar", "Sândalo", "Mix de musks", "Patchouli", "Ambroxan", "Cedro", "Vetiver"]
    },
    tamanhos: [{ ml: 200, preco: 59 }],
    imagem: "img/heaven-v.webp",
    cor: "#0f5a55"
  },
  {
    id: "celebrate-life",
    nome: "Celebrate Life",
    marca: "Wepink",
    tipo: "Body Splash",
    genero: "Feminino",
    familia: "Frutado Oriental",
    concentracao: "Desodorante Colônia",
    frase: "Celebre o extraordinário bem-estar.",
    descricao: "Aroma doce e suave: começa fresco, com um toque vibrante de pimenta rosa, ganha um bouquet floral romântico e termina amadeirado e envolvente.",
    notas: {
      topo: ["Maçã", "Frésia", "Pimenta rosa"],
      coracao: ["Lírio-do-vale", "Rosa", "Jasmim"],
      fundo: ["Musk", "Madeiras de camurça", "Praline"]
    },
    tamanhos: [{ ml: 200, preco: 69 }],
    imagem: "img/celebrate-life.webp",
    cor: "#e9a3b0"
  },
  {
    id: "lauv-green",
    nome: "Lauv Green",
    marca: "Wepink",
    tipo: "Body Splash",
    genero: "Compartilhável",
    familia: "Cítrico Aromático Âmbar",
    concentracao: "Desodorante Colônia",
    frase: "O equilíbrio perfeito entre o frescor do cítrico e a profundidade amadeirada.",
    descricao: "Cítrico e herbal na saída, com fundo de musgo de carvalho e cedro.",
    notas: {
      topo: ["Mandarina", "Gengibre", "Lavandin", "Sálvia"],
      coracao: ["Lírio-do-vale", "Flor de laranjeira", "Cedro"],
      fundo: ["Musgo de carvalho", "Cedro"]
    },
    tamanhos: [{ ml: 200, preco: 59 }],
    imagem: "img/lauv-green.webp",
    cor: "#17635c"
  },
  {
    id: "perfect-pear",
    nome: "Perfect Pear",
    marca: "Wepink",
    tipo: "Body Splash",
    genero: "Feminino",
    familia: "Floral Frutado",
    concentracao: "Desodorante Colônia",
    frase: "Refresque-se em doçura e leveza!",
    descricao: "Frutado e leve, com pera e maçã verde na saída, coração floral e fundo macio de musk e sândalo.",
    notas: {
      topo: ["Pera", "Folhas de violeta", "Maçã verde"],
      coracao: ["Lírio-do-vale", "Violeta", "Rosa damascena"],
      fundo: ["Musk", "Patchouli", "Sândalo", "Âmbar"]
    },
    tamanhos: [{ ml: 200, preco: 69 }],
    imagem: "img/perfect-pear.webp",
    cor: "#f1dfa0"
  },
  {
    id: "body-cream-heaven-pink",
    nome: "Heaven Pink Body Cream",
    marca: "Wepink",
    tipo: "Body Cream",
    genero: "Feminino",
    familia: "Floral Amadeirado",
    concentracao: "Loção Corporal Desodorante Hidratante",
    frase: "Uma hidratação delicadamente majestosa.",
    descricao: "Loção corporal que hidrata e perfuma, com a fragrância Heaven Pink.",
    ativos: ["Vitamina E", "Ácido hialurônico", "Óleo de amêndoas", "Óleo de framboesa", "Óleo de algodão", "Extrato de rosa branca", "Extrato de lavanda", "Extrato de rosa mosqueta"],
    tamanhos: [{ ml: 200, preco: 69 }],
    imagem: "img/heaven-pink-cream.webp",
    cor: "#f0a8c4"
  },
  {
    id: "lion-noir",
    nome: "Lion Noir",
    marca: "Wepink",
    tipo: "Body Splash",
    genero: "Masculino",
    familia: "Amadeirado Cítrico",
    concentracao: "Desodorante Colônia",
    frase: "Um corajoso bem-estar para encantar os sentidos.",
    descricao: "Fragrância masculina intensa e refrescante: explosão cítrica com pimenta rosa, coração caloroso com jasmim e fundo doce e amadeirado.",
    notas: {
      topo: ["Toranja", "Limão", "Pimenta rosa"],
      coracao: ["Gengibre", "Noz-moscada", "Jasmim"],
      fundo: ["Cedro", "Vetiver", "Patchouli", "Sândalo", "Musk"]
    },
    tamanhos: [{ ml: 200 }],
    imagem: "img/lion-noir.webp",
    cor: "#1b1917",
    vendido: true
  },
  {
    id: "vf-golden",
    nome: "VF Golden",
    marca: "Wepink",
    tipo: "Body Splash",
    genero: "Feminino",
    familia: "Floral Oriental",
    concentracao: "Desodorante Colônia",
    frase: "Uma fragrância preciosa como ouro, que torna cada momento inesquecível.",
    descricao: "Marcante: notas vibrantes de pimenta rosa e mandarina, a elegância do jasmim sambac e um final doce de praline com âmbar.",
    notas: {
      topo: ["Pimenta rosa", "Bergamota", "Mandarina"],
      coracao: ["Jasmim sambac", "Lavanda", "Peônia"],
      fundo: ["Âmbar", "Musk", "Praline"]
    },
    tamanhos: [{ ml: 200, preco: 49 }],
    imagem: "img/vf-golden.webp",
    cor: "#d9a22e"
  },

  /* ---- Em breve: mais vendidos (pesquisa de 17/12/2026) ---- */
  {
    id: "obsessed-lovely",
    nome: "Obsessed Lovely",
    marca: "Wepink",
    tipo: "Body Splash",
    genero: "Feminino",
    familia: "Frutado Floral",
    concentracao: "Desodorante Colônia",
    frase: "Uma declaração de amor em cada borrifada.",
    descricao: "Apaixonantemente frutado, com o melhor da rosa e um fundo doce de baunilha e âmbar suave.",
    notas: {
      topo: ["Bergamota", "Pera", "Frutas vermelhas", "Figo leitoso"],
      coracao: ["Rosa", "Incenso", "Acorde cremoso", "Magnólia"],
      fundo: ["Âmbar suave", "Baunilha", "Musk", "Açúcar"]
    },
    tamanhos: [{ ml: 200 }],
    imagem: "img/obsessed-lovely.webp",
    cor: "#e7a4b5",
    emBreve: true
  },
  {
    id: "fatal-black-for-her",
    nome: "Fatal Black For Her",
    marca: "Wepink",
    tipo: "Body Splash",
    genero: "Feminino",
    familia: "Frutado Floral Oriental",
    concentracao: "Desodorante Colônia",
    frase: "Para mulheres memoráveis.",
    descricao: "Um aroma moldado na beleza das flores, com uma aura doce de sedução.",
    notas: {
      topo: ["Bergamota", "Mandarina", "Ylang-ylang"],
      coracao: ["Rosa", "Jasmim", "Flor de laranjeira"],
      fundo: ["Baunilha", "Musk", "Âmbar"]
    },
    tamanhos: [{ ml: 200 }],
    imagem: "img/fatal-black-for-her.webp",
    cor: "#2a2326",
    emBreve: true
  },
  {
    id: "vf",
    nome: "VF Tradicional",
    marca: "Wepink",
    tipo: "Body Splash",
    genero: "Feminino",
    familia: "Floral Âmbar",
    concentracao: "Desodorante Colônia",
    frase: "Prolonga a sensação de bem-estar do banho e deixa a pele perfumada.",
    descricao: "O VF original, da Virginia Fonseca: frutado e floral, com jasmim e tuberosa no coração e um fundo adocicado e elegante de âmbar e patchouli.",
    notas: {
      topo: ["Pera", "Flor de laranjeira"],
      coracao: ["Jasmim", "Tuberosa"],
      fundo: ["Âmbar", "Patchouli"]
    },
    tamanhos: [{ ml: 200, preco: 39 }],
    imagem: "img/vf.webp",
    cor: "#e0457b"
  },
  {
    id: "lion-blanc",
    nome: "Lion Blanc",
    marca: "Wepink",
    tipo: "Body Splash",
    genero: "Masculino",
    familia: "Âmbar Amadeirado",
    concentracao: "Desodorante Colônia",
    frase: "Um poderoso aroma para despertar sua energia marcante.",
    descricao: "Amadeirado e elegante: abre com especiarias e cítricos, passa por lavanda e jasmim e termina doce e ambarado, com baunilha e fava tonka.",
    notas: {
      topo: ["Noz-moscada", "Cardamomo", "Notas cítricas"],
      coracao: ["Lavanda", "Jasmim"],
      fundo: ["Baunilha", "Âmbar", "Fava tonka"]
    },
    tamanhos: [{ ml: 200 }],
    imagem: "img/lion-blanc.webp",
    cor: "#d9d7d2",
    emBreve: true
  },
  {
    id: "liberte-affair",
    nome: "Liberté Affair",
    marca: "Wepink",
    tipo: "Body Splash",
    genero: "Feminino",
    familia: "Floral Frutado Amadeirado",
    concentracao: "Desodorante Colônia",
    frase: "O prazer de ser livre.",
    descricao: "Sensual e marcante: abre com manjericão, mandarina e frutas vermelhas, tem um coração misterioso de incenso com íris e jasmim e termina quente e cremoso, com baunilha, patchouli e musgo.",
    notas: {
      topo: ["Manjericão", "Mandarina", "Frutas vermelhas"],
      coracao: ["Incenso", "Íris", "Jasmim"],
      fundo: ["Patchouli", "Baunilha", "Musgo"]
    },
    tamanhos: [{ ml: 200 }],
    imagem: "img/liberte-affair.webp",
    cor: "#8c1d3f",
    emBreve: true
  },
  {
    id: "obsessed",
    nome: "Obsessed",
    marca: "Wepink",
    tipo: "Body Splash",
    genero: "Feminino",
    familia: "Chypre Floral Amadeirado",
    concentracao: "Desodorante Colônia",
    frase: "Revele a ousadia de uma pele bem perfumada.",
    descricao: "Sensual e marcante: um toque de cereja com notas cítricas, a nobreza da gardênia e a doçura de mel e caramelo.",
    notas: {
      topo: ["Laranja sanguínea", "Mandarina", "Cereja"],
      coracao: ["Gardênia", "Mel", "Flor de laranjeira", "Pêssego", "Ylang-ylang"],
      fundo: ["Patchouli", "Baunilha", "Caramelo", "Musk", "Cedro"]
    },
    tamanhos: [{ ml: 200, preco: 59 }],
    imagem: "img/obsessed.webp",
    cor: "#7a1420"
  },
  {
    id: "vf-golden-perfume",
    nome: "VF Golden Perfume",
    marca: "Wepink",
    tipo: "Perfume",
    genero: "Feminino",
    familia: "Floral Oriental",
    concentracao: "Desodorante Colônia",
    frase: "Uma fragrância tão preciosa quanto o ouro.",
    descricao: "A versão perfume do VF Golden: vibrante e oriental, com coração floral e fundo doce e amadeirado.",
    notas: {
      topo: ["Pimenta rosa", "Bergamota", "Mandarina"],
      coracao: ["Jasmim sambac", "Lavanda", "Peônia"],
      fundo: ["Âmbar", "Musk", "Praline"]
    },
    tamanhos: [{ ml: 75 }],
    imagem: "img/vf-golden-perfume.webp",
    cor: "#d9a22e",
    emBreve: true
  },
  {
    id: "body-cream-vf-golden",
    nome: "VF Golden Body Cream",
    marca: "Wepink",
    tipo: "Body Cream",
    genero: "Feminino",
    familia: "Floral Oriental",
    concentracao: "Loção Corporal Desodorante Hidratante",
    frase: "Celebre uma hidratação extraordinária!",
    descricao: "Loção corporal que hidrata e nutre, com a fragrância VF Golden.",
    ativos: ["Nano vitamina E", "Ácido hialurônico", "Óleo de amêndoas", "Óleo de linhaça dourada", "Óleo de macadâmia", "Extrato de jasmim", "Extrato de romã", "Extrato de lavanda"],
    tamanhos: [{ ml: 200 }],
    imagem: "img/vf-golden-cream.webp",
    cor: "#e0b04a",
    emBreve: true
  },
  // Outras marcas nacionais
  {
    id: "lab8-effervescent-summer",
    nome: "Effervescent Summer",
    marca: "Lab 8 Niche",
    tipo: "Perfume",
    genero: "Compartilhável",
    familia: "Cítrico Frutado",
    concentracao: "Deo Parfum",
    frase: "Energia que irradia, presença que marca.",
    descricao: "Frutado tropical e cítrico luminoso: abre vibrante com manga e limão siciliano e fecha amadeirado, com oud e âmbar branco.",
    notas: {
      topo: ["Limão siciliano", "Manga", "Gengibre", "Frutas vermelhas"],
      coracao: ["Flores brancas", "Cedro", "Cumarina"],
      fundo: ["Agarwood (oud)", "Almíscar", "Âmbar branco", "Nagarmota"]
    },
    tamanhos: [{ ml: 100, preco: 179.9 }],
    imagem: "img/lab8-effervescent-summer.webp",
    cor: "#7fb6c9"
  },
  // Lab 8 (cópia da planilha em 23/12/2026; a planilha continua mandando)
  {
    id: "lab8-enigma-perfeito",
    nome: "Enigma Perfeito",
    marca: "Lab 8",
    tipo: "Perfume",
    genero: "Feminino",
    familia: "Oriental Floral",
    concentracao: "Deo Parfum",
    descricao: "Para a mulher delicada e intensa ao mesmo tempo: frutada na saída, floral branca no coração e fundo oriental baunilhado e ambarado. Frutal de dia, mais sensual à noite.",
    notas: {
      topo: ["Pera", "Tangerina", "Bergamota"],
      coracao: ["Flor de laranjeira", "Néroli", "Jasmim"],
      fundo: ["Baunilha", "Âmbar", "Almíscar branco", "Benjoim"]
    },
    fixacao: "Intensa",
    projecao: "Intensa",
    ocasiao: "Encontros; Eventos; Festas",
    periodo: "Mais noite",
    estacoes: "Primavera; Outono; Inverno",
    pontos: ["Frutado de pera", "Floral branco", "Baunilha ambarada intensa"],
    acordes: ["Floral branco", "cítrico", "âmbar", "doce", "baunilha"],
    tamanhos: [{ ml: 100, preco: 129.9 }],
    imagem: "img/produtos/lab8-enigma-perfeito.webp"
  },
  {
    id: "lab8-la-vita",
    nome: "La Vita",
    marca: "Lab 8",
    tipo: "Perfume",
    genero: "Feminino",
    familia: "Floral Frutado",
    concentracao: "Deo Parfum",
    descricao: "La Vita é \"a vida\" em italiano, para quem tem alegria de viver. Frutada na abertura, floral no coração e fundo gourmand como um abraço quente. Brilha mais no clima ameno e frio.",
    notas: {
      topo: ["Groselha preta", "Pera"],
      coracao: ["Íris", "Jasmim", "Flor de laranjeira"],
      fundo: ["Pralinê", "Baunilha", "Patchouli", "Fava tonka"]
    },
    fixacao: "Média",
    projecao: "Alta",
    ocasiao: "Encontros; Eventos; Festas",
    periodo: "Mais noite",
    estacoes: "Outono; Inverno",
    pontos: ["Frutado de groselha", "Floral de íris", "Gourmand de pralinê"],
    acordes: ["Frutado", "floral", "gourmand"],
    tamanhos: [{ ml: 100, preco: 134.9 }],
    imagem: "img/produtos/lab8-la-vita.webp"
  },
  {
    id: "lab8-blue-savana",
    nome: "Blue Savana",
    marca: "Lab 8",
    tipo: "Perfume",
    genero: "Masculino",
    familia: "Amadeirado Aromático",
    concentracao: "Deo Parfum",
    descricao: "Mistura a sofisticação das madeiras azuis com o frescor intenso das especiarias. Fresco para o trabalho e reuniões, amadeirado para a noite. Ótimo no calor.",
    notas: {
      topo: ["Mandarina", "Limão", "Pimenta preta"],
      coracao: ["Patchouli", "Cedro", "Gengibre"],
      fundo: ["Vetiver", "Ambroxan", "Cashmeran"]
    },
    fixacao: "Intensa",
    projecao: "Intensa",
    ocasiao: "Trabalho; Dia a dia; Encontros",
    periodo: "Dia e noite",
    estacoes: "Primavera; Verão; Outono",
    pontos: ["Fresco especiado", "Amadeirado azul", "Ambroxan magnético"],
    acordes: ["Amadeirado", "aromático", "especiado"],
    tamanhos: [{ ml: 100, preco: 154.9 }],
    imagem: "img/produtos/lab8-blue-savana.webp"
  },
  {
    id: "lab8-windstorm",
    nome: "Windstorm",
    marca: "Lab 8 Niche",
    tipo: "Perfume",
    genero: "Masculino",
    familia: "Cítrico Especiado Ambarado",
    concentracao: "Deo Parfum",
    frase: "Uma fragrância que não se anuncia: ela irrompe.",
    descricao: "Energia de tempestade, para quem vive em movimento. Energizante de dia e mais profundo à noite; no frio, as especiarias e a madeira crescem.",
    notas: {
      topo: ["Toranja", "Bergamota", "Pimenta rosa", "Groselha preta", "Abacaxi", "Noz-moscada", "Cravo"],
      coracao: ["Gengibre", "Cidra", "Canela", "Cardamomo", "Rosa"],
      fundo: ["Patchouli", "Vetiver", "Musgo de carvalho", "Ambroxan", "Almíscar", "Sândalo", "Fava tonka"]
    },
    fixacao: "Alta",
    projecao: "Intensa",
    ocasiao: "Trabalho; Festas; Encontros",
    periodo: "Dia e noite",
    estacoes: "Todas",
    pontos: ["Cítrico frutado", "Especiarias quentes", "Amadeirado ambarado intenso"],
    acordes: ["Frutado", "cítrico", "aromático", "especiado quente", "doce"],
    tamanhos: [{ ml: 100, preco: 169.9 }],
    imagem: "img/produtos/lab8-windstorm.webp"
  },
  {
    id: "lab8-diamant",
    nome: "Diamant",
    marca: "Lab 8",
    tipo: "Perfume",
    genero: "Feminino",
    familia: "Floral",
    concentracao: "Deo Parfum",
    frase: "Diamantes não precisam se apresentar. Eles simplesmente brilham.",
    descricao: "Marcante sem ser intenso, refrescante sem sumir rápido. Floral e frutal para o trabalho e o dia, elegante à noite.",
    notas: {
      topo: ["Peônia", "Lichia", "Frésia"],
      coracao: ["Rosa", "Lírio-do-vale", "Magnólia"],
      fundo: ["Cedro da Virgínia", "Âmbar"]
    },
    fixacao: "Média",
    projecao: "Média",
    ocasiao: "Trabalho; Dia a dia; Eventos",
    periodo: "Mais dia",
    estacoes: "Primavera; Verão",
    pontos: ["Floral luminoso de peônia", "Frutado de lichia", "Elegante e discreto"],
    acordes: ["Floral", "frutado"],
    tamanhos: [{ ml: 100, preco: 129.9 }],
    imagem: "img/produtos/lab8-diamant.webp"
  },
  {
    id: "lab8-vanilla",
    nome: "Vanilla",
    marca: "Lab 8 Árabe",
    tipo: "Perfume",
    genero: "Feminino",
    familia: "Oriental Baunilha",
    concentracao: "Deo Parfum",
    frase: "O lado quente e gourmand da perfumaria árabe.",
    descricao: "Baunilha cremosa, profunda e elegante, doce na medida e viciante, que deixa rastro.",
    notas: {
      topo: ["Orquídea baunilha", "Jasmim"],
      coracao: ["Açúcar mascavo", "Fava tonka"],
      fundo: ["Âmbar", "Madeira de âmbar", "Almíscar", "Patchouli"]
    },
    fixacao: "Intensa",
    projecao: "Alta",
    ocasiao: "Encontros; Festas",
    periodo: "Noite",
    estacoes: "Primavera; Outono; Inverno",
    pontos: ["Baunilha cremosa", "Doce gourmand", "Âmbar viciante com rastro"],
    acordes: ["Baunilha", "âmbar", "doce"],
    tamanhos: [{ ml: 100, preco: 154.9 }],
    imagem: "img/produtos/lab8-vanilla.webp"
  },
  {
    id: "lab8-al-zahabi",
    nome: "Al Zahabi",
    marca: "Lab 8 Árabe",
    tipo: "Perfume",
    genero: "Masculino",
    familia: "Chipre Amadeirado",
    concentracao: "Deo Parfum",
    frase: "O ouro da perfumaria árabe.",
    descricao: "O ouro da perfumaria árabe: árabe de nicho denso e refinado, com frutas escuras, especiarias quentes e madeiras nobres. Poder e presença.",
    notas: {
      topo: ["Amora", "Ládano", "Groselha preta", "Laranja", "Alecrim", "Davana"],
      coracao: ["Olíbano", "Louro", "Canela", "Cravo", "Giesta", "Salsão", "Rosa"],
      fundo: ["Oud", "Opoponax", "Patchouli", "Mirra", "Guaiac", "Musgo", "Almíscar", "Cedro", "Âmbar cinzento", "Cistus"]
    },
    fixacao: "Intensa",
    projecao: "Alta",
    ocasiao: "Eventos; Encontros; Festas",
    periodo: "Noite",
    estacoes: "Outono; Inverno",
    pontos: ["Oud e especiarias", "Frutas escuras", "Árabe denso e poderoso"],
    acordes: ["Âmbar", "amadeirado", "frutado", "especiado quente", "balsâmico"],
    tamanhos: [{ ml: 100, preco: 154.9 }],
    imagem: "img/produtos/lab8-al-zahabi.webp"
  },
  {
    id: "lab8-solene",
    nome: "Solène",
    marca: "Lab 8",
    tipo: "Perfume",
    genero: "Feminino",
    familia: "Oriental Fougère",
    concentracao: "Deo Parfum",
    frase: "Uma fragrância luminosa, intensa e sofisticada.",
    descricao: "Luminosa, intensa e sofisticada, com aura quente e sensual. A saída aromática e cítrica é ótima de dia; o fundo de baunilha, âmbar e tonka brilha em noites especiais.",
    notas: {
      topo: ["Lavanda", "Mandarina", "Bergamota"],
      coracao: ["Flor de laranjeira", "Jasmim sambac", "Orquídea"],
      fundo: ["Baunilha", "Fava tonka", "Âmbar", "Vetiver"]
    },
    fixacao: "Alta",
    projecao: "Média",
    ocasiao: "Eventos; Encontros; Trabalho",
    periodo: "Dia e noite",
    estacoes: "Primavera; Outono; Inverno",
    pontos: ["Aromático de lavanda", "Floral branco", "Fundo de baunilha e tonka"],
    acordes: ["Aromático", "floral", "baunilha", "âmbar"],
    tamanhos: [{ ml: 100, preco: 154.9 }],
    imagem: "img/produtos/lab8-solene.webp"
  },
  {
    id: "lab8-dolce-blue",
    nome: "Dolce Blue",
    marca: "Lab 8",
    tipo: "Perfume",
    genero: "Feminino",
    familia: "Cítrico Frutado",
    concentracao: "Deo Parfum",
    descricao: "Frescor que não passa, elegância que não cansa. Leve e com estilo, também funciona como compartilhável.",
    notas: {
      topo: ["Limão siciliano", "Maçã", "Cedro", "Campânula"],
      coracao: ["Bambu", "Jasmim", "Rosa branca"],
      fundo: ["Cedro", "Almíscar", "Âmbar"]
    },
    fixacao: "Média",
    projecao: "Média",
    ocasiao: "Dia a dia; Trabalho; Praia; Academia",
    periodo: "Mais dia",
    estacoes: "Primavera; Verão",
    pontos: ["Cítrico fresco", "Frutado de maçã", "Floral leve e limpo"],
    acordes: ["Cítrico", "frutado", "floral"],
    tamanhos: [{ ml: 100, preco: 134.9 }],
    imagem: "img/produtos/lab8-dolce-blue.webp"
  },
  {
    id: "aura-beauty-edt",
    nome: "Aura Eau de Toilette",
    marca: "Aura Beauty",
    tipo: "Perfume",
    genero: "Feminino",
    familia: "Floral",
    concentracao: "Eau de Toilette",
    frase: "O despertar de uma deusa acontece quando o invisível perfuma.",
    descricao: "O primeiro Eau de Toilette da Aura Beauty, marca da Jade Picon: abertura fresca, corpo de flores brancas e fundo amadeirado e adocicado.",
    notas: {
      topo: ["Neroli", "Bergamota", "Frutas vermelhas"],
      coracao: ["Jasmim", "Tuberosa", "Flor de laranjeira"],
      fundo: ["Musk", "Âmbar", "Gourmand"]
    },
    tamanhos: [{ ml: 100 }],
    imagem: "img/aura-edt.webp",
    cor: "#b9722c",
    emBreve: true
  }
];
