/* =========================================================================
   CÓDIGO COMPLETO - SABOR DA TERRA (100% INTEGRADO ENTRE AS PÁGINAS)
========================================================================= */

/* ================= BANCO DE DADOS DE PRODUTOS ================= */
const produtosBanco = [
  { id: 1, categoria: "Frutas", nome: "Morango Orgânico 250g", preco: 12.50, imagem: "morango.jpg" },
  { id: 2, categoria: "Frutas", nome: "Banana Prata Climatizada kg", preco: 7.99, imagem: "banana.jpg" },
  { id: 3, categoria: "Geleias", nome: "Geleia de Amora Artesanal", preco: 22.00, imagem: "geleia-amora.jpg" },
  { id: 4, categoria: "Geleias", nome: "Geleia de Pimenta 300g", preco: 19.50, imagem: "geleia-pimenta.jpg" },
  { id: 5, categoria: "Orgânicos", nome: "Alface Crespa Orgânica", preco: 4.50, imagem: "alface.jpg" }
];

let carrinho = [];

// Recupera o carrinho salvo para manter os itens ao mudar de página
if (localStorage.getItem('carrinho')) {
  try {
    carrinho = JSON.parse(localStorage.getItem('carrinho'));
  } catch (e) {
    carrinho = [];
  }
}

/* ================= GERENCIAMENTO DO CARRINHO ================= */
function adicionarAoCarrinho(nome, preco) {
  let item = carrinho.find(i => i.nome === nome);

  if (item) {
    item.quantidade++;
    let index = carrinho.indexOf(item);
    carrinho.splice(index, 1);
    carrinho.unshift(item);
  } else {
    carrinho.unshift({ nome, preco, quantity: 1, quantidade: 1 });
  }

  localStorage.setItem('carrinho', JSON.stringify(carrinho));

  atualizarExibicaoCarrinho();
  abrirCarrinho();
}

function alterarQuantidade(index, mudanca) {
  carrinho[index].quantidade += mudanca;
  if (carrinho[index].quantidade <= 0) {
    carrinho.splice(index, 1);
  }
  
  localStorage.setItem('carrinho', JSON.stringify(carrinho));
  atualizarExibicaoCarrinho();
  
  // Se estiver na página de checkout, atualiza ela também ao mudar a quantidade
  if (document.getElementById('itens-checkout')) {
    carregarResumoCheckout();
  }
}

function atualizarExibicaoCarrinho() {
  let corpo = document.getElementById("containerItensCarrinho");
  let totalSpan = document.getElementById("valorTotalPedido");

  if (!corpo) return; // PROTEÇÃO: Se não tiver o carrinho na página (ex: no checkout), não trava o código
  
  corpo.innerHTML = "";
  let total = 0;

  carrinho.forEach((item, index) => {
    total += item.preco * item.quantidade;

    corpo.innerHTML += `
      <div class="carrinho-item">
        <div class="item-info">
          <h4 class="item-nome">${item.nome}</h4>
          <span class="item-preco-unitario">R$ ${item.preco.toFixed(2).replace('.', ',')} cada</span>
        </div>
        <div class="item-controles">
          <button class="btn-qtd btn-menos" onclick="alterarQuantidade(${index}, -1)">-</button>
          <span class="item-quantidade">${item.quantidade}</span>
          <button class="btn-qtd btn-mais" onclick="alterarQuantidade(${index}, 1)">+</button>
        </div>
        <div class="item-subtotal">
          R$ ${(item.preco * item.quantidade).toFixed(2).replace('.', ',')}
        </div>
      </div>`;
  });

  if (totalSpan) {
    totalSpan.innerText = "R$ " + total.toFixed(2).replace('.', ',');
  }
}

function abrirCarrinho() {
  const carrinhoLat = document.getElementById("carrinhoLateral");
  if (carrinhoLat) carrinhoLat.style.display = "flex";
}

function fecharCarrinho() {
  const carrinhoLat = document.getElementById("carrinhoLateral");
  if (carrinhoLat) carrinhoLat.style.display = "none";
}

function vincularBotoesCarrinho() {
  // Vincula o evento nos botões gerados dinamicamente baseado nos atributos data
  document.querySelectorAll('.btn-comprar').forEach(btn => {
    btn.onclick = null; 
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const nome = btn.getAttribute('data-name');
      const preco = btn.getAttribute('data-price');
      
      if (nome && preco) {
        adicionarAoCarrinho(nome, parseFloat(preco));
      }
    });
  });
}

