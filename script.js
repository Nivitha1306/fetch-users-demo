const API_URL = 'https://jsonplaceholder.typicode.com/users';
let allUsers = [];

const usersEl = document.getElementById('users');
const statusEl = document.getElementById('status');
const reloadBtn = document.getElementById('reloadBtn');
const netStatus = document.getElementById('netStatus');
const searchInput = document.getElementById('searchInput');
const sortSelect = document.getElementById('sortSelect');
const themeToggle = document.getElementById('themeToggle');
const loader = document.getElementById('loader');

// Network badge update
function setNetworkBadge() {
  if (navigator.onLine) {
    netStatus.textContent = 'Online';
    netStatus.className = 'badge badge--ok';
  } else {
    netStatus.textContent = 'Offline';
    netStatus.className = 'badge badge--off';
  }
}
window.addEventListener('online', setNetworkBadge);
window.addEventListener('offline', setNetworkBadge);
setNetworkBadge();

// Theme toggle
themeToggle.addEventListener('click', () => {
  document.body.classList.toggle('dark');
  themeToggle.textContent = document.body.classList.contains('dark') ? '☀️' : '🌙';
});

// Create element helper
function el(tag, className, text) {
  const n = document.createElement(tag);
  if (className) n.className = className;
  if (text) n.textContent = text;
  return n;
}

// Render user cards
function renderUsers(users) {
  usersEl.innerHTML = '';
  if (!users.length) {
    usersEl.appendChild(el('p', '', 'No users found.'));
    return;
  }

  users.forEach(u => {
    const card = el('div', 'card');
    card.innerHTML = `
      <img src="https://i.pravatar.cc/150?u=${u.id}" alt="${u.name}">
      <h3>${u.name}</h3>
      <p>✉️ <a href="mailto:${u.email}">${u.email}</a></p>
      <div class="card-details">
        <p>📍 ${u.address.street}, ${u.address.city}</p>
        <p>🏢 ${u.company.name}</p>
        <p>📞 ${u.phone}</p>
        <p>🔗 ${u.website}</p>
      </div>
    `;
    card.addEventListener('click', () => card.classList.toggle('open'));
    usersEl.appendChild(card);
  });
}

// Fetch users
async function loadUsers() {
  reloadBtn.disabled = true;
  loader.style.display = 'block';
  statusEl.textContent = 'Loading users...';

  try {
    const res = await fetch(API_URL);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    allUsers = await res.json();
    renderUsers(allUsers);
    statusEl.textContent = `Loaded ${allUsers.length} users`;
  } catch (err) {
    statusEl.textContent = navigator.onLine
      ? `Error: ${err.message}`
      : `Offline: Cannot fetch data.`;
    const retryBtn = el('button', 'btn', 'Retry');
    retryBtn.addEventListener('click', loadUsers);
    usersEl.innerHTML = '';
    usersEl.appendChild(retryBtn);
  } finally {
    loader.style.display = 'none';
    reloadBtn.disabled = false;
  }
}

// Search + Sort
function filterAndSort() {
  let filtered = allUsers.filter(u =>
    u.name.toLowerCase().includes(searchInput.value.toLowerCase()) ||
    u.email.toLowerCase().includes(searchInput.value.toLowerCase())
  );

  if (sortSelect.value === 'name') {
    filtered.sort((a, b) => a.name.localeCompare(b.name));
  } else if (sortSelect.value === 'city') {
    filtered.sort((a, b) => a.address.city.localeCompare(b.address.city));
  }

  renderUsers(filtered);
}

searchInput.addEventListener('input', filterAndSort);
sortSelect.addEventListener('change', filterAndSort);
reloadBtn.addEventListener('click', loadUsers);

loadUsers();
