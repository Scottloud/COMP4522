// Customer UI: renders the customer table and handles add, edit, and update actions.
function renderPaymentMethodOptions() {
  document.getElementById("customerPaymentMethod").innerHTML = state.paymentMethods
    .map(
      (method) =>
        `<option value="${escapeHtml(method.code)}">${escapeHtml(method.description)}</option>`
    )
    .join("");
}

function renderCustomers() {
  const table = document.getElementById("customersTable");

  if (state.customers.length === 0) {
    table.innerHTML = `<tr><td colspan="5" class="px-5 py-8 text-center text-slate-500">No customers yet. Add one with the form.</td></tr>`;
    return;
  }

  table.innerHTML = state.customers
    .map(
      (customer) => `
        <tr class="hover:bg-slate-50">
          <td class="px-5 py-4 font-medium text-slate-950">${escapeHtml(customer.name)}</td>
          <td class="px-5 py-4 text-slate-600">
            <div>${escapeHtml(customer.phone)}</div>
            <div class="text-slate-500">${escapeHtml(customer.email)}</div>
          </td>
          <td class="px-5 py-4 text-slate-600">
            <div>${escapeHtml(getPaymentMethodDescription(customer.paymentMethod))}</div>
            <div class="text-slate-500">${escapeHtml(customer.paymentDetails)}</div>
          </td>
          <td class="px-5 py-4 text-slate-600">${escapeHtml(customer.address)}</td>
          <td class="px-5 py-4 text-right">
            <button class="mr-2 font-semibold text-indigo-600 hover:text-indigo-800" data-action="edit-customer" data-id="${customer.id}">Edit</button>
            <button class="font-semibold text-red-600 hover:text-red-800" data-action="delete-customer" data-id="${customer.id}">Delete</button>
          </td>
        </tr>
      `
    )
    .join("");
}

function clearCustomerForm() {
  document.getElementById("customerForm").reset();
  document.getElementById("customerId").value = "";
  document.getElementById("customerSubmit").textContent = "Add Customer";
}

function startNewCustomer() {
  // Reset the form so the next submit creates a new customer.
  setActiveTab("customers");
  clearCustomerForm();
  document.getElementById("customerForm").scrollIntoView({ behavior: "smooth", block: "start" });
  document.getElementById("customerName").focus();
}

function editCustomer(id) {
  // Load an existing customer into the form for editing.
  const customer = findCustomer(id);
  if (!customer) return;

  setActiveTab("customers");
  document.getElementById("customerId").value = customer.id;
  document.getElementById("customerName").value = customer.name;
  document.getElementById("customerPhone").value = customer.phone;
  document.getElementById("customerEmail").value = customer.email;
  document.getElementById("customerAddress").value = customer.address;
  document.getElementById("customerPaymentMethod").value = customer.paymentMethod;
  document.getElementById("customerPaymentDetails").value = customer.paymentDetails;
  document.getElementById("customerSubmit").textContent = "Update Customer";
}

async function saveCustomer(formEvent) {
  formEvent.preventDefault();

  const id = Number(document.getElementById("customerId").value);
  const payload = {
    name: document.getElementById("customerName").value.trim(),
    phone: document.getElementById("customerPhone").value.trim(),
    email: document.getElementById("customerEmail").value.trim(),
    address: document.getElementById("customerAddress").value.trim(),
    paymentMethod: document.getElementById("customerPaymentMethod").value,
    paymentDetails: document.getElementById("customerPaymentDetails").value.trim(),
  };

  try {
    if (id) {
      await appApi.updateRecord("customers", id, payload);
    } else {
      await appApi.createRecord("customers", payload);
    }

    clearCustomerForm();
    renderAll();
  } catch (error) {
    alert(error.message);
  }
}

function setupCustomersUI() {
  // Attach all customer-section listeners once during app startup.
  renderPaymentMethodOptions();
  document.getElementById("customerForm").addEventListener("submit", saveCustomer);
  document.getElementById("clearCustomerForm").addEventListener("click", clearCustomerForm);
  document.getElementById("newCustomerButton").addEventListener("click", startNewCustomer);
  document.getElementById("newCustomerFormButton").addEventListener("click", startNewCustomer);
}

globalThis.renderPaymentMethodOptions = renderPaymentMethodOptions;
globalThis.renderCustomers = renderCustomers;
globalThis.clearCustomerForm = clearCustomerForm;
globalThis.startNewCustomer = startNewCustomer;
globalThis.editCustomer = editCustomer;
globalThis.setupCustomersUI = setupCustomersUI;
