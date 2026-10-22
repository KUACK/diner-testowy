const ui = {
  status: document.querySelector("#status"),
  loginSection: document.querySelector("#login-section"),
  panelSection: document.querySelector("#panel-section"),
  loginForm: document.querySelector("#login-form"),
  loginButton: document.querySelector("#login-button"),
  logoutButton: document.querySelector("#logout-button"),
  refreshButton: document.querySelector("#refresh-button"),
  email: document.querySelector("#email"),
  password: document.querySelector("#password"),
  userInfo: document.querySelector("#user-info"),
  productsBody: document.querySelector("#products-body"),
  emptyMessage: document.querySelector("#empty-message"),
};

let db;

function setStatus(message, kind = "info") {
  ui.status.textContent = message;
  ui.status.dataset.kind = kind;
}

function showLogin() {
  ui.loginSection.hidden = false;
  ui.panelSection.hidden = true;
  ui.logoutButton.hidden = true;
  ui.productsBody.replaceChildren();
  ui.userInfo.textContent = "";
}

function showPanel(staff) {
  ui.loginSection.hidden = true;
  ui.panelSection.hidden = false;
  ui.logoutButton.hidden = false;

  const roleName = staff.role === "admin" ? "administrator" : "pracownik";

  ui.userInfo.textContent = `${staff.display_name} — ${roleName}`;
}

function addCell(row, value) {
  const cell = document.createElement("td");
  cell.textContent = String(value);
  row.append(cell);
}

async function loadProducts() {
  ui.refreshButton.disabled = true;
  ui.productsBody.replaceChildren();
  ui.emptyMessage.hidden = true;

  setStatus("Pobieranie produktów…");

  try {
    const { data, error } = await db
      .from("products")
      .select("id, name, price_pln, unit, min_quantity, available, archived")
      .order("name");

    if (error) throw error;

    const currency = new Intl.NumberFormat("pl-PL", {
      style: "currency",
      currency: "PLN",
    });

    const quantity = new Intl.NumberFormat("pl-PL", {
      maximumFractionDigits: 3,
    });

    for (const product of data) {
      const row = document.createElement("tr");

      const productStatus = product.archived
        ? "Archiwum"
        : product.available
          ? "Dostępny"
          : "Niedostępny";

      addCell(row, product.name);
      addCell(row, currency.format(Number(product.price_pln)));
      addCell(row, product.unit);
      addCell(row, quantity.format(Number(product.min_quantity)));
      addCell(row, productStatus);

      ui.productsBody.append(row);
    }

    ui.emptyMessage.hidden = data.length > 0;
    setStatus(`Połączenie działa. Liczba pozycji: ${data.length}.`);
  } catch (error) {
    console.error("Pobieranie produktów:", error);
    setStatus(
      "Nie udało się pobrać produktów. Sprawdź połączenie i reguły dostępu.",
      "error",
    );
  } finally {
    ui.refreshButton.disabled = false;
  }
}

async function checkAccess() {
  ui.loginSection.hidden = true;
  ui.panelSection.hidden = true;
  ui.logoutButton.hidden = true;
  ui.productsBody.replaceChildren();

  setStatus("Sprawdzanie dostępu…");

  try {
    const {
      data: { user },
      error: userError,
    } = await db.auth.getUser();

    if (userError || !user) {
      showLogin();
      setStatus("Zaloguj się, aby otworzyć panel.");
      return;
    }

    const { data: staff, error: staffError } = await db
      .from("staff_members")
      .select("display_name, role, active")
      .eq("user_id", user.id)
      .maybeSingle();

    if (staffError) throw staffError;

    if (!staff || !staff.active) {
      await db.auth.signOut({ scope: "local" });
      showLogin();

      setStatus(
        "To konto nie ma aktywnego dostępu do panelu obsługi.",
        "error",
      );
      return;
    }

    showPanel(staff);
    await loadProducts();
  } catch (error) {
    console.error("Sprawdzanie dostępu:", error);
    showLogin();

    setStatus(
      "Nie udało się sprawdzić uprawnień. Odśwież stronę lub spróbuj ponownie.",
      "error",
    );
  }
}

ui.loginForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  ui.loginButton.disabled = true;
  setStatus("Logowanie…");

  try {
    const { error } = await db.auth.signInWithPassword({
      email: ui.email.value.trim(),
      password: ui.password.value,
    });

    if (error) throw error;

    ui.password.value = "";
    await checkAccess();
  } catch (error) {
    console.error("Logowanie:", error);

    setStatus(
      "Nie udało się zalogować. Sprawdź e-mail, hasło i potwierdzenie konta.",
      "error",
    );
  } finally {
    ui.loginButton.disabled = false;
  }
});

ui.logoutButton.addEventListener("click", async () => {
  ui.logoutButton.disabled = true;

  try {
    const { error } = await db.auth.signOut({
      scope: "local",
    });

    if (error) throw error;

    showLogin();
    setStatus("Wylogowano.");
  } catch (error) {
    console.error("Wylogowanie:", error);
    setStatus("Nie udało się wylogować. Spróbuj ponownie.", "error");
  } finally {
    ui.logoutButton.disabled = false;
  }
});

ui.refreshButton.addEventListener("click", checkAccess);

async function start() {
  try {
    if (!window.supabase || !window.DINER_CONFIG) {
      throw new Error("Nie załadowano biblioteki lub konfiguracji.");
    }

    db = window.supabase.createClient(
      window.DINER_CONFIG.supabaseUrl,
      window.DINER_CONFIG.supabasePublishableKey,
    );

    await checkAccess();
  } catch (error) {
    console.error("Uruchomienie panelu:", error);

    setStatus(
      "Nie udało się uruchomić panelu. Sprawdź pliki i dostęp do biblioteki Supabase.",
      "error",
    );
  }
}

start();
