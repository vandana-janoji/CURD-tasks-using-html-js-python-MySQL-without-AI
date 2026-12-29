const form = document.querySelector("#user-form-element");
const formTitle = document.querySelector("#form-title");
const userIdInput = document.querySelector("#user-id");
const firstNameInput = document.querySelector("#firstname");
const lastNameInput = document.querySelector("#lastname");
const emailInput = document.querySelector("#emailId");
const passwordInput = document.querySelector("#password");
const passwordHint = document.querySelector("#password-hint");
const submitButton = document.querySelector("#submit-button");
const cancelButton = document.querySelector("#cancel-edit");
const formError = document.querySelector("#form-error");
const pageMessage = document.querySelector("#page-message");
const usersList = document.querySelector("#users-list");
const userCount = document.querySelector("#user-count");
const emptyState = document.querySelector("#empty-state");
const searchInput = document.querySelector("#search");

let users = [];

function showMessage(element, text, isError = false) {
  element.textContent = text;
  element.classList.toggle("message-error", isError);
  element.classList.toggle("message-success", !isError);
  element.hidden = false;
}

function clearMessage(element) {
  element.textContent = "";
  element.hidden = true;
}

function showPreviewNotice() {
  pageMessage.replaceChildren(
    document.createTextNode("Static preview only. Start FastAPI, then open ")
  );
  const link = document.createElement("a");
  link.href = "http://127.0.0.1:8000/";
  link.textContent = "the working app";
  pageMessage.append(link, document.createTextNode(" to use CRUD."));
  pageMessage.className = "message message-info";
  pageMessage.hidden = false;
}

async function request(path, options = {}) {
  if (window.location.protocol === "file:") {
    throw new Error(
      "This is a static preview. Start FastAPI and open http://127.0.0.1:8000/ to use CRUD."
    );
  }

  let response;
  try {
    response = await fetch(path, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...options.headers,
      },
    });
  } catch (error) {
    if (error instanceof TypeError) {
      throw new Error(
        "Cannot reach the API. Start FastAPI and open this page at http://127.0.0.1:8000/."
      );
    }
    throw error;
  }

  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new Error(body.detail || `Request failed (${response.status}).`);
  }
  return response.status === 204 ? null : response.json();
}

function renderUsers() {
  const query = searchInput.value.trim().toLowerCase();
  const filteredUsers = users.filter((user) =>
    `${user.firstname} ${user.lastname} ${user.emailId}`.toLowerCase().includes(query)
  );

  userCount.textContent = String(users.length);
  usersList.replaceChildren();
  emptyState.hidden = filteredUsers.length > 0;

  if (users.length > 0 && filteredUsers.length === 0) {
    emptyState.querySelector("h3").textContent = "No matching users";
    emptyState.querySelector("p").textContent = "Try another name or email address.";
    emptyState.querySelector("a").hidden = true;
  } else {
    emptyState.querySelector("h3").textContent = "No users yet";
    emptyState.querySelector("p").textContent = "Add your first user with the form above.";
    emptyState.querySelector("a").hidden = false;
  }

  for (const user of filteredUsers) {
    const row = document.createElement("tr");
    const nameCell = document.createElement("td");
    const name = document.createElement("span");
    const avatar = document.createElement("span");
    const emailCell = document.createElement("td");
    const actionsCell = document.createElement("td");
    const actions = document.createElement("div");

    name.className = "user-name";
    avatar.className = "avatar";
    avatar.textContent = `${user.firstname[0] || ""}${user.lastname[0] || ""}`;
    name.append(avatar, document.createTextNode(`${user.firstname} ${user.lastname}`));
    nameCell.append(name);
    emailCell.textContent = user.emailId;
    actions.className = "row-actions";
    actionsCell.append(actions);
    actionsCell.className = "actions-heading";
    actions.append(
      makeActionButton("Edit", "edit", user.id),
      makeActionButton("Delete", "delete", user.id)
    );
    row.append(nameCell, emailCell, actionsCell);
    usersList.append(row);
  }
}

function makeActionButton(label, action, id) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = `icon-button${action === "delete" ? " delete" : ""}`;
  button.dataset.action = action;
  button.dataset.id = String(id);
  button.setAttribute("aria-label", `${label} user`);
  button.title = label;
  button.innerHTML = action === "edit"
    ? '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M12 20h9"></path><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4Z"></path></svg>'
    : '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M3 6h18"></path><path d="M8 6V4h8v2"></path><path d="m19 6-1 14H6L5 6"></path><path d="M10 11v5M14 11v5"></path></svg>';
  return button;
}

async function loadUsers() {
  if (window.location.protocol === "file:") {
    showPreviewNotice();
    return false;
  }

  try {
    users = await request("/api/users");
    renderUsers();
    clearMessage(pageMessage);
    return true;
  } catch (error) {
    showMessage(pageMessage, error.message, true);
    emptyState.hidden = true;
    return false;
  }
}

function resetForm() {
  form.reset();
  userIdInput.value = "";
  formTitle.textContent = "Add a user";
  submitButton.innerHTML = 'Add user <span aria-hidden="true">→</span>';
  passwordInput.required = true;
  passwordInput.placeholder = "Enter a password";
  passwordHint.textContent = "At least 8 characters";
  cancelButton.hidden = true;
  clearMessage(formError);
}

function startEditing(user) {
  userIdInput.value = String(user.id);
  firstNameInput.value = user.firstname;
  lastNameInput.value = user.lastname;
  emailInput.value = user.emailId;
  passwordInput.value = "";
  passwordInput.required = false;
  passwordInput.placeholder = "Leave blank to keep current password";
  passwordHint.textContent = "Leave blank to keep current password";
  formTitle.textContent = "Edit user";
  submitButton.innerHTML = 'Save changes <span aria-hidden="true">→</span>';
  cancelButton.hidden = false;
  clearMessage(formError);
  document.querySelector("#user-form").scrollIntoView({ behavior: "smooth" });
  firstNameInput.focus({ preventScroll: true });
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (window.location.protocol === "file:") {
    clearMessage(formError);
    showPreviewNotice();
    return;
  }

  clearMessage(formError);
  submitButton.disabled = true;

  const user = {
    firstname: firstNameInput.value.trim(),
    lastname: lastNameInput.value.trim(),
    emailId: emailInput.value.trim(),
  };
  if (passwordInput.value) user.password = passwordInput.value;

  const id = userIdInput.value;
  try {
    await request(id ? `/api/users/${id}` : "/api/users", {
      method: id ? "PUT" : "POST",
      body: JSON.stringify(user),
    });
    resetForm();
    if (await loadUsers()) {
      showMessage(pageMessage, id ? "User updated." : "User added.");
    }
  } catch (error) {
    showMessage(formError, error.message, true);
  } finally {
    submitButton.disabled = false;
  }
});

usersList.addEventListener("click", async (event) => {
  const button = event.target.closest("button[data-action]");
  if (!button) return;

  const id = Number(button.dataset.id);
  const user = users.find((item) => item.id === id);
  if (!user) return;

  if (button.dataset.action === "edit") {
    startEditing(user);
    return;
  }

  if (!window.confirm(`Delete ${user.firstname} ${user.lastname}? This cannot be undone.`)) {
    return;
  }

  try {
    await request(`/api/users/${id}`, { method: "DELETE" });
    if (userIdInput.value === String(id)) resetForm();
    if (await loadUsers()) {
      showMessage(pageMessage, "User deleted.");
    }
  } catch (error) {
    showMessage(pageMessage, error.message, true);
  }
});

cancelButton.addEventListener("click", resetForm);
searchInput.addEventListener("input", renderUsers);
loadUsers();
