// Base URL for API calls
const API_URL = '/api';

// --- Toast System ---
function showToast(message, type = 'success') {
    let container = document.getElementById('toast-container');
    if (!container) {
        container = document.createElement('div');
        container.id = 'toast-container';
        document.body.appendChild(container);
    }

    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.textContent = message;

    container.appendChild(toast);

    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translateX(100%)';
        toast.style.marginBottom = '-40px';
        toast.style.transition = 'all 0.3s ease';
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

// --- Theme Toggle ---
function toggleTheme(e) {
    if(e) e.preventDefault();
    const current = document.documentElement.getAttribute('data-theme') || 'dark';
    const next = current === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem('theme', next);
    updateThemeIcon();
}

function initTheme() {
    const saved = localStorage.getItem('theme');
    if (saved) {
        document.documentElement.setAttribute('data-theme', saved);
    } else {
        document.documentElement.setAttribute('data-theme', 'dark'); // Default to dark mode
    }
    updateThemeIcon();
}

function updateThemeIcon() {
    const btn = document.getElementById('theme-toggle');
    if(btn) {
        const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
        btn.innerHTML = isDark ? '☀️' : '🌙';
    }
}

// Initialize on load
document.addEventListener('DOMContentLoaded', () => {
    initTheme();
    
    const themeBtn = document.getElementById('theme-toggle');
    if(themeBtn) themeBtn.addEventListener('click', toggleTheme);

    setupNavbar();
});

function setupNavbar() {
    const authLink = document.getElementById('nav-auth');
    if(!authLink) return;

    const token = localStorage.getItem('token');
    if (token) {
        authLink.textContent = 'Dashboard';
        authLink.href = '/dashboard.html';
        
        // Add logout link
        const navLinks = authLink.parentNode;
        const logoutBtn = document.createElement('a');
        logoutBtn.href = '#';
        logoutBtn.textContent = 'Logout';
        logoutBtn.addEventListener('click', (e) => {
            e.preventDefault();
            localStorage.removeItem('token');
            localStorage.removeItem('role');
            showToast('Logged out successfully', 'info');
            setTimeout(() => window.location.href = '/', 1000);
        });
        navLinks.appendChild(logoutBtn);
        
        // If admin, add admin panel link
        const role = localStorage.getItem('role');
        if (role === 'admin') {
            const adminBtn = document.createElement('a');
            adminBtn.href = '/admin.html';
            adminBtn.textContent = 'Admin Panel';
            navLinks.insertBefore(adminBtn, authLink);
        }
    } else {
        authLink.textContent = 'Login';
        authLink.href = '/login.html';
    }
}

// Utility to copy to clipboard
function copyToClipboard(text) {
    navigator.clipboard.writeText(text).then(() => {
        showToast('Copied to clipboard!', 'success');
    }).catch(err => {
        showToast('Failed to copy', 'error');
    });
}

// Utility to handle API Calls
async function apiCall(endpoint, method = 'GET', body = null) {
    const token = localStorage.getItem('token');
    const headers = {
        'Content-Type': 'application/json'
    };
    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }

    try {
        const config = { method, headers };
        if (body) config.body = JSON.stringify(body);
        
        const res = await fetch(`${API_URL}${endpoint}`, config);
        const data = await res.json();
        return { status: res.status, data };
    } catch (err) {
        return { status: 500, data: { success: false, error: 'Network Error' } };
    }
}

// Export for other scripts if modules were used, but we use globals
window.showToast = showToast;
window.apiCall = apiCall;
window.copyToClipboard = copyToClipboard;
