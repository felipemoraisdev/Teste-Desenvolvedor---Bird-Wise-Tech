🕊️🌿 Bird Wise — Landing Page

Landing page responsiva desenvolvida para o teste técnico da **Bird Wise Tech**. Consumindo dados de uma API pública [DummyJSON](https://dummyjson.com) com produtos, posts do blog e membros da equipe.

---

# 🚀 Como rodar

Projeto sem dependências externas de build, basta abrir o `src/index.html` ou usar um servidor local.

1. Clone o repositório:
```bash
git clone https://github.com/felipemoraisdev/Teste-Desenvolvedor---Bird-Wise-Tech.git
```

2. Abra o arquivo `src/index.html` no navegador ou use o Live Server do VSCode para evitar problemas.

---

# 📁 Estrutura do projeto

```
src/
├── fonts/
│   └── Poppins-Regular.ttf
├── images/
│   ├── background.png
│   ├── left-arrow.png
│   └── right-arrow.png
├── javascript/
│   └── main.js
├── styles/
│   └── styles.css
└── index.html
README.md
```

---

# 🔌 Endpoints utilizados

| Seção | Endpoint |
|---|---|
| Carrossel + Produtos | `/products/category/groceries` |
| Blog | `/posts` + `/users` |
| Equipe | `/users` |

---

# 🧠 Decisões técnicas

**Cruzamento de dados no Blog**

O endpoint `/posts` retorna apenas o `userId` do autor, sem nome ou foto. Como o endpoint de posts não traz os dados do autor, fiz o fetch de posts e usuários em paralelo com `Promise.all` e montei um mapa em memória para evitar múltiplas requisições desnecessárias.

```js
const [postsRes, usersRes] = await Promise.all([
    fetch('https://dummyjson.com/posts?limit=3'),
    fetch('https://dummyjson.com/users?limit=150')
]);

const usersMap = {};
usersData.users.forEach(user => {
    usersMap[user.id] = user;
});
```

Assim, para cada post, basta `usersMap[post.userId]` sem loops aninhados, sem requests extras.

**Autoplay do carrossel**

O autoplay nativo do Swiper tem um bug conhecido onde para após interação do usuário. A solução foi substituir por um `setInterval` manual com reset ao clicar nas setas e pause ao passar o mouse.

**Skeleton Loading**

Cada seção exibe um skeleton animado enquanto os dados carregam, e uma mensagem de erro com botão de retry caso a API falhe.

---

# ⚙️ Funcionalidades e decisões

- Carrossel dinâmico com autoplay controlado manualmente para evitar bugs de interação
- Listagem de produtos consumindo API externa com renderização dinâmica
- Integração de dados no blog (posts + autores) sem requisições redundantes
- Seção de equipe baseada em dados reais da API
- Skeleton loading para melhoria da percepção de performance
- Tratamento de erros com fallback visual e opção de retry
- Layout totalmente responsivo (mobile-first)
- Organização de código focada em legibilidade e manutenção

---

# 🛠 Tecnologias

- HTML5, CSS3, JavaScript (ES6+)
- [Swiper.js](https://swiperjs.com/) — carrossel
- [Font Awesome 7](https://fontawesome.com/) — ícones
- [DummyJSON](https://dummyjson.com) — API de dados
