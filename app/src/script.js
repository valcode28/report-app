// Detect current page
const isLoginPage = window.location.pathname.endsWith('index.html') || window.location.pathname === '/';
const isHomePage = window.location.pathname.endsWith('home.html');

// ===== AUTH PAGE LOGIC =====
if (isLoginPage) {
    const form = document.getElementById('authForm');
    const toggleLink = document.getElementById('toggleForm');
    const formTitle = document.getElementById('formTitle');
    const toggleText = document.getElementById('toggleText');

    let isLogin = true;

    toggleLink.addEventListener('click', () => {
        isLogin = !isLogin;
        formTitle.textContent = isLogin ? 'Login' : 'Sign Up';
        toggleText.innerHTML = isLogin
            ? 'Don’t have an account? <a href="#" id="toggleForm">Sign Up</a>'
            : 'Already have an account? <a href="#" id="toggleForm">Login</a>';
    });

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        const username = document.getElementById('username').value.trim();
        const password = document.getElementById('password').value.trim();

        let users = JSON.parse(localStorage.getItem('users')) || [];

        if (isLogin) {
            const user = users.find(u => u.username === username && u.password === password);
            if (user) {
                localStorage.setItem('loggedInUser', JSON.stringify(user));
                window.location.href = 'home.html';
            } else {
                alert('Invalid credentials!');
            }
        } else {
            if (users.some(u => u.username === username)) {
                alert('Username already exists!');
                return;
            }
            users.push({ username, password });
            localStorage.setItem('users', JSON.stringify(users));
            alert('Account created! You can now login.');
            window.location.reload();
        }
    });
}

// ===== HOME PAGE LOGIC =====
if (isHomePage) {
    const user = JSON.parse(localStorage.getItem('loggedInUser'));
    if (!user) {
        window.location.href = 'index.html';
    }

    const logoutBtn = document.getElementById('logoutBtn');
    logoutBtn.addEventListener('click', () => {
        localStorage.removeItem('loggedInUser');
        window.location.href = 'index.html';
    });

    const form = document.getElementById('reportForm');
    const reportsContainer = document.getElementById('reportsContainer');
    const locationInput = document.getElementById('location');
    const getLocationBtn = document.getElementById('getLocationBtn');

    getLocationBtn.addEventListener('click', () => {
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition((pos) => {
                const { latitude, longitude } = pos.coords;
                locationInput.value = `Lat: ${latitude.toFixed(4)}, Lng: ${longitude.toFixed(4)}`;
            }, () => alert("Unable to get location."));
        } else {
            alert("Geolocation not supported.");
        }
    });

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        const category = document.getElementById('category').value;
        const description = document.getElementById('description').value.trim();
        const location = locationInput.value;
        const imageFile = document.getElementById('image').files[0];
        let imageUrl = imageFile ? URL.createObjectURL(imageFile) : '';

        const report = {
            id: Date.now(),
            user: user.username,
            category,
            description,
            location,
            imageUrl,
            date: new Date().toLocaleString()
        };

        const reports = JSON.parse(localStorage.getItem('reports')) || [];
        reports.push(report);
        localStorage.setItem('reports', JSON.stringify(reports));
        displayReports();
        form.reset();
    });

    function displayReports() {
        const reports = JSON.parse(localStorage.getItem('reports')) || [];
        reportsContainer.innerHTML = '';
        reports.reverse().forEach(r => {
            const div = document.createElement('div');
            div.classList.add('report-card');
            div.innerHTML = `
        <h3>${r.category}</h3>
        <p><strong>By:</strong> ${r.user}</p>
        <p>${r.description}</p>
        <p><strong>Location:</strong> ${r.location}</p>
        <p><strong>Date:</strong> ${r.date}</p>
        ${r.imageUrl ? `<img src="${r.imageUrl}" alt="Incident Image">` : ''}
      `;
            reportsContainer.appendChild(div);
        });
    }

    displayReports();
}
