/* ==========================================================================
   RK GOURMET · DADOS DO CARDÁPIO
   --------------------------------------------------------------------------
   Este é o ÚNICO arquivo que você precisa editar no dia a dia:
   preços, itens, fotos, horário e link de avaliação.

   Fotos: coloque o arquivo em /img e use  foto: "img/nome-da-foto.jpg"
   (de preferência quadrada, 800 px ou mais). Sem foto? Deixe sem o campo
   "foto" e o cardápio desenha uma arte com o ícone de "icone":
   cafe, gelado, croissant, bolo, prato, caixa, morango, doce, cha, suco.
   ========================================================================== */

window.RK_CONFIG = {
  nome: "RK Gourmet",
  frase: "Croissants artesanais, cafés especiais e confeitaria feita aqui, todos os dias.",
  endereco: "Av. Brasil, 1686 · Fazenda Rio Grande - PR",
  mapsUrl: "https://www.google.com/maps/search/?api=1&query=RK+Gourmet+Av.+Brasil+1686+Fazenda+Rio+Grande",
  instagram: "rkgourmet_",

  // Funcionamento (0 = domingo ... 6 = sábado), horário de Brasília
  horario: { dias: [1, 2, 3, 4, 5, 6], abre: 9, fecha: 18, texto: "Segunda a sábado · 9h às 18h" },

  // ------------------------------------------------------------------------
  // >>> COLE AQUI O LINK REAL DE AVALIAÇÃO DO GOOGLE DA RK GOURMET <<<
  // Como pegar: Perfil da Empresa no Google > "Pedir avaliações" > copiar link.
  // Formato típico: "https://g.page/r/XXXXXXXXXXXX/review"
  // Enquanto estiver vazio, o botão abre a busca da RK Gourmet no Google.
  // ------------------------------------------------------------------------
  GOOGLE_REVIEW_URL: "",
};

window.RK_CATEGORIAS = [
  { id: "destaques", nome: "Destaques", icone: "estrela" },
  { id: "salgados", nome: "Croissants & Salgados", curto: "Salgados", icone: "croissant" },
  { id: "cafes", nome: "Cafés Especiais", curto: "Cafés", icone: "cafe" },
  { id: "doces", nome: "Confeitaria & Doces", curto: "Doces", icone: "bolo" },
  { id: "almoco", nome: "Almoço", icone: "prato", nota: "De segunda a sexta, das 11h30 às 14h30." },
  { id: "eventos", nome: "Eventos & Encomendas", curto: "Eventos", icone: "caixa", nota: "Gostou de algo? Fale com a nossa equipe aqui no salão." },
];

/* Campos de cada item:
   id, cat, nome, desc (1 linha), preco, foto?, icone, destaque?, selo?,
   detalhes (texto da tela do item), opcoes [{ grupo, itens:[{nome, preco}] }] (escolha única),
   adicionais [{nome, preco}] (vários), unidade ("por pessoa", "kg"...), minimo,
   consulta: true -> mostra "Consulte a equipe" e não entra na seleção. */
