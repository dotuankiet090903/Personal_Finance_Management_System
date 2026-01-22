/* Utilities */
function $(sel) { return document.querySelector(sel); }
function setText(id, v) { const el = document.getElementById(id); if (el) el.textContent = v; }
function requireAuth() {
  const token = localStorage.getItem("token");
  if (!token) {
    location.href = "login.html";
  }
}

function checkAuth() {
  const token = localStorage.getItem("token");
  if (token) {
    location.href = "overview.html";
  }
}

function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      // Remove data:image/jpeg;base64, prefix
      const base64 = reader.result.split(',')[1];
      resolve(base64);
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

// Data change detection cache
let lastTransactionHash = null;
let lastTransactionCount = 0;
let cachedTransactions = null;
let lastUpdateTime = 0;

/**
 * Generate a simple hash from transaction data to detect changes
 */
function generateTransactionHash(transactions) {
  if (!transactions || transactions.length === 0) {
    return 'empty';
  }

  // Create a string representation of key transaction data
  const dataString = transactions
    .map(tx => `${tx.id}-${tx.amount}-${tx.date}-${tx.type}`)
    .join('|');

  // Simple hash function (djb2)
  let hash = 5381;
  for (let i = 0; i < dataString.length; i++) {
    hash = ((hash << 5) + hash) + dataString.charCodeAt(i);
  }

  return hash.toString();
}



// Navigation Avatar Update Utility
const NavAvatar = {
  // Default avatar constant (same as in settings.js)
  DEFAULT_AVATAR: 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTAwIiBoZWlnaHQ9IjEwMCIgdmlld0JveD0iMCAwIDEwMCAxMDAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CjxyZWN0IHdpZHRoPSIxMDAiIGhlaWdodD0iMTAwIiBmaWxsPSIjRjhGQUZDIi8+CjxjaXJjbGUgY3g9IjUwIiBjeT0iNDAiIHI9IjE4IiBmaWxsPSIjQ0JENUUxIi8+CjxwYXRoIGQ9Ik0yMCA4MEMyMCA2NSAzMiA1NSA1MCA1NUM2OCA1NSA4MCA2NSA4MCA4MFYxMDBIMjBWODBaIiBmaWxsPSIjQ0JENUUxIi8+Cjwvc3ZnPg==',

  // Update navigation avatar and username
  update(user) {
    const navAvatar = document.getElementById('navAvatar');
    const navUserName = document.getElementById('navUserName');

    // Update username
    if (navUserName && user.name) {
      navUserName.textContent = user.name;
    }

    // Update avatar
    if (navAvatar) {
      if (user.avatar) {
        navAvatar.src = user.avatar;
      } else {
        navAvatar.src = this.DEFAULT_AVATAR;
      }
    }
  },

  // Fetch and update from API
  async refresh() {
    try {
      const res = await apiFetch('/api/me');
      if (res.ok) {
        const user = await res.json();
        this.update(user);
        return user;
      }
    } catch (err) {
      console.error('Error refreshing nav avatar:', err);
    }
    return null;
  }
};

// Validation Utilities
const Validator = {
  // Email validation
  isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  },

  // Username validation (3-20 chars, alphanumeric + underscore)
  isValidUsername(username) {
    const usernameRegex = /^[a-zA-Z0-9_]{3,20}$/;
    return usernameRegex.test(username);
  },

  // Password strength (8+ chars, at least one letter and one number)
  isStrongPassword(password) {
    if (password.length < 1) return false;
    return true;
  },

  // Check if string is empty or whitespace
  isEmpty(value) {
    return !value || value.trim().length === 0;
  },

  // Validate login form
  validateLogin(username, password) {
    if (this.isEmpty(username)) {
      Toast.error('Username is required');
      return false;
    }

    if (this.isEmpty(password)) {
      Toast.error('Password is required');
      return false;
    }

    if (password.length < 1) {
      Toast.error('Password must be at least 1 characters');
      return false;
    }

    return true;
  },

  // Validate register form
  validateRegister(username, email, password) {
    if (this.isEmpty(username)) {
      Toast.error('Username is required');
      return false;
    }

    if (!this.isValidUsername(username)) {
      Toast.error('Username must be 3-20 characters (letters, numbers, underscore only)');
      return false;
    }

    if (this.isEmpty(email)) {
      Toast.error('Email is required');
      return false;
    }

    if (!this.isValidEmail(email)) {
      Toast.error('Please enter a valid email address');
      return false;
    }

    if (this.isEmpty(password)) {
      Toast.error('Password is required');
      return false;
    }

    if (!this.isStrongPassword(password)) {
      Toast.error('Password must be at least 1 characters with letters and numbers');
      return false;
    }

    return true;
  }
};

