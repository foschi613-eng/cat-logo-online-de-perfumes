/* =====================================================================
   DADOS DO CATÁLOGO — é só este arquivo que precisa ser editado.
   ===================================================================== */

const LOJA = {
  nome: "Essência",                       // nome da loja
  assinatura: "Perfumaria",               // linha pequena abaixo do nome
  colecao: "2026",                        // aparece no topo: "Catálogo 2026"
  apresentacao:
    "Uma seleção de perfumes escolhidos a dedo. Toque em uma fragrância para ver as notas, os tamanhos e os valores.",
  whatsapp: "",                           // só números, com DDI e DDD. Ex.: "5517999999999"
  instagram: "",                          // sem @. Ex.: "minhaloja"
  cidade: ""                              // Ex.: "Araçatuba · SP"
};

/* Cada perfume:
   id          identificador único, sem espaços (vira o link direto: .../#id)
   nome, marca
   genero      "Feminino" | "Masculino" | "Unissex"
   familia     família olfativa (Floral, Amadeirado, Oriental, Cítrico, Fougère...)
   concentracao "Eau de Parfum", "Eau de Toilette", "Parfum"...
   descricao   texto curto
   notas       { topo: [...], coracao: [...], fundo: [...] }
   tamanhos    [{ ml: 50, preco: 289.9 }, ...]
   cor         cor do frasco ilustrado (usada quando não há foto)
   imagem      opcional — caminho da foto, ex.: "img/noite-ambar.jpg"
   destaque    opcional — true mostra o selo "Destaque"
   disponivel  opcional — false mostra "Esgotado"
*/
const PRODUTOS = [
  {
    id: "noite-de-ambar",
    nome: "Noite de Âmbar",
    marca: "Exemplo",
    genero: "Feminino",
    familia: "Oriental",
    concentracao: "Eau de Parfum",
    descricao: "Quente e envolvente, para noites longas. Abre luminoso e repousa em um âmbar cremoso.",
    notas: {
      topo: ["Bergamota", "Pimenta rosa", "Pera"],
      coracao: ["Jasmim", "Flor de laranjeira", "Íris"],
      fundo: ["Âmbar", "Baunilha", "Patchouli"]
    },
    tamanhos: [{ ml: 50, preco: 289.9 }, { ml: 100, preco: 429.9 }],
    cor: "#c98a4b",
    destaque: true
  },
  {
    id: "jardim-branco",
    nome: "Jardim Branco",
    marca: "Exemplo",
    genero: "Feminino",
    familia: "Floral",
    concentracao: "Eau de Parfum",
    descricao: "Um buquê de flores brancas, limpo e elegante, com fundo de almíscar macio.",
    notas: {
      topo: ["Néroli", "Mandarina", "Folhas verdes"],
      coracao: ["Tuberosa", "Gardênia", "Jasmim sambac"],
      fundo: ["Almíscar", "Sândalo", "Cedro"]
    },
    tamanhos: [{ ml: 30, preco: 189.9 }, { ml: 75, preco: 339.9 }],
    cor: "#d9cdb8"
  },
  {
    id: "couro-e-fumo",
    nome: "Couro & Fumo",
    marca: "Exemplo",
    genero: "Masculino",
    familia: "Amadeirado",
    concentracao: "Parfum",
    descricao: "Denso e marcante. Couro macio, tabaco adocicado e madeiras escuras.",
    notas: {
      topo: ["Cardamomo", "Açafrão", "Toranja"],
      coracao: ["Couro", "Folha de tabaco", "Lavanda"],
      fundo: ["Oud", "Vetiver", "Fava tonka"]
    },
    tamanhos: [{ ml: 100, preco: 519.9 }],
    cor: "#6b3f2a",
    destaque: true
  },
  {
    id: "costa-azul",
    nome: "Costa Azul",
    marca: "Exemplo",
    genero: "Masculino",
    familia: "Cítrico",
    concentracao: "Eau de Toilette",
    descricao: "Fresco e salgado, como brisa de fim de tarde. Ideal para o dia a dia.",
    notas: {
      topo: ["Limão siciliano", "Bergamota", "Notas marinhas"],
      coracao: ["Alecrim", "Gerânio", "Sálvia"],
      fundo: ["Ambroxan", "Cedro", "Almíscar branco"]
    },
    tamanhos: [{ ml: 60, preco: 219.9 }, { ml: 100, preco: 299.9 }],
    cor: "#5f8fa8"
  },
  {
    id: "figo-e-cedro",
    nome: "Figo & Cedro",
    marca: "Exemplo",
    genero: "Unissex",
    familia: "Amadeirado",
    concentracao: "Eau de Parfum",
    descricao: "Verde, leitoso e seco ao mesmo tempo. Um amadeirado sereno e contemporâneo.",
    notas: {
      topo: ["Folha de figueira", "Cassis", "Bergamota"],
      coracao: ["Figo", "Leite de coco", "Violeta"],
      fundo: ["Cedro", "Almíscar", "Vetiver"]
    },
    tamanhos: [{ ml: 50, preco: 349.9 }, { ml: 100, preco: 499.9 }],
    cor: "#8a9a6b"
  },
  {
    id: "rosa-de-inverno",
    nome: "Rosa de Inverno",
    marca: "Exemplo",
    genero: "Feminino",
    familia: "Floral",
    concentracao: "Eau de Parfum",
    descricao: "Rosa aveludada com um toque especiado e fundo de madeiras claras.",
    notas: {
      topo: ["Lichia", "Pimenta rosa", "Framboesa"],
      coracao: ["Rosa damascena", "Peônia", "Magnólia"],
      fundo: ["Incenso", "Madeira de cashmere", "Âmbar"]
    },
    tamanhos: [{ ml: 50, preco: 309.9 }],
    cor: "#b0596a",
    disponivel: false
  },
  {
    id: "lavanda-real",
    nome: "Lavanda Real",
    marca: "Exemplo",
    genero: "Masculino",
    familia: "Fougère",
    concentracao: "Eau de Toilette",
    descricao: "Clássico de barbearia revisitado: lavanda limpa, ervas e um fundo quente de fava tonka.",
    notas: {
      topo: ["Lavanda", "Hortelã", "Bergamota"],
      coracao: ["Gerânio", "Sálvia esclareia", "Canela"],
      fundo: ["Fava tonka", "Musgo de carvalho", "Âmbar"]
    },
    tamanhos: [{ ml: 100, preco: 259.9 }],
    cor: "#8478a8"
  },
  {
    id: "baunilha-negra",
    nome: "Baunilha Negra",
    marca: "Exemplo",
    genero: "Unissex",
    familia: "Oriental",
    concentracao: "Parfum",
    descricao: "Baunilha escura e pouco doce, com rum, especiarias e resinas.",
    notas: {
      topo: ["Rum", "Canela", "Laranja amarga"],
      coracao: ["Baunilha bourbon", "Orquídea", "Cacau"],
      fundo: ["Benjoim", "Sândalo", "Âmbar"]
    },
    tamanhos: [{ ml: 30, preco: 269.9 }, { ml: 50, preco: 389.9 }],
    cor: "#3d2a22"
  }
];
