const produtos = [
  { id: 1, nome: "1 Million", marca: "Rabanne", preco: 489.90, imagem: "./imagens/million.jpg", familia: "Adocicados", notas: "Canela e âmbar" },
  { id: 2, nome: "Acqua di Giò", marca: "Giorgio Armani", preco: 549.90, imagem: "./imagens/gio.jpg", familia: "Frescos", notas: "Limão e notas marinhas" },
  { id: 3, nome: "Sauvage", marca: "Dior", preco: 699.90, imagem: "./imagens/sauvage.jpg", familia: "Amadeirados", notas: "Bergamota e pimenta" },
  { id: 4, nome: "Le Male Le Parfum", marca: "Jean Paul Gaultier", preco: 579.90, imagem: "./imagens/le-male.jpg", familia: "Adocicados", notas: "Cardamomo e baunilha" },
  { id: 5, nome: "Eros", marca: "Versace", preco: 419.90, imagem: "./imagens/eros.jpg", familia: "Frescos", notas: "Hortelã e maçã verde" },
  { id: 6, nome: "Y Eau de Parfum", marca: "Yves Saint Laurent", preco: 659.90, imagem: "./imagens/y.jpg", familia: "Amadeirados", notas: "Sálvia e cedro" }
];

const vitrine = document.querySelector("#vitrine");
const filtro = document.querySelector("#filtro");
const janela = document.querySelector("#janela");
const itens = document.querySelector("#itens");
const finalizar = document.querySelector("#finalizar");
const form = document.querySelector("form");
const campoCep = document.querySelector("#input-cep");
const aviso = document.querySelector("#aviso");
const rua = document.querySelector("#rua");
const bairro = document.querySelector("#bairro");
const cidade = document.querySelector("#cidade");
const numero = document.querySelector("#numero");

let carrinho = JSON.parse(localStorage.getItem("carrinho")) || [];

function moeda(valor) {
  return valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function renderizarProdutos() {
  vitrine.replaceChildren();
  const lista = produtos.filter(p => !filtro.value || p.familia === filtro.value);
  lista.forEach(produto => {
    const card = document.createElement("article");
    if (produto.id === 2) card.id = "gio";
    card.innerHTML = `
      <div class="foto"><img src="${produto.imagem}" alt="Perfume ${produto.nome}"></div>
      <small>${produto.marca}</small>
      <h3>${produto.nome}</h3>
      <p>${produto.notas} · ${produto.id === 4 ? 125 : 100} ml</p>
      <strong>${moeda(produto.preco)}</strong>
      <button class="principal">Adicionar ao Carrinho</button>`;
    card.querySelector("button").onclick = () => adicionar(produto);
    vitrine.append(card);
  });
}

function mostrar(id) {
  janela.querySelectorAll("section").forEach(secao => {
    secao.hidden = secao.id !== id;
  });
  if (!janela.open) janela.showModal();
  janela.scrollTop = 0;
}

function adicionar(produto) {
  const item = carrinho.find(p => p.id === produto.id);
  if (item) item.quantidade++;
  else carrinho.push({ id: produto.id, quantidade: 1 });
  salvarCarrinho();
  mostrar("carrinho");
}

function salvarCarrinho() {
  if (carrinho.length) localStorage.setItem("carrinho", JSON.stringify(carrinho));
  else localStorage.removeItem("carrinho");
  renderizarCarrinho();
}

function renderizarCarrinho() {
  itens.textContent = carrinho.length ? "" : "Seu carrinho está vazio.";
  let total = 0;
  carrinho.forEach(item => {
    const produto = produtos.find(p => p.id === item.id);
    total += produto.preco * item.quantidade;
    const linha = document.createElement("div");
    linha.className = "item";
    linha.innerHTML = `
      <img src="${produto.imagem}" alt="${produto.nome}">
      <div><strong>${produto.nome}</strong><br>${item.quantidade} × ${moeda(produto.preco)}</div>
      <button>Remover</button>`;
    linha.querySelector("button").onclick = () => {
      carrinho = carrinho.filter(p => p.id !== item.id);
      salvarCarrinho();
    };
    itens.append(linha);
  });
  document.querySelector("#contador").textContent = carrinho.reduce((soma, p) => soma + p.quantidade, 0);
  document.querySelector("#total").textContent = moeda(total);
  document.querySelector("#resumo").textContent = moeda(total);
  finalizar.disabled = !carrinho.length;
}

function limparEndereco() {
  rua.value = bairro.value = cidade.value = numero.value = "";
  aviso.textContent = "";
}

async function buscarEndereco(cep) {
  if (!/^\d{5}-?\d{3}$/.test(cep)) {
    aviso.textContent = "Digite os 8 números do CEP.";
    return;
  }
  aviso.textContent = "Buscando endereço…";
  try {
    const resposta = await fetch("https://viacep.com.br/ws/" + cep.replace("-", "") + "/json/");
    if (!resposta.ok) throw new Error("Falha na consulta");
    const dados = await resposta.json();
    // O CEP pode ter mudado enquanto a consulta estava em andamento.
    if (campoCep.value !== cep) return;
    if (dados.erro) {
      aviso.textContent = "CEP não encontrado. Confira os números.";
      return;
    }
    rua.value = dados.logradouro;
    bairro.value = dados.bairro;
    cidade.value = dados.localidade + "/" + dados.uf;
    aviso.textContent = "Confira o endereço e complete o que faltar.";
    numero.focus();
  } catch {
    if (campoCep.value === cep) aviso.textContent = "Falha na consulta. Tente de novo ou digite o endereço.";
  }
}

form.onsubmit = event => {
  event.preventDefault();
  if (!carrinho.length) return;
  for (const campo of [rua, bairro, cidade, numero]) {
    if (!campo.value.trim()) {
      aviso.textContent = "Complete o endereço antes de confirmar.";
      campo.focus();
      return;
    }
  }
  const valor = document.querySelector("#resumo").textContent;
  document.querySelector("#mensagem").textContent =
    `Compra simulada de ${valor}. Entrega em ${rua.value}, ${numero.value} — ${bairro.value}, ${cidade.value}.`;
  carrinho = [];
  salvarCarrinho();
  form.reset();
  limparEndereco();
  mostrar("sucesso");
};

filtro.onchange = renderizarProdutos;
document.querySelector(".destaque a").onclick = () => {
  filtro.value = "";
  renderizarProdutos();
};
campoCep.oninput = limparEndereco;
document.querySelector("#buscar").onclick = () => buscarEndereco(campoCep.value);
document.querySelector("#abrir").onclick = () => mostrar("carrinho");
document.querySelector("#voltar").onclick = () => mostrar("carrinho");
finalizar.onclick = () => mostrar("checkout");
document.querySelectorAll("#fechar, #continuar, #fim").forEach(botao => {
  botao.onclick = () => janela.close();
});

renderizarProdutos();
renderizarCarrinho();