/* ================= FUNÇÕES DE EXIBIÇÃO DA VITRINE ================= */
function mostrarProdutosPorCategoria(nomeCategoria) {
  const containerVitrine = document.getElementById("containerProdutosVitrine");
  if (!containerVitrine) return; // PROTEÇÃO: Só roda na página que tem vitrine

  containerVitrine.innerHTML = "";
  const produtosFiltrados = produtosBanco.filter(p => p.categoria.toLowerCase() === nomeCategoria.toLowerCase());

  if (produtosFiltrados.length === 0) {
    containerVitrine.innerHTML = `<p class="aviso-vazio">Nenhum produto encontrado em "${nomeCategoria}".</p>`;
    return;
  }

  produtosFiltrados.forEach(produto => {
    containerVitrine.innerHTML += `
      <div class="card-produto">
        <img src="${produto.imagem}" alt="${produto.nome}" class="produto-img">
        <h3 class="produto-titulo">${produto.nome}</h3>
        <div class="opcoes-peso">
          <button class="botao-peso active">Padrão</button>
        </div>
        <button class="btn-comprar" data-name="${produto.nome}" data-price="${produto.preco}">
          Adicionar ao Carrinho
        </button>
      </div>`;
  });

  vincularBotoesCarrinho();
}

function exibirTodosOsProdutos() {
  const containerVitrine = document.getElementById("containerProdutosVitrine");
  if (!containerVitrine) return; // PROTEÇÃO: Só roda na página que tem vitrine

  containerVitrine.innerHTML = "";

  produtosBanco.forEach(produto => {
    containerVitrine.innerHTML += `
      <div class="card-produto">
        <img src="${produto.imagem}" alt="${produto.nome}" class="produto-img">
        <h3 class="produto-titulo">${produto.nome}</h3>
        <div class="opcoes-peso">
          <button class="botao-peso active">Padrão</button>
        </div>
        <button class="btn-comprar" data-name="${produto.nome}" data-price="${produto.preco}">
          Adicionar ao Carrinho
        </button>
      </div>`;
  });
  
  vincularBotoesCarrinho();
}

/* ================= INICIALIZAÇÃO DO DOM (EVENT LISTENERS) ================= */
document.addEventListener('DOMContentLoaded', () => {
  // Verifica qual página está aberta para chamar apenas o que existe nela
  const temVitrine = document.getElementById("containerProdutosVitrine");
  const temCheckout = document.getElementById("itens-checkout");

  if (temVitrine) {
    const parametrosURL = new URLSearchParams(window.location.search);
    const categoriaDaUrl = parametrosURL.get('categoria');

    if (categoriaDaUrl) {
      mostrarProdutosPorCategoria(decodeURIComponent(categoriaDaUrl).trim());
    } else {
      exibirTodosOsProdutos();
    }
    atualizarExibicaoCarrinho();
  }

  if (temCheckout) {
    carregarResumoCheckout();
  }

  // Configuração dos menus de categorias (apenas se existirem na página atual)
  const dropdownBtn = document.getElementById('dropdownBtn');
  const menuCategorias = document.getElementById('menuCategorias');

  if (dropdownBtn && menuCategorias) {
    dropdownBtn.addEventListener('click', (evento) => {
      if (evento.target.closest('.categorias a')) return;
      menuCategorias.classList.toggle('ativo');
    });

    document.addEventListener('click', (evento) => {
      if (!dropdownBtn.contains(evento.target)) {
        menuCategorias.classList.remove('ativo');
      }
    });
  }

  document.querySelectorAll('.categorias a').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const categoriaSelecionada = btn.textContent.trim();
      const cat = btn.getAttribute('data-category') || categoriaSelecionada;
      
      if (window.location.pathname.includes("sabor da terra2.html") && temVitrine) {
        if (categoriaSelecionada === "Ver Todos os Produtos") {
          e.preventDefault();
          exibirTodosOsProdutos();
        } else {
          e.preventDefault();
          mostrarProdutosPorCategoria(cat);
        }
        if (menuCategorias) menuCategorias.classList.remove('ativo');
      }
    });
  });
});

