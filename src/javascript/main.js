let swiper;

const menu = document.querySelector('#menu-icon');
const navList = document.querySelector('.nav-list');
const overlay = document.createElement('div');

overlay.classList.add('nav-overlay');
document.body.appendChild(overlay);

function closeMenu() {
    navList.classList.remove('active');
    menu.classList.replace('fa-xmark', 'fa-bars');
    overlay.classList.remove('active');
    document.body.style.overflow = '';
}

menu.onclick = () => {
    const isOpen = navList.classList.toggle('active');
    menu.classList.toggle('fa-bars', !isOpen);
    menu.classList.toggle('fa-xmark', isOpen);
    overlay.classList.toggle('active', isOpen);
    document.body.style.overflow = isOpen ? 'hidden' : '';
};

overlay.onclick = closeMenu;
window.onscroll = closeMenu;

async function loadCarousel() {
    const wrapper = document.querySelector('.swiper-wrapper');

    wrapper.innerHTML = `
        <div class="swiper-slide container" style="justify-content:center;gap:2rem">
            <div style="flex:1;max-width:500px;display:flex;flex-direction:column;gap:1rem">
                <div class="skeleton" style="height:16px;width:30%"></div>
                <div class="skeleton" style="height:40px;width:80%"></div>
                <div class="skeleton" style="height:40px;width:60%"></div>
                <div class="skeleton" style="height:44px;width:160px;border-radius:5rem"></div>
            </div>
            <div class="skeleton" style="width:380px;height:380px;border-radius:1rem;flex-shrink:0"></div>
        </div>
    `;

    try {
        const res = await fetch('https://dummyjson.com/products/category/groceries?limit=5');
        if (!res.ok) throw new Error();
        const data = await res.json();

        wrapper.innerHTML = '';

        data.products.forEach(product => {
            wrapper.innerHTML += `
                <div class="swiper-slide container">
                    <div class="home-text">
                        <span>${product.category}</span>
                        <h1>${product.title}</h1>
                        <a href="#" class="btn">Comprar <i class="fa-solid fa-arrow-right"></i></a>
                    </div>
                    <img src="${product.images[0]}" alt="${product.title}" class="slide-img">
                </div>
            `;
        });

        swiper = new Swiper('.home', {
            loop: true,
            speed: 800,
            effect: 'fade',
            fadeEffect: { crossFade: true },
            navigation: {
                nextEl: '.swiper-button-next',
                prevEl: '.swiper-button-prev',
            },
        });

        let autoplayTimer = setInterval(() => swiper.slideNext(), 4000);

        const resetTimer = () => {
            clearInterval(autoplayTimer);
            autoplayTimer = setInterval(() => swiper.slideNext(), 4000);
        };

        document.querySelector('.swiper-button-next').addEventListener('click', resetTimer);
        document.querySelector('.swiper-button-prev').addEventListener('click', resetTimer);
        document.querySelector('.home').addEventListener('mouseenter', () => clearInterval(autoplayTimer));
        document.querySelector('.home').addEventListener('mouseleave', resetTimer);
        document.addEventListener('visibilitychange', () => {
            document.hidden ? clearInterval(autoplayTimer) : resetTimer();
        });

    } catch {
        wrapper.innerHTML = `
            <div class="swiper-slide container" style="justify-content:center">
                <div class="error-msg">
                    <i class="fa-solid fa-circle-exclamation"></i>
                    <p>Não foi possível carregar o banner.</p>
                    <button onclick="loadCarousel()">Tentar novamente</button>
                </div>
            </div>
        `;
    }
}

function showSkeletonProducts() {
    document.querySelector('.products-container').innerHTML = Array(6).fill(`
        <div class="skeleton-box">
            <div class="skeleton skeleton-img"></div>
            <div class="skeleton skeleton-text" style="width:40%;margin-bottom:.4rem"></div>
            <div class="skeleton skeleton-title" style="width:80%"></div>
            <div class="skeleton skeleton-title" style="width:60%;margin-bottom:.8rem"></div>
            <div class="skeleton skeleton-price"></div>
        </div>
    `).join('');
}

async function loadProducts() {
    const container = document.querySelector('.products-container');
    if (!container) return;

    showSkeletonProducts();

    try {
        const res = await fetch('https://dummyjson.com/products/category/groceries?limit=8');
        if (!res.ok) throw new Error();
        const data = await res.json();

        container.innerHTML = '';
        data.products.forEach(product => {
            container.innerHTML += `
                <div class="box">
                    <img src="${product.thumbnail}" alt="${product.title}">
                    <span>${product.category}</span>
                    <h2>${product.title}</h2>
                    <p class="description">${product.description}</p>
                    <h3 class="price">R$${product.price.toFixed(2)} <span>/un</span></h3>
                    <i class="fa-solid fa-cart-shopping"></i>
                    <i class="fa-regular fa-heart"></i>
                    <span class="discount">-${product.discountPercentage.toFixed(0)}%</span>
                </div>
            `;
        });

    } catch {
        container.innerHTML = `
            <div class="error-msg" style="grid-column:1/-1">
                <i class="fa-solid fa-circle-exclamation"></i>
                <p>Não foi possível carregar os produtos.</p>
                <button onclick="loadProducts()">Tentar novamente</button>
            </div>
        `;
    }
}

