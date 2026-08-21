// scripts.js
// Loja Online - Nightfall Echoes
// Carrega o catálogo via fetch/AJAX a partir de data/catalog.json

let catalogData = { categories: [], products: [] };

const productListEl = document.getElementById("product-list");
const categoryFilterEl = document.getElementById("category-filter");
const errorMessageEl = document.getElementById("error-message");
const totalResultEl = document.getElementById("total-result");
const calculateBtn = document.getElementById("calculate-btn");

const lightboxOverlay = document.getElementById("lightbox-overlay");
const lightboxImage = document.getElementById("lightbox-image");
const lightboxName = document.getElementById("lightbox-name");
const lightboxDescription = document.getElementById("lightbox-description");
const lightboxPrice = document.getElementById("lightbox-price");
const lightboxClose = document.getElementById("lightbox-close");

// ----- Carregamento do catálogo (AJAX / fetch) -----
function loadCatalog() {
  fetch("catalogo/catalog.json")
    .then((response) => {
      if (!response.ok) {
        throw new Error("Erro HTTP: " + response.status);
      }
      return response.json();
    })
    .then((data) => {
      catalogData = data;
      errorMessageEl.hidden = true;
      populateCategoryFilter(data.categories);
      renderProducts(data.products);
    })
    .catch((error) => {
      console.error("Falha ao carregar o catálogo:", error);
      errorMessageEl.hidden = false;
    });
}

// ----- Preencher o dropdown de categorias -----
function populateCategoryFilter(categories) {
  categoryFilterEl.innerHTML = '<option value="">Todas as Categorias</option>';
  categories.forEach((category) => {
    const option = document.createElement("option");
    option.value = category.id;
    option.textContent = category.name;
    categoryFilterEl.appendChild(option);
  });
}

// ----- Renderizar os produtos na página -----
function renderProducts(products) {
  productListEl.innerHTML = "";

  if (products.length === 0) {
    productListEl.innerHTML = "<p>Não existem produtos nesta categoria.</p>";
    return;
  }

  products.forEach((product) => {
    const card = document.createElement("div");
    card.className = "product-card";
    card.dataset.productId = product.id;

    const categoryName = getCategoryName(product.category);

    card.innerHTML = `
            <img src="${product.image}" alt="${product.name}" onerror="this.src='https://placehold.co/300x180/2a2a2a/e63946?text=Sem+Imagem'">
            <div class="product-info">
                <span class="category-tag">${categoryName}</span>
                <h3>${product.name}</h3>
                <p class="price">${parseFloat(product.price).toFixed(2)} €</p>
                <button type="button" class="ver-detalhes-btn" data-id="${product.id}">Ver Detalhes</button>
                <div class="qty-row">
                    <label for="qty-${product.id}">Qtd.:</label>
                    <input type="number" id="qty-${product.id}" min="0" value="0" data-price="${product.price}">
                </div>
            </div>
        `;

    productListEl.appendChild(card);
  });

  // Associar eventos aos botões "Ver Detalhes" criados dinamicamente
  document.querySelectorAll(".ver-detalhes-btn").forEach((btn) => {
    btn.addEventListener("click", () => openLightbox(btn.dataset.id));
  });
}

function getCategoryName(categoryId) {
  const found = catalogData.categories.find((c) => c.id === categoryId);
  return found ? found.name : categoryId;
}

// ----- Filtro por categoria -----
categoryFilterEl.addEventListener("change", () => {
  const selected = categoryFilterEl.value;
  const filtered = selected
    ? catalogData.products.filter((p) => p.category === selected)
    : catalogData.products;
  renderProducts(filtered);
});

// ----- Lightbox -----
function openLightbox(productId) {
  const product = catalogData.products.find((p) => p.id === productId);
  if (!product) return;

  lightboxImage.src = product.image;
  lightboxImage.onerror = () => {
    lightboxImage.src =
      "https://placehold.co/400x220/2a2a2a/e63946?text=Sem+Imagem";
  };
  lightboxName.textContent = product.name;
  lightboxDescription.textContent = product.description;
  lightboxPrice.textContent = parseFloat(product.price).toFixed(2) + " €";

lightboxOverlay.classList.add("active");
}

function closeLightbox() {
 lightboxOverlay.classList.remove("active");
}

lightboxClose.addEventListener("click", closeLightbox);
lightboxOverlay.addEventListener("click", (event) => {
  if (event.target === lightboxOverlay) {
    closeLightbox();
  }
});

// ----- Calculadora de valor total -----
calculateBtn.addEventListener("click", () => {
  const qtyInputs = document.querySelectorAll(
    '#product-list input[type="number"]',
  );
  let total = 0;

  qtyInputs.forEach((input) => {
    const qty = parseInt(input.value, 10) || 0;
    const price = parseFloat(input.dataset.price) || 0;
    total += qty * price;
  });

  totalResultEl.textContent = "Total: " + total.toFixed(2) + " €";
});

// ----- Inicialização -----
document.addEventListener("DOMContentLoaded", loadCatalog);
