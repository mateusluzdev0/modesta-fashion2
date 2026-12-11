// ===== CONFIGURAÇÕES =====
const WHATSAPP = "5522992930564";

// Mude para false quando colocar os produtos reais
const MODO_DEMONSTRACAO = true;

// ===== PRODUTOS =====
// Troque pelos produtos reais.
// id: não pode repetir | preco: use ponto (89.90) | imagem: foto dentro de assets/images
const produtos = [
  { id: 1, categoria: "Vestidos", nome: "Vestido longo marrom", descricao: "Mangas com babados, faixa de amarrar na cintura e detalhes em tom claro.", preco: 120, imagem: "assets/images/produto-1.jpg" },
  { id: 2, categoria: "Vestidos", nome: "Vestido de tricô com fenda", descricao: "Manga longa, trama trançada e cintura marcada.", preco: 100, imagem: "assets/images/produto-2.jpg" },
  { id: 3, categoria: "Blusas", nome: "[DEMO] Blusa 1", descricao: "Descrição de exemplo do produto.", preco: 50, imagem: "assets/images/produto-3.jpg" },
  { id: 4, categoria: "Blusas", nome: "[DEMO] Blusa 2", descricao: "Descrição de exemplo do produto.", preco: 60, imagem: "assets/images/produto-4.jpg" },
  { id: 5, categoria: "Saias", nome: "[DEMO] Saia 1", descricao: "Descrição de exemplo do produto.", preco: 70, imagem: "assets/images/produto-5.jpg" },
  { id: 6, categoria: "Saias", nome: "[DEMO] Saia 2", descricao: "Descrição de exemplo do produto.", preco: 80, imagem: "assets/images/produto-6.jpg" }
];

// Imagem usada quando a foto do produto ainda não existe
const SEM_FOTO = "data:image/svg+xml," + encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 400">' +
  '<rect width="300" height="400" fill="#efe8dc"/>' +
  '<path d="M150 130l14 34 36 3-28 23 9 36-31-20-31 20 9-36-28-23 36-3z" fill="#b8913f"/>' +
  '<text x="150" y="270" text-anchor="middle" font-family="Arial" font-size="18" fill="#6f655d">Foto em breve</text>' +
  '</svg>'
);

// ===== ELEMENTOS DA PÁGINA =====
const areaFiltros = document.getElementById("filtros");
const areaProdutos = document.getElementById("produtos");
const listaItens = document.getElementById("itens");
const carrinhoVazio = document.getElementById("carrinho-vazio");
const formPedido = document.getElementById("form-pedido");
const campoNome = document.getElementById("nome");
const erroNome = document.getElementById("erro-nome");
const linkWhatsapp = document.getElementById("link-whatsapp");
const carrinhoLateral = document.getElementById("carrinho");
const fundo = document.getElementById("fundo");
const botaoAbrir = document.getElementById("abrir-carrinho");
const botaoFechar = document.getElementById("fechar-carrinho");
const botaoMenu = document.getElementById("botao-menu");
const menu = document.getElementById("menu");
const mensagem = document.getElementById("mensagem");

// O carrinho guarda { id: quantidade }
let carrinho = carregarCarrinho();
let tempoMensagem;

