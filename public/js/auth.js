// ============================================
// Auth — Login & Registration Logic
// ============================================

const API = '/api/auth';

// Redirect if already logged in
(function checkAuth() {
  const token = localStorage.getItem('token');
  const isAuthPage =
    window.location.pathname === '/' ||
    window.location.pathname === '/index.html' ||
    window.location.pathname === '/register.html';

  if (token && isAuthPage) {
    window.location.href = '/dashboard.html';
  }
})();

// --- Login ---
const loginForm = document.getElementById('login-form');
if (loginForm) {
  const alert = document.getElementById('login-alert');
  const btn = document.getElementById('login-btn');

  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    alert.textContent = '';

    const email = document.getElementById('login-email').value.trim();
    const password = document.getElementById('login-password').value;

    // Validation
    if (!email || !password) {
      alert.textContent = 'Please fill in all fields.';
      return;
    }

    if (!/^\S+@\S+\.\S+$/.test(email)) {
      alert.textContent = 'Please enter a valid email address.';
      return;
    }

    btn.disabled = true;
    btn.textContent = 'Signing in...';

    try {
      const res = await fetch(`${API}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || 'Login failed');
      }

      localStorage.setItem('token', data.token);
      localStorage.setItem('student', JSON.stringify(data.student));
      window.location.href = '/dashboard.html';
    } catch (err) {
      alert.textContent = err.message;
      btn.disabled = false;
      btn.textContent = 'Sign In';
    }
  });
}

// --- Registration ---
const registerForm = document.getElementById('register-form');
if (registerForm) {
  const alert = document.getElementById('register-alert');
  const btn = document.getElementById('register-btn');

  registerForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    alert.textContent = '';

    const name = document.getElementById('reg-name').value.trim();
    const email = document.getElementById('reg-email').value.trim();
    const password = document.getElementById('reg-password').value;
    const confirmPassword = document.getElementById('reg-confirm').value;
    const phone = document.getElementById('reg-phone').value.trim();
    const department = document.getElementById('reg-department').value;

    // Validation
    if (!name || !email || !password || !confirmPassword || !department) {
      alert.textContent = 'Please fill in all required fields.';
      return;
    }

    if (name.length < 2) {
      alert.textContent = 'Name must be at least 2 characters.';
      return;
    }

    if (!/^\S+@\S+\.\S+$/.test(email)) {
      alert.textContent = 'Please enter a valid email address.';
      return;
    }

    if (password.length < 6) {
      alert.textContent = 'Password must be at least 6 characters.';
      return;
    }

    if (password !== confirmPassword) {
      alert.textContent = 'Passwords do not match.';
      return;
    }

    btn.disabled = true;
    btn.textContent = 'Creating account...';

    try {
      const res = await fetch(`${API}/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password, phone, department }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || 'Registration failed');
      }

      localStorage.setItem('token', data.token);
      localStorage.setItem('student', JSON.stringify(data.student));
      window.location.href = '/dashboard.html';
    } catch (err) {
      alert.textContent = err.message;
      btn.disabled = false;
      btn.textContent = 'Create Account';
    }
  });
}
