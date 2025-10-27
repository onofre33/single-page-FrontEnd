
// Array global para armazenar os itens do carrinho
let cartItems = [];

// Função helper para formatar moeda
function formatCurrency(value) {
  return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

// Função helper para converter string (R$ 12,00) para número (12.00)
function parseCurrency(text) {
  return parseFloat(text.replace("R$ ", "").replace(".", "").replace(",", "."));
}

document.addEventListener('DOMContentLoaded', function () {

  // --- SELETORES GERAIS ---
  const modalContainer = document.getElementById('produto-modal');
  const cartSidebar = document.getElementById('cart-sidebar');
  const cartItemsContainer = document.getElementById('cart-items-container');
  const cartTotalElement = document.getElementById('cart-total-price');
  const cartCountElement = document.getElementById('cart-count');

  // --- LÓGICA DAS ABAS ---
  const tabLinks = document.querySelectorAll('.tab-link');
  const tabPanes = document.querySelectorAll('.tab-pane');

  tabLinks.forEach(function (link) {
    link.addEventListener('click', function () {
      const targetId = link.getAttribute('data-target');

      tabLinks.forEach(innerLink => innerLink.classList.remove('active'));
      tabPanes.forEach(pane => pane.classList.remove('active'));

      link.classList.add('active');
      document.getElementById(targetId).classList.add('active');
    });
  });

  // --- LÓGICA DO MODAL (abrir e preencher) ---
  const todosOsProdutos = document.querySelectorAll('.item-menu');
  const modalImg = document.getElementById('modal-img');
  const modalTitle = document.getElementById('modal-title');
  const modalDesc = document.getElementById('modal-desc');
  const modalPrice = document.getElementById('modal-price');
  const modalQtdInput = document.getElementById('modal-qtd');
  const modalSpecsInput = document.getElementById('modal-specs');

  todosOsProdutos.forEach(function (produto) {
    produto.addEventListener('click', function () {
      // Pega as informações do card clicado
      const img = produto.querySelector('img').src;
      const title = produto.querySelector('h4').textContent;
      const desc = produto.querySelector('p').textContent;
      const price = produto.querySelector('.price').textContent;

      // Preenche o Modal
      modalImg.src = img;
      modalTitle.textContent = title;
      modalDesc.textContent = desc;
      modalPrice.textContent = price;

      // Reseta os campos do formulário
      modalQtdInput.value = 1;
      modalSpecsInput.value = '';

      // Mostra o Modal
      modalContainer.classList.add('visible');
    });
  });

  // --- LÓGICA DE FECHAR O MODAL ---
  const modalCloseBtn = document.getElementById('modal-close-btn');

  function fecharModal() {
    modalContainer.classList.remove('visible');
  }

  modalCloseBtn.addEventListener('click', fecharModal);
  modalContainer.addEventListener('click', function (event) {
    if (event.target === modalContainer) {
      fecharModal();
    }
  });

  // --- LÓGICA DOS BOTÕES DE QUANTIDADE (MODAL) ---
  const qtdPlus = document.getElementById('qtd-plus');
  const qtdMinus = document.getElementById('qtd-minus');

  qtdPlus.addEventListener('click', function () {
    modalQtdInput.value = parseInt(modalQtdInput.value) + 1;
  });

  qtdMinus.addEventListener('click', function () {
    let currentValue = parseInt(modalQtdInput.value);
    if (currentValue > 1) {
      modalQtdInput.value = currentValue - 1;
    }
  });



  // --- LÓGICA DO CARRINHO DE COMPRAS ---

  // --- FUNÇÃO: Renderizar o Carrinho ---
  // (Lê o array 'cartItems' e constrói o HTML)
  function renderCart() {
    // 1. Limpa o carrinho atual
    cartItemsContainer.innerHTML = '';

    let total = 0;

    // 2. Se o carrinho estiver vazio, mostra mensagem
    if (cartItems.length === 0) {
      cartItemsContainer.innerHTML = '<p style="padding: 1rem; text-align: center;">Seu carrinho está vazio.</p>';
      cartTotalElement.textContent = formatCurrency(0);
      cartCountElement.textContent = '0';
      return;
    }

    // 3. Loop para criar e adicionar cada item
    cartItems.forEach(function (item) {
      const itemTotal = item.price * item.quantity;
      total += itemTotal;

      const itemHtml = `
        <div class="cart-item" data-id="${item.id}">
          <img src="${item.image}" alt="${item.title}">
          <div class="cart-item-info">
            <h4>${item.title}</h4>
            <span class="cart-item-price">${formatCurrency(item.price)} (Total: ${formatCurrency(itemTotal)})</span>
            <p class="cart-item-specs">${item.specs || 'Sem especificações'}</p>
            
            <div class="cart-quantity-control">
              <button class="cart-qtd-minus" data-id="${item.id}">-</button>
              <span>${item.quantity}</span>
              <button class="cart-qtd-plus" data-id="${item.id}">+</button>
            </div>
          </div>
          <button class="cart-item-delete" data-id="${item.id}">&times;</button>
        </div>
      `;
      cartItemsContainer.innerHTML += itemHtml;
    });

    // 4. Atualiza o total e a contagem
    cartTotalElement.textContent = formatCurrency(total);
    cartCountElement.textContent = cartItems.length;
  }

  // --- FUNÇÃO: Adicionar item ao Carrinho ---
  function addToCart() {
    // 1. Pega os dados do modal
    const id = Date.now(); // ID único para o item
    const title = modalTitle.textContent;
    const price = parseCurrency(modalPrice.textContent);
    const quantity = parseInt(modalQtdInput.value);
    const specs = modalSpecsInput.value;
    const image = modalImg.src;

    // 2. Cria o objeto do item
    const newItem = { id, title, price, quantity, specs, image };

    // 3. Adiciona o item ao array
    cartItems.push(newItem);

    // 4. Atualiza o HTML do carrinho
    renderCart();

    // 5. Fecha o modal e abre o carrinho
    fecharModal();
    cartSidebar.classList.add('visible');
  }

  // --- FUNÇÃO: Abrir/Fechar a Sidebar do Carrinho ---
  const cartToggleBtn = document.getElementById('cart-toggle-btn');
  const cartCloseBtn = document.getElementById('cart-close-btn');

  function toggleCart() {
    cartSidebar.classList.toggle('visible');
  }

  cartToggleBtn.addEventListener('click', function (e) {
    e.preventDefault(); // Impede o link '#' de pular a página
    toggleCart();
  });
  cartCloseBtn.addEventListener('click', toggleCart);


  // --- FUNÇÃO: Lidar com cliques DENTRO do carrinho (deletar, qtd) ---
  cartItemsContainer.addEventListener('click', function (event) {
    const target = event.target;
    const itemID = target.dataset.id;
    if (!itemID) return; // Sai se não clicou em um botão com data-id

    // Encontra o item no array
    const item = cartItems.find(i => i.id == itemID);

    if (target.classList.contains('cart-item-delete')) {
      // Filtra o array, removendo o item
      cartItems = cartItems.filter(i => i.id != itemID);
    }

    if (target.classList.contains('cart-qtd-plus')) {
      item.quantity++;
    }

    if (target.classList.contains('cart-qtd-minus')) {
      if (item.quantity > 1) {
        item.quantity--;
      } else {
        // Se chegar a 0, remove o item
        cartItems = cartItems.filter(i => i.id != itemID);
      }
    }

    // Atualiza o HTML do carrinho após qualquer mudança
    renderCart();
  });

  // --- Adiciona o evento ao botão "Adicionar ao Carrinho" do MODAL ---
  const modalAddButton = document.querySelector('.modal-add-btn');
  modalAddButton.addEventListener('click', addToCart);

  // Renderiza o carrinho uma vez no início (para mostrar "carrinho vazio")
  renderCart();

});