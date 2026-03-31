// ==================== CONFIG ====================
const API_URL = '/api/auth';

// ==================== DOM ====================
const authPage = document.getElementById('auth-page');
const dashboardPage = document.getElementById('dashboard-page');
const loginForm = document.getElementById('login-form');
const registerForm = document.getElementById('register-form');
const messageDiv = document.getElementById('message');
const tabs = document.querySelectorAll('.tab');
const logoutBtn = document.getElementById('logout-btn');

// ==================== TABS ====================
tabs.forEach(tab => {
  tab.addEventListener('click', () => {
    tabs.forEach(t => t.classList.remove('active'));
    tab.classList.add('active');

    const target = tab.dataset.tab;
    if (target === 'login') {
      loginForm.classList.remove('hidden');
      registerForm.classList.add('hidden');
    } else {
      loginForm.classList.add('hidden');
      registerForm.classList.remove('hidden');
    }
    hideMessage();
  });
});

// ==================== MESSAGES ====================
function showMessage(text, type = 'error') {
  messageDiv.textContent = text;
  messageDiv.className = `message ${type}`;
  messageDiv.classList.remove('hidden');
  if (type === 'success') {
    setTimeout(hideMessage, 3000);
  }
}

function hideMessage() {
  messageDiv.classList.add('hidden');
}

// ==================== API ====================
async function apiCall(endpoint, data) {
  const res = await fetch(`${API_URL}${endpoint}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
  return res.json();
}

// ==================== INSCRIPTION ====================
registerForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  hideMessage();

  const username = document.getElementById('reg-username').value.trim();
  const email = document.getElementById('reg-email').value.trim();
  const password = document.getElementById('reg-password').value;
  const confirm = document.getElementById('reg-confirm').value;

  if (password !== confirm) {
    return showMessage('Les mots de passe ne correspondent pas');
  }

  const btn = registerForm.querySelector('.btn');
  btn.disabled = true;
  btn.querySelector('.btn-text').textContent = 'Création...';

  try {
    const data = await apiCall('/register', { username, email, password });
    if (data.success) {
      localStorage.setItem('token', data.token);
      showMessage('Compte créé ! Redirection...', 'success');
      setTimeout(() => showDashboard(data.user), 800);
    } else {
      showMessage(data.message);
    }
  } catch (err) {
    showMessage('Erreur réseau. Réessayez.');
  } finally {
    btn.disabled = false;
    btn.querySelector('.btn-text').textContent = 'Créer mon compte';
  }
});

// ==================== CONNEXION ====================
loginForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  hideMessage();

  const email = document.getElementById('login-email').value.trim();
  const password = document.getElementById('login-password').value;

  const btn = loginForm.querySelector('.btn');
  btn.disabled = true;
  btn.querySelector('.btn-text').textContent = 'Connexion...';

  try {
    const data = await apiCall('/login', { email, password });
    if (data.success) {
      localStorage.setItem('token', data.token);
      showMessage('Connecté !', 'success');
      setTimeout(() => showDashboard(data.user), 500);
    } else {
      showMessage(data.message);
    }
  } catch (err) {
    showMessage('Erreur réseau. Réessayez.');
  } finally {
    btn.disabled = false;
    btn.querySelector('.btn-text').textContent = 'Se connecter';
  }
});

// ==================== DASHBOARD ====================
function showDashboard(user) {
  authPage.classList.add('hidden');
  dashboardPage.classList.remove('hidden');

  document.getElementById('profile-username').textContent = user.username;
  document.getElementById('profile-email').textContent = user.email;
  document.getElementById('avatar').textContent = user.username.charAt(0).toUpperCase();

  const date = new Date(user.createdAt);
  document.getElementById('profile-date').textContent = date.toLocaleDateString('fr-FR', {
    day: 'numeric', month: 'long', year: 'numeric'
  });
}

// ==================== DÉCONNEXION ====================
logoutBtn.addEventListener('click', () => {
  localStorage.removeItem('token');
  dashboardPage.classList.add('hidden');
  authPage.classList.remove('hidden');
  loginForm.reset();
  registerForm.reset();
  hideMessage();
});

// ==================== AUTO-LOGIN ====================
async function checkAuth() {
  const token = localStorage.getItem('token');
  if (!token) return;

  try {
    const res = await fetch(`${API_URL}/profile`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    const data = await res.json();
    if (data.success) {
      showDashboard(data.user);
    } else {
      localStorage.removeItem('token');
    }
  } catch (err) {
    localStorage.removeItem('token');
  }
}

// Vérifier au chargement
checkAuth();