function showSkeletonPosts() {
    document.querySelector('.customers-container').innerHTML = Array(3).fill(`
        <div class="skeleton-box" style="border-bottom:7px solid #ddd;padding:20px">
            <div class="skeleton" style="width:32px;height:32px;border-radius:50%;margin-bottom:1rem"></div>
            <div class="skeleton skeleton-text" style="width:30%;margin-bottom:.4rem"></div>
            <div class="skeleton skeleton-text"></div>
            <div class="skeleton skeleton-text"></div>
            <div class="skeleton skeleton-text short"></div>
            <div style="display:flex;align-items:center;gap:.5rem;margin-top:1rem">
                <div class="skeleton" style="width:44px;height:44px;border-radius:50%"></div>
                <div class="skeleton skeleton-text" style="width:30%;margin:0"></div>
            </div>
        </div>
    `).join('');
}

async function loadPosts() {
    const container = document.querySelector('.customers-container');
    if (!container) return;

    showSkeletonPosts();

    try {
        // Search for posts and users in parallel (avoids N+1 queries)
        const [postsRes, usersRes] = await Promise.all([
            fetch('https://dummyjson.com/posts?limit=3'),
            fetch('https://dummyjson.com/users?limit=150')
        ]);

        if (!postsRes.ok || !usersRes.ok) throw new Error();

        const [postsData, usersData] = await Promise.all([
            postsRes.json(),
            usersRes.json()
        ]);

        // Creates a map of users by ID for O(1) access.
        const usersMap = {};
        usersData.users.forEach(user => {
            usersMap[user.id] = user;
        });

        container.innerHTML = '';

        postsData.posts.forEach(post => {
            const author = usersMap[post.userId] ?? { image: 'https://i.pravatar.cc/60', firstName: 'Autor', lastName: '' };

            container.innerHTML += `
                <div class="box">
                    <i class="fa-solid fa-quote-left"></i>
                    <div class="stars">
                        <i class="fa-solid fa-star"></i>
                        <i class="fa-solid fa-star"></i>
                        <i class="fa-solid fa-star"></i>
                        <i class="fa-solid fa-star"></i>
                        <i class="fa-solid fa-star-half-stroke"></i>
                    </div>
                    <p>${post.body}</p>
                    <div class="review-profile">
                        <img src="${author.image}" alt="${author.firstName}">
                        <h3>${author.firstName} ${author.lastName}</h3>
                    </div>
                </div>
            `;
        });

    } catch {
        container.innerHTML = `
            <div class="error-msg" style="grid-column:1/-1">
                <i class="fa-solid fa-circle-exclamation"></i>
                <p>Não foi possível carregar o blog.</p>
                <button onclick="loadPosts()">Tentar novamente</button>
            </div>
        `;
    }
}

async function loadTeam() {
    const container = document.getElementById('team-container');
    if (!container) return;

    try {
        const res = await fetch('https://dummyjson.com/users');
        if (!res.ok) throw new Error();
        const data = await res.json();

        data.users.forEach(user => {
            container.innerHTML += `
                <div class="team-box">
                    <img src="${user.image}" alt="${user.firstName}">
                    <h3>${user.firstName} ${user.lastName}</h3>
                    <span>${user.company.title}</span>
                </div>
            `;
        });

    } catch {
        container.innerHTML = `
            <div class="error-msg" style="grid-column:1/-1">
                <i class="fa-solid fa-circle-exclamation"></i>
                <p>Não foi possível carregar a equipe.</p>
                <button onclick="loadTeam()">Tentar novamente</button>
            </div>
        `;
    }
}

// Click
function createSpark(x, y) {
    const canvas = document.createElement('canvas');
    const size = 80;

    canvas.style.cssText = `
        position: fixed;
        left: ${x - size / 2}px;
        top:  ${y - size / 2}px;
        width: ${size}px; height: ${size}px;
        pointer-events: none;
        z-index: 99999;
    `;

    document.body.appendChild(canvas);
    canvas.width = canvas.height = size;

    const ctx = canvas.getContext('2d');
    const center = size / 2;
    const count = 8;

    const sparks = Array.from({ length: count }, (_, i) => ({
        angle: (i / count) * Math.PI * 2,
        radius: 4,
        dotSize: 3,
        alpha: 1,
        speed: 1.8,
    }));

    const animate = () => {
        ctx.clearRect(0, 0, size, size);
        let alive = false;

        sparks.forEach(s => {
            if (s.alpha <= 0) return;
            alive = true;
            s.radius += s.speed;
            s.alpha -= 0.035;
            s.dotSize = Math.max(0.5, s.dotSize - 0.05);

            ctx.beginPath();
            ctx.arc(
                center + Math.cos(s.angle) * s.radius,
                center + Math.sin(s.angle) * s.radius,
                s.dotSize, 0, Math.PI * 2
            );
            ctx.fillStyle = `rgba(192, 235, 123, ${s.alpha})`;
            ctx.fill();
        });

        alive ? requestAnimationFrame(animate) : canvas.remove();
    };

    animate();
}

document.addEventListener('click', e => createSpark(e.clientX, e.clientY));

loadCarousel();
loadProducts();
loadPosts();
loadTeam();