function formatarPreco(valor) {
  return valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function buscarProduto(id) {
  return produtos.find(function (produto) {
    return produto.id === id;
  });
}

// ===== SALVAR E CARREGAR =====
function carregarCarrinho() {
  const limpo = {};

  try {
    const salvo = JSON.parse(localStorage.getItem("carrinhoModesta")) || {};

    // Ignora produtos que não existem mais e quantidades inválidas
    for (const id in salvo) {
      if (buscarProduto(Number(id)) && Number.isInteger(salvo[id]) && salvo[id] > 0) {
        limpo[id] = salvo[id];
      }
    }
  } catch (erro) {
    console.warn("Não foi possível ler o carrinho salvo.");
  }

  return limpo;
}

function salvarCarrinho() {
  try {
    localStorage.setItem("carrinhoModesta", JSON.stringify(carrinho));
  } catch (erro) {
    console.warn("Não foi possível salvar o carrinho.");
  }
}

// ===== CATÁLOGO =====
function pegarCategorias() {
  const categorias = [];

  produtos.forEach(function (produto) {
    if (!categorias.includes(produto.categoria)) {
      categorias.push(produto.categoria);
    }
  });

  return categorias;
}

function criarElemento(tag, classe, texto) {
  const elemento = document.createElement(tag);
  if (classe) elemento.className = classe;
  if (texto) elemento.textContent = texto;
  return elemento;
}

function criarCartao(produto) {
  const cartao = criarElemento("article", "produto");

  const foto = document.createElement("img");
  foto.alt = produto.nome;
  foto.loading = "lazy";
  foto.onerror = function () {
    foto.onerror = null;
    foto.src = SEM_FOTO;
  };
  foto.src = produto.imagem;

  const info = criarElemento("div", "produto-info");
  info.appendChild(criarElemento("h4", "", produto.nome));
  info.appendChild(criarElemento("p", "", produto.descricao));

  const preco = criarElemento("span", "preco", formatarPreco(produto.preco));
  if (MODO_DEMONSTRACAO) {
    preco.appendChild(criarElemento("small", "", " (exemplo)"));
  }
  info.appendChild(preco);

  const botao = criarElemento("button", "botao botao-vermelho", "ADICIONAR AO CARRINHO");
  botao.type = "button";
  botao.addEventListener("click", function () {
    alterarQuantidade(produto.id, 1);
    mostrarMensagem(produto.nome + " foi para o carrinho");
  });
  info.appendChild(botao);

  cartao.appendChild(foto);
  cartao.appendChild(info);
  return cartao;
}

function mostrarProdutos(filtro) {
  areaProdutos.innerHTML = "";

  pegarCategorias().forEach(function (categoria) {
    if (filtro !== "Todos" && filtro !== categoria) return;

    const bloco = criarElemento("div", "categoria");
    const grade = criarElemento("div", "grade");

    produtos.forEach(function (produto) {
      if (produto.categoria === categoria) {
        grade.appendChild(criarCartao(produto));
      }
    });

    bloco.appendChild(criarElemento("h3", "", categoria));
    bloco.appendChild(grade);
    areaProdutos.appendChild(bloco);
  });
}

function mostrarFiltros() {
  const nomes = ["Todos"].concat(pegarCategorias());

  nomes.forEach(function (nome) {
    const botao = criarElemento("button", "filtro", nome);
    botao.type = "button";
    if (nome === "Todos") botao.classList.add("ativo");

    botao.addEventListener("click", function () {
      areaFiltros.querySelector(".ativo").classList.remove("ativo");
      botao.classList.add("ativo");
      mostrarProdutos(nome);
    });

    areaFiltros.appendChild(botao);
  });
}

// ===== CARRINHO =====
function alterarQuantidade(id, valor) {
  const nova = (carrinho[id] || 0) + valor;

  if (nova <= 0) {
    delete carrinho[id];
  } else {
    carrinho[id] = Math.min(nova, 99);
  }

  salvarCarrinho();
  mostrarCarrinho();
}

function pegarItens() {
  return Object.keys(carrinho).map(function (id) {
    const produto = buscarProduto(Number(id));
    const quantidade = carrinho[id];

    return {
      produto: produto,
      quantidade: quantidade,
      // conta em centavos para não dar erro de arredondamento
      centavos: Math.round(produto.preco * 100) * quantidade
    };
  });
}

function calcularTotal(itens) {
  let centavos = 0;
  itens.forEach(function (item) {
    centavos += item.centavos;
  });
  return centavos / 100;
}

function criarBotaoItem(texto, classe, rotulo, id, acao) {
  const botao = criarElemento("button", classe, texto);
  botao.type = "button";
  botao.setAttribute("aria-label", rotulo);
  botao.dataset.id = id;
  botao.dataset.acao = acao;
  return botao;
}

function mostrarCarrinho() {
  const itens = pegarItens();
  let quantidadeTotal = 0;

  listaItens.innerHTML = "";

  itens.forEach(function (item) {
    const id = item.produto.id;
    const nome = item.produto.nome;
    quantidadeTotal += item.quantidade;

    const linha = criarElemento("li", "item");

    const dados = criarElemento("div");
    dados.appendChild(criarElemento("div", "item-nome", nome));
    dados.appendChild(criarElemento("div", "item-preco", formatarPreco(item.produto.preco) + " cada"));

    const controle = criarElemento("div", "quantidade");
    controle.appendChild(criarBotaoItem("−", "", "Diminuir " + nome, id, "menos"));
    controle.appendChild(criarElemento("span", "", String(item.quantidade)));
    controle.appendChild(criarBotaoItem("+", "", "Aumentar " + nome, id, "mais"));

    linha.appendChild(dados);
    linha.appendChild(criarElemento("div", "item-total", formatarPreco(item.centavos / 100)));
    linha.appendChild(controle);
    linha.appendChild(criarBotaoItem("Remover", "remover", "Remover " + nome, id, "remover"));
    listaItens.appendChild(linha);
  });

  const total = formatarPreco(calcularTotal(itens));

  document.getElementById("contador").textContent = quantidadeTotal;
  document.getElementById("resumo-quantidade").textContent = quantidadeTotal;
  document.getElementById("resumo-subtotal").textContent = total;
  document.getElementById("resumo-total").textContent = total;

  carrinhoVazio.hidden = itens.length > 0;
  formPedido.hidden = itens.length === 0;
  linkWhatsapp.hidden = true;
}

// Um único evento cuida dos botões +, − e Remover
listaItens.addEventListener("click", function (evento) {
  const botao = evento.target.closest("button");
  if (!botao) return;

  const id = Number(botao.dataset.id);
  const acao = botao.dataset.acao;

  if (acao === "mais") alterarQuantidade(id, 1);
  if (acao === "menos") alterarQuantidade(id, -1);
  if (acao === "remover") alterarQuantidade(id, -carrinho[id]);

  // mantém o foco no teclado depois de redesenhar a lista
  const mesmo = listaItens.querySelector('[data-id="' + id + '"][data-acao="' + acao + '"]');
  if (mesmo) {
    mesmo.focus();
  } else {
    botaoFechar.focus();
  }
});

function abrirCarrinho() {
  carrinhoLateral.classList.add("aberto");
  fundo.classList.add("aberto");
  document.body.classList.add("travado");
  fecharMenu();
  botaoFechar.focus();
}

function fecharCarrinho() {
  if (!carrinhoLateral.classList.contains("aberto")) return;

  carrinhoLateral.classList.remove("aberto");
  fundo.classList.remove("aberto");
  document.body.classList.remove("travado");
  botaoAbrir.focus();
}

// ===== WHATSAPP =====
function montarMensagem(nome) {
  const itens = pegarItens();

  const linhas = itens.map(function (item) {
    return "• " + item.quantidade + "x " + item.produto.nome +
      " - " + formatarPreco(item.produto.preco) + " cada = " + formatarPreco(item.centavos / 100);
  });

  let texto = "Olá! Vim pelo site da Modesta Fashion e gostaria de realizar um pedido.\n\n" +
    "Meu nome: " + nome + "\n\n" +
    "Meu pedido:\n" + linhas.join("\n") + "\n\n" +
    "Total: " + formatarPreco(calcularTotal(itens)) + "\n\n" +
    "Aguardo a confirmação. Obrigada!";

  if (MODO_DEMONSTRACAO) {
    texto = "*PEDIDO DE TESTE (preços de exemplo)*\n\n" + texto;
  }

  return texto;
}

formPedido.addEventListener("submit", function (evento) {
  evento.preventDefault();

  const nome = campoNome.value.trim();

  if (nome.length < 2) {
    erroNome.textContent = "Digite seu nome para finalizar o pedido.";
    campoNome.focus();
    return;
  }

  if (pegarItens().length === 0) return;

  erroNome.textContent = "";
  const url = "https://wa.me/" + WHATSAPP + "?text=" + encodeURIComponent(montarMensagem(nome));

  linkWhatsapp.href = url;
  linkWhatsapp.hidden = false;

  const janela = window.open(url, "_blank");
  if (janela) {
    janela.opener = null;
  } else {
    window.location.href = url; // caso o navegador bloqueie a nova aba
  }
});

campoNome.addEventListener("input", function () {
  erroNome.textContent = "";
  linkWhatsapp.hidden = true;
});

// ===== MENU, MENSAGEM E ENFEITES =====
function fecharMenu() {
  menu.classList.remove("aberto");
  botaoMenu.setAttribute("aria-expanded", "false");
}

function mostrarMensagem(texto) {
  mensagem.textContent = texto;
  mensagem.classList.add("visivel");
  clearTimeout(tempoMensagem);
  tempoMensagem = setTimeout(function () {
    mensagem.classList.remove("visivel");
  }, 2200);
}

function criarLuzes() {
  const luzes = document.getElementById("luzes");
  const quantidade = Math.floor(window.innerWidth / 45);

  for (let i = 0; i < quantidade; i++) {
    luzes.appendChild(document.createElement("span"));
  }
}

botaoMenu.addEventListener("click", function () {
  const aberto = menu.classList.toggle("aberto");
  botaoMenu.setAttribute("aria-expanded", String(aberto));
});

menu.addEventListener("click", fecharMenu);
botaoAbrir.addEventListener("click", abrirCarrinho);
botaoFechar.addEventListener("click", fecharCarrinho);
fundo.addEventListener("click", fecharCarrinho);

document.addEventListener("keydown", function (evento) {
  if (evento.key === "Escape") {
    fecharCarrinho();
    fecharMenu();
  }
});

// ===== INÍCIO =====
document.getElementById("ano").textContent = new Date().getFullYear();
document.getElementById("aviso-demo").hidden = !MODO_DEMONSTRACAO;
mostrarFiltros();
mostrarProdutos("Todos");
mostrarCarrinho();
criarLuzes();