/* ================= FLUXO DE COMPRA E CHECKOUT ================= */
function carregarResumoCheckout() {
  const itensContainer = document.getElementById('itens-checkout');
  const totalContainer = document.getElementById('total-checkout');
  const nomeExibido = document.getElementById('nome-exibido');
  const enderecoExibido = document.getElementById('endereco-exibido');

  if (!itensContainer) return; // Segurança contra travamentos

  const carrinhoSalvo = JSON.parse(localStorage.getItem('carrinho')) || [];
  let total = 0;

  itensContainer.innerHTML = '';

  if (carrinhoSalvo.length === 0) {
    itensContainer.innerHTML = '<p>Seu carrinho está vazio.</p>';
    if (totalContainer) totalContainer.innerText = "R$ 0,00";
    return;
  }

  carrinhoSalvo.forEach(item => {
    const elementoItem = document.createElement('p');
    elementoItem.className = "item-resumo";
    elementoItem.style.margin = "8px 0";
    elementoItem.innerText = `${item.quantidade}x ${item.nome} - R$ ${(item.preco * item.quantidade).toFixed(2).replace('.', ',')}`;
    itensContainer.appendChild(elementoItem);
    total += item.preco * item.quantidade;
  });

  if (totalContainer) {
    totalContainer.innerText = "R$ " + total.toFixed(2).replace('.', ',');
  }

  if (nomeExibido) {
    nomeExibido.innerText = "Cliente: " + (localStorage.getItem('nomeCliente') || 'Não informado');
  }
  if (enderecoExibido) {
    enderecoExibido.innerText = "Entrega em: " + (localStorage.getItem('enderecoCliente') || 'Não informado');
  }
}

function concluirPedido() {
  const carrinhoSalvo = JSON.parse(localStorage.getItem('carrinho')) || [];
  if (carrinhoSalvo.length === 0) {
    alert('Seu carrinho está vazio! Adicione produtos antes de fechar o pedido.');
    return;
  }
  
  alert('Pedido fechado com sucesso! Obrigado por comprar no Sabor da Terra.');
  localStorage.removeItem('carrinho');
  window.location.href = 'sabor da terra2.html'; 
}

/* ================= MÁSCARAS E AUXILIARES (LOGIN/CADASTRO) ================= */
function abrirCadastro() {
  const modal = document.getElementById("modal-cadastro");
  if (modal) modal.style.display = "flex";
  fecharCarrinho();
}

function fecharCadastro() {
  const modal = document.getElementById("modal-cadastro");
  if (modal) modal.style.display = "none";
}

function trocarAba(aba) {
  const login = document.getElementById('aba-login');
  const cadastro = document.getElementById('aba-cadastro');
  if (!login || !cadastro) return;

  login.style.display = 'none';
  cadastro.style.display = 'none';
  document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));

  if (aba === 'login') {
    login.style.display = 'block';
  } else {
    cadastro.style.display = 'block';
  }
  if (window.event) window.event.currentTarget.classList.add('active');
}




// ===== PROMOÇÃO ===== //

window.addEventListener('DOMContentLoaded', () => {
    const trilho = document.getElementById('trilho');

    // Proteção: evita erros caso o script seja carregado em uma página sem o carrossel
    if (!trilho || trilho.children.length === 0) return;

    let index = 0;
    const totalProdutos = trilho.children.length;

    function proximoSlide() {
        // 1. Mede a largura real de um único card de produto na tela
        const primeiroCard = trilho.children[0];
        const larguraCard = primeiroCard.getBoundingClientRect().width;


        const estiloTrilho = window.getComputedStyle(trilho);
        const gap = parseFloat(estiloTrilho.gap) || 0;

        const passoDeDeslocamento = larguraCard + gap;

        index++;


        const containerCarrossel = document.querySelector('.carrossel-container');
        if (!containerCarrossel) return;

        const larguraContainer = containerCarrossel.offsetWidth;
        const cardsVisiveis = Math.floor(larguraContainer / passoDeDeslocamento) || 1;


        if (index > totalProdutos - cardsVisiveis) {
            index = 0;
        }


        trilho.style.transform = `translateX(-${index * passoDeDeslocamento}px)`;
    }

    // Executa a transição a cada 3 segundos
    setInterval(proximoSlide, 3000);
});


// Banco de dados centralizado
const produtosBanco = [
    { id: 1, nome: "Morango Orgânico 250g", preco: 12.50, imagem: "morango.jpg", categoria: "Frutas" },
    { id: 2, nome: "Banana Prata kg", preco: 7.99, imagem: "banana.jpg", categoria: "Frutas" }
];

// Função para adicionar ao carrinho e salvar no LocalStorage
function adicionarAoCarrinho(nome, preco) {
    let carrinho = JSON.parse(localStorage.getItem('carrinho')) || [];
    carrinho.push({ nome, preco, quantidade: 1 });
    localStorage.setItem('carrinho', JSON.stringify(carrinho));
    alert(nome + " adicionado!");
}

// Função para renderizar a vitrine
function renderizarProdutos() {
    const container = document.getElementById("containerProdutosVitrine");
    if (!container) return;

    container.innerHTML = produtosBanco.map(p => `
        <div class="card-produto">
            <h3>${p.nome}</h3>
            <button class="btn-comprar" onclick="adicionarAoCarrinho('${p.nome}', ${p.preco})">
                Comprar
            </button>
        </div>
    `).join('');
}

document.addEventListener('DOMContentLoaded', renderizarProdutos);