// Toast Notification System
const Toast = {
  container: null,

  init() {
    // Create container if it doesn't exist
    if (!this.container) {
      this.container = document.getElementById('toastContainer');
      if (!this.container) {
        this.container = document.createElement('div');
        this.container.id = 'toastContainer';
        this.container.className = 'fixed bottom-4 right-4 z-50 flex flex-col gap-3 pointer-events-none';
        document.body.appendChild(this.container);
      }
    }
  },

  show(message, type = 'info', duration = 4000) {
    this.init();

    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;

    // Icon SVGs
    const icons = {
      success: `<svg class="toast-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>`,
      error: `<svg class="toast-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>`,
      warning: `<svg class="toast-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>`,
      info: `<svg class="toast-icon" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>`
    };

    // Titles
    const titles = {
      success: 'Success',
      error: 'Error',
      warning: 'Warning',
      info: 'Info'
    };

    toast.innerHTML = `
            ${icons[type]}
            <div class="toast-content">
                <div class="toast-title">${titles[type]}</div>
                <div class="toast-message">${message}</div>
            </div>
            <svg class="toast-close" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
            <div class="toast-progress" style="animation-duration: ${duration}ms"></div>
        `;

    // Close button handler
    const closeBtn = toast.querySelector('.toast-close');
    closeBtn.addEventListener('click', () => this.remove(toast));

    // Add to container
    this.container.appendChild(toast);

    // Auto remove after duration
    setTimeout(() => this.remove(toast), duration);
  },

  remove(toast) {
    toast.classList.add('removing');
    setTimeout(() => {
      if (toast.parentNode) {
        toast.parentNode.removeChild(toast);
      }
    }, 300); // Match animation duration
  },

  success(message, duration) {
    this.show(message, 'success', duration);
  },

  error(message, duration) {
    this.show(message, 'error', duration);
  },

  warning(message, duration) {
    this.show(message, 'warning', duration);
  },

  info(message, duration) {
    this.show(message, 'info', duration);
  }
};


// ---------------------------------------------------------------------
// Date‑range persistence helpers
// ---------------------------------------------------------------------
/**
 * Save the current start / end dates to localStorage.
 * @param {Date} start
 * @param {Date} end
 */
function saveOverviewDateRange(start, end) {
  try {
    localStorage.setItem('overviewStartDate', start.toISOString());
    localStorage.setItem('overviewEndDate', end.toISOString());
  } catch (e) {
    console.warn('Unable to persist date range:', e);
  }
}

/**
 * Load the saved date range from localStorage.
 * Returns an object { start: Date, end: Date } or null if none saved.
 */
function loadOverviewDateRange() {
  try {
    const startStr = localStorage.getItem('overviewStartDate');
    const endStr = localStorage.getItem('overviewEndDate');
    if (startStr && endStr) {
      return {
        start: new Date(startStr),
        end: new Date(endStr)
      };
    }
  } catch (e) {
    console.warn('Unable to read persisted date range:', e);
  }
  return null;
}

function removeOverviewDateRange() {
  try {
    localStorage.removeItem('overviewStartDate');
    localStorage.removeItem('overviewEndDate');
  } catch (e) {
    console.warn('Unable to remove persisted date range:', e);
  }
}

/**
 * Centralized API fetch function with automatic auth handling
 * @param {string} url - API endpoint URL
 * @param {object} options - Fetch options (method, body, etc.)
 * @returns {Promise<Response>} - Fetch response
 */
async function apiFetch(url, options = {}) {
  const token = localStorage.getItem("token");

  // If no token, redirect to login
  if (!token) {
    location.href = "login.html";
    throw new Error("No authentication token");
  }

  // Merge default headers with provided headers
  const headers = {
    'Authorization': `Bearer ${token}`,
    ...options.headers
  };

  // Make the fetch request
  const response = await fetch(url, {
    ...options,
    headers
  });

  // Check for unauthorized (401) response
  if (response.status === 401) {
    console.error('Unauthorized (401). Token might be expired.');
    localStorage.removeItem('token');
    localStorage.removeItem('userName');
    location.href = "login.html";
    throw new Error("Unauthorized - redirecting to login");
  }

  return response;
}

/* Login */
function initLogin() {
  const btnLogin = document.getElementById("btnLogin");
  const msg = document.getElementById("loginMsg");

  btnLogin.addEventListener("click", async () => {
    const u = document.getElementById("username").value.trim();
    const p = document.getElementById("password").value.trim();

    msg.textContent = "";
    msg.className = "note";

    if (!Validator.validateLogin(u, p)) {
      return;
    }

    try {
      // Prepare form data for OAuth2PasswordRequestForm
      const formData = new URLSearchParams();
      formData.append("username", u);
      formData.append("password", p);

      const res = await fetch(`http://127.0.0.1:8000/api/token`, {
        method: "POST",
        body: formData,
        headers: { "Content-Type": "application/x-www-form-urlencoded" }
      });

      if (!res.ok) {
        const errText = await res.text();
        Toast.error(JSON.parse(errText).detail || 'Login failed');
        return;
      }

      const data = await res.json();
      // Save access token in localStorage
      localStorage.setItem("token", data.access_token);
      localStorage.setItem("userName", u); // store username for display
      location.href = "overview.html";

    } catch (err) {
      Toast.error(err.message || "Login failed");
    }
  });
}





