document.addEventListener("DOMContentLoaded", () => {
  const showFormBtn = document.getElementById("show-form-btn");
  const pedidoSection = document.getElementById("pedido-section");
  const orderForm = document.getElementById("order-form");
  const getLocationBtn = document.getElementById("get-location-btn");
  const localizacaoInput = document.getElementById("localizacao");
  const carrinho = document.getElementById("carrinho");
  const cancelarBtn = document.getElementById("cancelar-btn");
  const valorTotalSpan = document.getElementById("valor-total");
  const taxaEntregaSpan = document.getElementById("taxa-entrega");
  const bairroSelect = document.getElementById("bairro");
  const pagamentoSelect = document.getElementById("pagamento");
  const pixInfo = document.getElementById("pix-info");

  // Modal
  const modal = document.getElementById("modal-opcoes");
  const modalClose = document.getElementById("modal-close");
  const modalItemNome = document.getElementById("modal-item-nome");
  const modalForm = document.getElementById("modal-form");
  const modalQtd = document.getElementById("modal-qtd");
  const modalObservacao = document.getElementById("modal-observacao");

  let itensPedido = [];
  let modalItem = null;
  let taxaEntrega = 0;

  const taxas = {
    uruguai: 3,
    massaranduba: 5,
    "caminho de areia": 5,
    "boa viagem": 6,
    ribeira: 6,
    "monte serrat": 6,
    mangueira: 5,
    bonfim: 5,
    "jardim cruzeiro": 6,
    calçada: 5,
  };

  if (showFormBtn) {
    showFormBtn.addEventListener("click", () => {
      document.querySelector(".hero-bg").style.display = "none";
      pedidoSection.style.display = "block";
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  if (cancelarBtn) {
    cancelarBtn.addEventListener("click", () => {
      pedidoSection.style.display = "none";
      document.querySelector(".hero-bg").style.display = "flex";
      orderForm.reset();
      itensPedido = [];
      renderCarrinho();
      taxaEntrega = 0;
      taxaEntregaSpan.textContent = "R$0,00";
    });
  }

  // Cardápio interativo
  document.querySelectorAll(".item-cardapio").forEach((item) => {
    item.addEventListener("click", () => {
      const nome = item.getAttribute("data-tipo");
      const preco = parseFloat(item.getAttribute("data-preco"));

      // Se for bebida, adiciona direto ao carrinho
      if (
        nome.toLowerCase().includes("goob") ||
        nome.toLowerCase().includes("refrigerante")
      ) {
        itensPedido.push({
          nome,
          qtd: 1,
          preco,
          opcoes: [],
          observacao: "",
        });
        renderCarrinho();
        return;
      }

      // Se for acarajé ou abará, abre o modal de adicionais
      modalItem = { nome, preco };
      modalItemNome.textContent = modalItem.nome;
      modalForm.reset();
      modal.style.display = "flex";
    });
  });

  if (modalClose) {
    modalClose.onclick = () => {
      modal.style.display = "none";
    };
  }
  window.onclick = (event) => {
    if (event.target === modal) {
      modal.style.display = "none";
    }
  };

  if (modalForm) {
    modalForm.onsubmit = (e) => {
      e.preventDefault();
      const qtd = parseInt(modalQtd.value, 10);
      if (!modalItem || isNaN(qtd) || qtd < 1) return;
      // Adicionais
      const opcoes = [];
      const adicionais = modalForm.querySelectorAll(
        'input[name="adicionais"]:checked'
      );
      adicionais.forEach((el) => opcoes.push(el.value));
      const observacao = modalObservacao.value.trim();
      itensPedido.push({
        nome: modalItem.nome,
        qtd,
        preco: modalItem.preco,
        opcoes,
        observacao,
      });
      renderCarrinho();
      modal.style.display = "none";
    };
  }

  function renderCarrinho() {
    carrinho.innerHTML = "";
    let total = 0;
    itensPedido.forEach((item, idx) => {
      total += item.preco * item.qtd;
      let texto = `${item.qtd}x ${item.nome}`;
      if (item.opcoes && item.opcoes.length > 0) {
        texto += " (" + item.opcoes.join(", ") + ")";
      }
      if (item.observacao) {
        texto += ` [Obs: ${item.observacao}]`;
      }
      texto += ` - R$${(item.preco * item.qtd).toFixed(2)}`;
      const li = document.createElement("li");
      li.textContent = texto;
      const btn = document.createElement("button");
      btn.textContent = "Remover";
      btn.onclick = () => {
        itensPedido.splice(idx, 1);
        renderCarrinho();
      };
      li.appendChild(btn);
      carrinho.appendChild(li);
    });
    valorTotalSpan.textContent = "R$" + (total + taxaEntrega).toFixed(2);
  }

  if (bairroSelect) {
    bairroSelect.addEventListener("change", () => {
      const bairro = bairroSelect.value;
      taxaEntrega = taxas[bairro] || 0;
      taxaEntregaSpan.textContent = "R$" + taxaEntrega.toFixed(2);
      renderCarrinho();
    });
  }

  if (pagamentoSelect) {
    pagamentoSelect.addEventListener("change", () => {
      if (pagamentoSelect.value === "Pix") {
        pixInfo.style.display = "block";
      } else {
        pixInfo.style.display = "none";
      }
    });
  }

  if (getLocationBtn) {
    getLocationBtn.addEventListener("click", () => {
      if (navigator.geolocation) {
        getLocationBtn.textContent = "Buscando localização...";
        navigator.geolocation.getCurrentPosition(
          (position) => {
            const { latitude, longitude } = position.coords;
            localizacaoInput.value = `https://www.google.com/maps?q=${latitude},${longitude}`;
            getLocationBtn.textContent = "Usar minha localização";
          },
          () => {
            alert("Não foi possível obter sua localização.");
            getLocationBtn.textContent = "Usar minha localização";
          }
        );
      } else {
        alert("Geolocalização não suportada pelo navegador.");
      }
    });
  }

  if (orderForm) {
    orderForm.addEventListener("submit", (event) => {
      event.preventDefault();
      if (itensPedido.length === 0) {
        alert("Adicione pelo menos um item ao pedido.");
        return;
      }
      const formData = new FormData(orderForm);
      const nome = formData.get("nome");
      const bairro = formData.get("bairro");
      const referencia = formData.get("referencia");
      const localizacao = formData.get("localizacao");
      const pagamento = formData.get("pagamento");

      if (!referencia) {
        alert("Por favor, informe um ponto de referência.");
        return;
      }

      const itensTexto = itensPedido
        .map((item) => {
          let txt = `${item.qtd}x ${item.nome}`;
          if (item.opcoes && item.opcoes.length > 0) {
            txt += " (" + item.opcoes.join(", ") + ")";
          }
          if (item.observacao) {
            txt += ` [Obs: ${item.observacao}]`;
          }
          txt += ` - R$${(item.preco * item.qtd).toFixed(2)}`;
          return txt;
        })
        .join("\n");

      const total =
        itensPedido.reduce((acc, item) => acc + item.preco * item.qtd, 0) +
        taxaEntrega;

      let pagamentoMsg = `Forma de pagamento: ${pagamento}`;
      if (pagamento === "Pix") {
        pagamentoMsg += `\nChave Pix: 71993873969\nNome: Thiago Reis de Souza`;
      }

      const mensagem =
        `Olá, meu nome é ${nome}!\n` +
        `Gostaria de pedir:\n` +
        `${itensTexto}\n` +
        `Taxa de entrega: R$${taxaEntrega.toFixed(2)}\n` +
        `Total: R$${total.toFixed(2)}\n` +
        `Bairro: ${bairro}\n` +
        `Ponto de referência: ${referencia}\n` +
        `Endereço: ${localizacao}\n` +
        `${pagamentoMsg}`;

      const numero = "5571992506372";
      const url = `https://wa.me/${numero}?text=${encodeURIComponent(
        mensagem
      )}`;

      window.open(url, "_blank");
      orderForm.reset();
      pedidoSection.style.display = "none";
      document.querySelector(".hero-bg").style.display = "flex";
      itensPedido = [];
      taxaEntrega = 0;
      taxaEntregaSpan.textContent = "R$0,00";
      renderCarrinho();
    });
  }
});
