const ui = {
  status: document.querySelector("#status"),
  userInfo: document.querySelector("#user-info"),
  refreshButton: document.querySelector("#refresh-button"),
  productsBody: document.querySelector("#products-body"),
  emptyMessage: document.querySelector("#empty-message"),
};

const currency = new Intl.NumberFormat("pl-PL", {
  style: "currency",
  currency: "PLN",
});

const quantity = new Intl.NumberFormat("pl-PL", {
  maximumFractionDigits: 3,
});

function setStatus(message, kind = "info") {
  ui.status.textContent = message;
  ui.status.dataset.kind = kind;
}

async function api(path) {
  const response = await fetch(path, {
    credentials: "same-origin",
    cache: "no-store",
    headers: {
      Accept: "application/json",
    },
  });

  const contentType = response.headers.get("content-type") || "";

  if (!contentType.includes("application/json")) {
    throw new Error(
      "Sesja mogła wygasnąć. Odśwież stronę i zaloguj się ponownie.",
    );
  }

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || "Błąd pobierania danych.");
  }

  return data;
}

function addCell(row, value) {
  const cell = document.createElement("td");
  cell.textContent = String(value);
  row.append(cell);
}

async function loadPanel() {
  ui.refreshButton.disabled = true;
  ui.productsBody.replaceChildren();
  ui.userInfo.textContent = "";
  ui.emptyMessage.hidden = true;

  setStatus("Pobieranie danych…");

  try {
    const me = await api("/api/admin/me");
    ui.userInfo.textContent = `Zalogowano jako: ${me.email}`;

    const { products } = await api("/api/admin/products");

    for (const product of products) {
      const row = document.createElement("tr");

      const status = product.archived
        ? "Archiwum"
        : product.available
          ? "Dostępny"
          : "Niedostępny";

      addCell(row, product.name);
      addCell(row, currency.format(product.price_grosz / 100));
      addCell(row, product.unit);
      addCell(row, quantity.format(product.min_quantity));
      addCell(row, status);

      ui.productsBody.append(row);
    }

    ui.emptyMessage.hidden = products.length > 0;

    setStatus(`Połączenie z D1 działa. Liczba pozycji: ${products.length}.`);
  } catch (error) {
    console.error("Panel:", error);
    setStatus(error.message, "error");
  } finally {
    ui.refreshButton.disabled = false;
  }
}

ui.refreshButton.addEventListener("click", loadPanel);

loadPanel();
