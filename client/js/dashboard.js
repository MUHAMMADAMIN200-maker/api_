document.addEventListener('DOMContentLoaded', async () => {
    // Must be logged in
    const token = localStorage.getItem('token');
    if (!token) {
        window.location.href = '/login.html';
        return;
    }

    await loadProfile();

    document.getElementById('generate-key-btn').addEventListener('click', generateKey);
});

async function loadProfile() {
    const { status, data } = await apiCall('/user/profile');
    
    if (status === 200 && data.success) {
        const user = data.data;
        
        document.getElementById('user-email').textContent = user.email.split('@')[0];
        document.getElementById('credit-count').textContent = user.credits;
        
        const planBadge = document.getElementById('user-plan');
        planBadge.textContent = user.plan.toUpperCase() + ' PLAN';
        planBadge.className = `badge badge-${user.plan}`;

        // Dummy call count since we don't return log count in profile by default
        // In a real app we would compute usage, here we show dummy.
        document.getElementById('api-calls').textContent = user.plan === 'premium' ? '254' : '5';

        const apiKeyVal = document.getElementById('api-key-val');
        const copyBtn = document.getElementById('copy-key-btn');
        if (user.apiKey) {
            apiKeyVal.textContent = user.apiKey;
            copyBtn.style.display = 'inline-block';
        }
    } else {
        if (status === 401) {
            localStorage.removeItem('token');
            window.location.href = '/login.html';
        }
    }
}

async function generateKey() {
    if(!confirm("Generating a new API Key will invalidate your old one. Are you sure?")) return;

    const { status, data } = await apiCall('/user/generate-key', 'POST');
    if (status === 200 && data.success) {
        showToast('New API Key Generated!');
        document.getElementById('api-key-val').textContent = data.apiKey;
        document.getElementById('copy-key-btn').style.display = 'inline-block';
    } else {
        showToast(data.error || 'Failed to generate key', 'error');
    }
}

function copyKey() {
    const key = document.getElementById('api-key-val').textContent;
    copyToClipboard(key);
}

async function upgradePlan() {
    if(!confirm("Do you want to simulate upgrading to Premium (+1000 credits)?")) return;

    const { status, data } = await apiCall('/user/upgrade', 'POST');
    if (status === 200 && data.success) {
        showToast(data.message);
        loadProfile(); // Reload
    } else {
        showToast(data.error || 'Upgrade failed', 'error');
    }
}