window.RK_ITENS = [
  // ---------------- CROISSANTS & SALGADOS ----------------
  {
    id: "croissant-salame", cat: "salgados", destaque: true, selo: "Mais pedido",
    nome: "Croissant de Salame",
    desc: "Massa folhada na manteiga, salame, cream cheese e folhas frescas.",
    preco: 26.9, foto: "img/croissant-salame.jpg", icone: "croissant",
    detalhes: "Croissant artesanal de fermentação longa, recheado com salame italiano, cream cheese, alface americana e tomate. Servido aquecido.",
    adicionais: [{ nome: "Queijo extra", preco: 4 }, { nome: "Ovo mexido", preco: 5 }],
  },
  {
    id: "croissant-peru", cat: "salgados",
    nome: "Croissant Peito de Peru",
    desc: "Peito de peru, muçarela derretida e requeijão cremoso.",
    preco: 24.9, icone: "croissant",
    detalhes: "Leve e cremoso, gratinado na hora. Combina com um cappuccino.",
    adicionais: [{ nome: "Tomate seco", preco: 3 }, { nome: "Queijo extra", preco: 4 }],
  },
  {
    id: "croissant-manteiga", cat: "salgados",
    nome: "Croissant na Manteiga",
    desc: "O clássico: crocante por fora, amanteigado por dentro.",
    preco: 12.9, icone: "croissant",
    detalhes: "Puro e aquecido, com manteiga à parte. Peça com a geleia da casa.",
    adicionais: [{ nome: "Geleia de frutas vermelhas", preco: 3 }],
  },
  {
    id: "pao-queijo", cat: "salgados",
    nome: "Pão de Queijo Recheado",
    desc: "Dourado por fora, recheio cremoso por dentro.",
    preco: 9.9, icone: "doce",
    opcoes: [{ grupo: "Recheio", itens: [{ nome: "Requeijão", preco: 0 }, { nome: "Goiabada", preco: 0 }, { nome: "Costela desfiada", preco: 4 }] }],
  },
  {
    id: "quiche", cat: "salgados",
    nome: "Quiche de Alho-poró",
    desc: "Massa amanteigada, alho-poró e parmesão gratinado.",
    preco: 18.9, icone: "prato",
    detalhes: "Fatia generosa, servida morna com folhas verdes.",
  },

  // ---------------- CAFÉS ----------------
  {
    id: "espresso", cat: "cafes",
    nome: "Espresso",
    desc: "Grão especial com notas de chocolate e caramelo.",
    preco: 6.5, icone: "cafe",
    opcoes: [{ grupo: "Tamanho", itens: [{ nome: "Simples", preco: 0 }, { nome: "Duplo", preco: 4 }] }],
  },
  {
    id: "cappuccino", cat: "cafes", selo: "Favorito",
    nome: "Cappuccino da Casa",
    desc: "Espresso, leite vaporizado e espuma aveludada com canela.",
    preco: 13.9, icone: "cafe",
    opcoes: [{ grupo: "Leite", itens: [{ nome: "Integral", preco: 0 }, { nome: "Sem lactose", preco: 0 }, { nome: "Vegetal (aveia)", preco: 3 }] }],
    adicionais: [{ nome: "Chantilly", preco: 3 }, { nome: "Calda de caramelo", preco: 2.5 }],
  },
  {
    id: "latte-pistache", cat: "cafes", selo: "Novo",
    nome: "Latte de Pistache",
    desc: "Cremoso, levemente salgado, com farofa de pistache.",
    preco: 17.9, icone: "cafe",
    opcoes: [{ grupo: "Temperatura", itens: [{ nome: "Quente", preco: 0 }, { nome: "Gelado", preco: 1 }] }],
  },
  {
    id: "iced-caramel", cat: "cafes",
    nome: "Iced Caramel Macchiato",
    desc: "Em camadas: leite, baunilha, espresso e caramelo.",
    preco: 18.9, icone: "gelado",
    adicionais: [{ nome: "Dose extra de espresso", preco: 4 }],
  },
  {
    id: "mocha", cat: "cafes",
    nome: "Mocha Belga",
    desc: "Espresso com chocolate belga 54% e leite vaporizado.",
    preco: 16.9, icone: "cafe",
  },
  {
    id: "cha", cat: "cafes",
    nome: "Chás & Infusões",
    desc: "Bule individual de chá selecionado.",
    preco: 9.9, icone: "cha",
    opcoes: [{ grupo: "Sabor", itens: [{ nome: "Camomila com mel", preco: 0 }, { nome: "Frutas vermelhas", preco: 0 }, { nome: "Chá verde com hortelã", preco: 0 }] }],
  },
  {
    id: "suco", cat: "cafes",
    nome: "Suco Natural",
    desc: "Fruta da estação batida na hora, 400 ml.",
    preco: 11.9, icone: "suco",
    opcoes: [{ grupo: "Sabor", itens: [{ nome: "Laranja", preco: 0 }, { nome: "Abacaxi com hortelã", preco: 0 }, { nome: "Morango", preco: 2 }] }],
  },

  // ---------------- CONFEITARIA & DOCES ----------------
  {
    id: "waffle-sorvete", cat: "doces", destaque: true, selo: "Assinatura",
    nome: "Waffle com Sorvete",
    desc: "Waffle crocante, creme de avelã, sorvete e morangos.",
    preco: 32.9, foto: "img/waffle-sorvete.jpg", icone: "morango",
    detalhes: "Feito na hora e coberto com creme de avelã, duas bolas de sorvete, fio de chocolate e morangos frescos. Perfeito para dividir.",
    opcoes: [{ grupo: "Sorvete", itens: [{ nome: "Creme", preco: 0 }, { nome: "Chocolate", preco: 0 }, { nome: "Pistache", preco: 4 }] }],
    adicionais: [{ nome: "Bola extra de sorvete", preco: 7 }, { nome: "Kinder Bueno picado", preco: 6 }],
  },
  {
    id: "morango-do-amor", cat: "doces", destaque: true, selo: "Queridinho",
    nome: "Morango do Amor",
    desc: "Brigadeiro branco e casquinha vítrea que estala.",
    preco: 13.9, foto: "img/morango-do-amor.jpg", icone: "morango",
    detalhes: "Morango selecionado, camada de brigadeiro branco e calda vermelha crocante. Produção do dia, sujeita à disponibilidade.",
  },
  {
    id: "brownie", cat: "doces",
    nome: "Brownie com Sorvete",
    desc: "Brownie úmido de chocolate meio amargo, servido quente.",
    preco: 24.9, icone: "bolo",
    adicionais: [{ nome: "Calda de doce de leite", preco: 3 }],
  },
  {
    id: "croissant-doce", cat: "doces",
    nome: "Croissant Recheado",
    desc: "Recheio cremoso e cobertura crocante.",
    preco: 22.9, icone: "croissant",
    opcoes: [{ grupo: "Recheio", itens: [{ nome: "Pistache", preco: 0 }, { nome: "Nutella", preco: 0 }, { nome: "Doce de leite", preco: -2 }] }],
  },
  {
    id: "fatia-bolo", cat: "doces",
    nome: "Torta do Dia",
    desc: "Pergunte à equipe qual saiu do forno hoje.",
    preco: 16.9, icone: "bolo",
    detalhes: "Sabores que costumam aparecer: Red Velvet, Holandesa, Limão Siciliano e Chocolate com Morango.",
  },
  {
    id: "doces-finos", cat: "doces",
    nome: "Doces Finos",
    desc: "Brigadeiro belga, bem-casado e trufas.",
    preco: 5.5, icone: "doce", unidade: "unidade",
  },

  // ---------------- ALMOÇO ----------------
  {
    id: "executivo", cat: "almoco", selo: "Seg a Sex",
    nome: "Prato Executivo do Dia",
    desc: "Arroz, feijão, proteína do dia, guarnição e salada.",
    preco: 32.9, icone: "prato",
    detalhes: "A proteína muda todo dia, então pergunte à equipe. Acompanha suco do dia de 300 ml.",
    opcoes: [{ grupo: "Proteína", itens: [{ nome: "Frango grelhado", preco: 0 }, { nome: "Carne do dia", preco: 4 }, { nome: "Opção vegetariana", preco: 0 }] }],
  },
  {
    id: "salada-caesar", cat: "almoco",
    nome: "Salada Caesar com Frango",
    desc: "Alface romana, frango grelhado, croutons e parmesão.",
    preco: 29.9, icone: "prato",
  },
  {
    id: "lasanha", cat: "almoco",
    nome: "Lasanha da Casa",
    desc: "Bolonhesa com molho branco gratinado e salada verde.",
    preco: 36.9, icone: "prato",
  },

  // ---------------- EVENTOS & ENCOMENDAS ----------------
  {
    id: "coffee-break", cat: "eventos",
    nome: "Coffee Break Empresarial",
    desc: "Mini croissants, salgados, doces, café e sucos.",
    preco: 34.9, unidade: "por pessoa", icone: "caixa", consulta: true,
    detalhes: "Montamos na sua empresa ou aqui na casa. A partir de 15 pessoas, com 48h de antecedência.",
  },
  {
    id: "bolo-encomenda", cat: "eventos",
    nome: "Bolos sob Encomenda",
    desc: "Massas e recheios artesanais, decoração personalizada.",
    preco: 115, unidade: "kg", icone: "bolo", consulta: true,
    detalhes: "A partir de 1,5 kg, com prazo de 3 dias úteis. Você escolhe massa, recheio e decoração.",
  },
  {
    id: "reserva-evento", cat: "eventos",
    nome: "Celebre seu Momento",
    desc: "Aniversários, encontros e confraternizações na casa.",
    preco: 0, icone: "doce", consulta: true,
    detalhes: "Mesa decorada, cardápio especial e atendimento exclusivo para o seu grupo.",
  },
  {
    id: "caixa-doces", cat: "eventos",
    nome: "Caixa de Doces Finos",
    desc: "12 doces sortidos em caixa presenteável.",
    preco: 62, icone: "caixa",
    detalhes: "Embalagem dourada com laço. Ótima para levar de presente.",
  },
];
