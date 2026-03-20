import { initializeApp } from "https://www.gstatic.com/firebasejs/10.9.0/firebase-app.js";
import { getAuth, signInWithPopup, GoogleAuthProvider } from "https://www.gstatic.com/firebasejs/10.9.0/firebase-auth.js";

// TODO: FIrebase sozlamalaringizni shu yerga qo'shing
const firebaseConfig = {
  apiKey: "AIzaSyAi2bfoep4Bw_TxoNDe1n0g205LjTR1jHM",
  authDomain: "apim-3d909.firebaseapp.com",
  projectId: "apim-3d909",
  storageBucket: "apim-3d909.firebasestorage.app",
  messagingSenderId: "554635530613",
  appId: "1:554635530613:web:7a5767648777c2e920033c",
  measurementId: "G-CEL1RXZEHM"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const provider = new GoogleAuthProvider();

// Switching tabs
window.switchTab = function(tab) {
    document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.auth-form').forEach(f => f.classList.remove('active'));

    document.getElementById(`tab-${tab}`).classList.add('active');
    document.getElementById(`${tab}-form`).classList.add('active');
};

document.addEventListener('DOMContentLoaded', () => {
    // Redirect if already logged in
    if (localStorage.getItem('token')) {
        window.location.href = '/dashboard.html';
        return;
    }

    const loginForm = document.getElementById('login-form');
    const registerForm = document.getElementById('register-form');
    const googleBtn = document.getElementById('google-btn');

    // Google Sign-In click
    googleBtn.addEventListener('click', async () => {
        try {
            const result = await signInWithPopup(auth, provider);
            // Get Firebase ID token
            const token = await result.user.getIdToken();

            // Send to our backend
            const { status, data } = await apiCall('/auth/google', 'POST', { token });

            if (status === 200 && data.success) {
                localStorage.setItem('token', data.token);
                if(data.role) localStorage.setItem('role', data.role);
                window.showToast('Google login successful!');
                setTimeout(() => window.location.href = '/dashboard.html', 1000);
            } else {
                window.showToast(data.error || 'Google login failed', 'error');
            }
        } catch (error) {
            console.error('Validation error:', error);
            window.showToast('Google popup failed. Config correct?', 'error');
        }
    });

    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = document.getElementById('l-email').value;
        const password = document.getElementById('l-password').value;

        const { status, data } = await apiCall('/auth/login', 'POST', { email, password });

        if (status === 200 && data.success) {
            localStorage.setItem('token', data.token);
            if(data.role) localStorage.setItem('role', data.role);
            window.showToast('Login successful!');
            setTimeout(() => window.location.href = '/dashboard.html', 1000);
        } else {
            window.showToast(data.error || 'Login failed', 'error');
        }
    });

    registerForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = document.getElementById('r-email').value;
        const password = document.getElementById('r-password').value;

        const { status, data } = await apiCall('/auth/register', 'POST', { email, password });

        if (status === 201 && data.success) {
            localStorage.setItem('token', data.token);
            window.showToast('Registration successful! Welcome.');
            setTimeout(() => window.location.href = '/dashboard.html', 1000);
        } else {
            window.showToast(data.error || 'Registration failed', 'error');
        }
    });
});

