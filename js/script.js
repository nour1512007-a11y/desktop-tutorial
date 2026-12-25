// 1. Mobile menu
const navLinks = document.querySelector(".nav-links");
const menuBtn = document.createElement("button");
menuBtn.className = "menu-btn";
menuBtn.textContent = "Menu";
menuBtn.addEventListener("click", () => navLinks.classList.toggle("open"));
document.querySelector(".navbar").insertBefore(menuBtn, navLinks);

// 2. Cart saved in localStorage
let cart = JSON.parse(localStorage.getItem("floraCart")) || [];

function saveCart() {
    localStorage.setItem("floraCart", JSON.stringify(cart));
    showCart();
}

function showCart() {
    const count = cart.reduce((sum, item) => sum + item.qty, 0);
    document.querySelector(".cart").textContent = `Cart (${count})`;

    const list = document.getElementById("cart-items");
    if (!list) return; // only in cart.html

    list.innerHTML = cart.length ? "" : "<p>Your cart is empty.</p>";
    let total = 0;
    cart.forEach((item, index) => {
        total += item.price * item.qty;
        const row = document.createElement("div");
        row.className = "cart-row";
        row.innerHTML = `<span>${item.name} × ${item.qty}</span>
            <span>$${item.price * item.qty} <button>Remove</button></span>`;
        row.querySelector("button").addEventListener("click", () => {
            cart.splice(index, 1);
            saveCart();
        });
        list.appendChild(row);
    });
    document.getElementById("cart-total").textContent = `Total: $${total}`;
}

document.querySelectorAll(".add-to-cart").forEach(button => {
    button.addEventListener("click", () => {
        const card = button.closest(".product-card");
        const name = card.querySelector("h3").textContent;
        const price = Number(card.querySelector(".price").textContent.replace("$", ""));
        const found = cart.find(item => item.name === name);
        if (found) found.qty++;
        else cart.push({ name, price, qty: 1 });
        saveCart();
    });
});
showCart();

// 3. Search and filter
const search = document.getElementById("search");
if (search) {
    let category = "all";
    function update() {
        let visible = 0;
        document.querySelectorAll(".product-card").forEach(card => {
            const name = card.querySelector("h3").textContent.toLowerCase();
            const match = name.includes(search.value.toLowerCase()) &&
                (category === "all" || card.dataset.category === category);
            card.hidden = !match;
            if (match) visible++;
        });
        document.getElementById("no-results").hidden = visible > 0;
    }
    search.addEventListener("input", update);
    document.querySelectorAll(".filter").forEach(button => {
        button.addEventListener("click", () => {
            document.querySelector(".filter.selected").classList.remove("selected");
            button.classList.add("selected");
            category = button.dataset.filter;
            update();
        });
    });
}

// 4. FAQ
document.querySelectorAll(".faq-question").forEach(button => {
    button.addEventListener("click", () => {
        const answer = button.nextElementSibling;
        answer.hidden = !answer.hidden;
    });
});

// 5. Form validation
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

document.querySelectorAll("form.validate").forEach(form => {
    form.addEventListener("submit", event => {
        event.preventDefault();
        let valid = true;
        form.querySelectorAll("input, textarea").forEach(input => {
            const value = input.value.trim();
            let message = "";
            if (!value) message = "This field is required.";
            else if (input.type === "email" && !emailPattern.test(value)) message = "Enter a valid email.";
            else if (input.type === "tel" && !/^\+?\d{10,14}$/.test(value)) message = "Enter 10 to 14 digits.";
            input.nextElementSibling.textContent = message;
            input.classList.toggle("invalid", message !== "");
            if (message) valid = false;
        });

        const success = form.querySelector(".success");
        success.textContent = "";
        if (!valid) return;
        if (form.id === "checkout") {
            if (!cart.length) {
                success.textContent = "Your cart is empty.";
                return;
            }
            cart = [];
            saveCart();
        }
        success.textContent = form.dataset.success;
        form.reset();
    });
});

const newsletter = document.getElementById("newsletter-form");
if (newsletter) {
    newsletter.noValidate = true;
    newsletter.addEventListener("submit", event => {
        event.preventDefault();
        const email = document.getElementById("newsletter-email").value.trim();
        const ok = emailPattern.test(email);
        document.getElementById("newsletter-message").textContent =
            ok ? "Thanks for subscribing!" : "Enter a valid email address.";
        if (ok) newsletter.reset();
    });
}