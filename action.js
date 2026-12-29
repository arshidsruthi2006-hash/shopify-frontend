
// ==========================================
// 1. PRODUCT SEARCH
// ==========================================

let search = document.getElementById("search");
let symbole = document.getElementById("symbole");
let items = document.querySelectorAll(".items");

symbole.addEventListener("click", () => {
    let value = search.value.toLowerCase();

    items.forEach(item => {
        let name = item.textContent.toLowerCase();

        item.style.display = name.includes(value)
            ? "inline-block"
            : "none";
    });
});


// ==========================================
// 2. CUSTOMER LOGIN
// ==========================================

let div = document.getElementById("logniHole");

// Show saved customer name if already logged in
let savedCustomerName = sessionStorage.getItem("customerName");

if (savedCustomerName) {
    div.innerText = savedCustomerName;
}

div.addEventListener("click", () => {

    if (sessionStorage.getItem("customerId")) {
        alert("You are already logged in!");
        return;
    }

    if (document.getElementById("loginaction")) {
        return;
    }

    let loginaction = document.createElement("div");
    loginaction.id = "loginaction";
    div.appendChild(loginaction);

    let loginpara = document.createElement("p");
    loginpara.innerText = "Login";
    loginpara.style.color = "black";
    loginpara.style.fontSize = "25px";
    loginaction.appendChild(loginpara);

    let loginbox1 = document.createElement("input");
    loginbox1.type = "text";
    loginbox1.placeholder = "Enter your full name";
    loginbox1.id = "loginBox1";
    loginaction.appendChild(loginbox1);

    let loginbox = document.createElement("input");
    loginbox.type = "tel";
    loginbox.placeholder = "+code enter phone number";
    loginbox.id = "loginBox";
    loginaction.appendChild(loginbox);

    let loginButton = document.createElement("button");
    loginButton.id = "loginButton";
    loginButton.innerText = "Login";
    loginaction.appendChild(loginButton);

    loginaction.addEventListener("click", event => {
        event.stopPropagation();
    });

    // LOGIN API CONNECTION
    loginButton.addEventListener("click", async event => {

        event.stopPropagation();

        let username = loginbox1.value.trim();
        let phone = loginbox.value.trim();

        if (username === "") {
            alert("Enter your full name");
            return;
        }

        if (phone === "") {
            alert("Enter your phone number");
            return;
        }

        loginButton.disabled = true;
        loginButton.innerText = "Please wait...";

        try {

            const response = await fetch("/api/login", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    fullName: username,
                    phone: phone
                })
            });

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(data.message || "Login failed");
            }

            // Store customer information in this browser tab
            sessionStorage.setItem("customerId", data.customerId);
            sessionStorage.setItem("customerName", data.fullName);

            loginaction.remove();

            div.innerText = data.fullName;

            alert("Customer details saved successfully!");

        } catch (error) {

            console.error("Login error:", error);

            alert(
                "Login failed: " + error.message +
                ". Please check your backend server."
            );

            loginButton.disabled = false;
            loginButton.innerText = "Login";
        }
    });
});


// ==========================================
// 3. MAIN PRODUCT AND PAYMENT SECTION
// ==========================================

let banner = document.getElementById("banner");
let shopnow = document.getElementById("shopnow");
let topPage = document.getElementById("topPage");

let paymentdiv = null;

// Cart container
let cartContainer = document.createElement("div");
cartContainer.id = "cartContainer";
cartContainer.style.display = "none";

topPage.appendChild(cartContainer);


// ==========================================
// 4. SELECT PRODUCT
// ==========================================

items.forEach(itemsea => {

    itemsea.addEventListener("click", () => {

        items.forEach(otherItem => {
            otherItem.style.display = "none";
        });

        banner.style.display = "none";
        shopnow.style.display = "none";

        itemsea.style.display = "block";

        function updateItemsea() {

            if (window.innerWidth <= 1000) {
                itemsea.style.marginLeft = "200px";
            } else {
                itemsea.style.marginLeft = "600px";
            }
        }

        updateItemsea();

        window.addEventListener("resize", updateItemsea);

        // Buy Now button
        let buynow = document.createElement("button");
        buynow.innerText = "Buy Now";
        buynow.className = "buynow";

        itemsea.appendChild(buynow);


        // ==================================
        // 5. BUY NOW AND PAYMENT
        // ==================================

        buynow.addEventListener("click", event => {

            event.stopPropagation();

            itemsea.style.display = "none";
            buynow.style.display = "none";

            paymentdiv = document.createElement("div");
            paymentdiv.className = "paymentdiv";

            let paymentPara = document.createElement("p");
            paymentPara.className = "paymentPara";
            paymentPara.innerText = "Payment Method";

            paymentdiv.appendChild(paymentPara);

            let payment = document.createElement("div");

            let radio = document.createElement("input");
            radio.type = "radio";
            radio.className = "circle";
            radio.checked = true;

            let label = document.createElement("label");
            label.innerText = "Cash on Delivery";
            label.id = "cash";

            payment.append(radio, label);
            paymentdiv.appendChild(payment);


            // Order button
            let order = document.createElement("button");
            order.innerText = "Order";
            order.className = "order";

            order.style.display = "block";
            order.style.position = "relative";
            order.style.zIndex = "99999";
            order.style.pointerEvents = "auto";

            paymentdiv.appendChild(order);


            // ==================================
            // 6. SAVE ORDER IN MYSQL
            // ==================================

            order.addEventListener("click", async () => {

                let customerId = sessionStorage.getItem("customerId");

                if (!customerId) {
                    alert("Please login before placing your order.");
                    return;
                }

                let information = itemsea.querySelector(".information");

                if (!information) {
                    alert("Product information not found.");
                    return;
                }

                let productName = information.innerText.trim();

                order.disabled = true;
                order.innerText = "Saving order...";

                try {

                    const response = await fetch("/api/orders", {
                        method: "POST",
                        headers: {
                            "Content-Type": "application/json"
                        },
                        body: JSON.stringify({
                            customerId: customerId,
                            orderItem: productName
                        })
                    });

                    const data = await response.json();

                    if (!response.ok || !data.success) {
                        throw new Error(data.message || "Order failed");
                    }

                    // Save to local cart only after MySQL succeeds
                    let cart = JSON.parse(
                        localStorage.getItem("cart")
                    ) || [];

                    cart.push({
                        name: productName,
                        orderId: data.orderId
                    });

                    localStorage.setItem(
                        "cart",
                        JSON.stringify(cart)
                    );

                    paymentdiv.style.display = "none";

                    // Go To Home
                    let home = document.createElement("div");
                    home.innerText = "Go To home";
                    home.id = "home";

                    topPage.appendChild(home);

                    home.addEventListener("click", () => {

                        cartContainer.style.display = "none";
                        home.remove();

                        if (paymentdiv) {
                            paymentdiv.style.display = "none";
                        }

                        items.forEach(item => {
                            item.style.display = "inline-block";

                            item.style.marginLeft = "";
                            item.style.marginRight = "";
                            item.style.position = "";
                            item.style.left = "";
                            item.style.top = "";

                        });

                        banner.style.display = "block";
                        shopnow.style.display = "block";
                    });

                    alert("Your order has been saved successfully!");

                } catch (error) {

                    console.error("Order error:", error);

                    alert(
                        "Order failed: " + error.message
                    );

                    order.disabled = false;
                    order.innerText = "Order";
                }
            });

            topPage.appendChild(paymentdiv);

        });

    });

});


// ==========================================
// 7. CART SECTION
// ==========================================

let cartButton = document.getElementById("Cart");

cartButton.addEventListener("click", () => {

    items.forEach(item => {
        item.style.display = "none";
    });

    banner.style.display = "none";
    shopnow.style.display = "none";

    cartContainer.style.display = "block";
    cartContainer.innerHTML = "";

    let cart = JSON.parse(
        localStorage.getItem("cart")
    ) || [];

    if (cart.length === 0) {

        cartContainer.innerText = "Cart is empty";

        return;
    }

    cart.forEach(product => {

        let cartProduct = document.createElement("div");
        cartProduct.className = "cartProduct";

        let name = document.createElement("p");
        name.innerText = product.name;

        cartProduct.appendChild(name);

        cartContainer.appendChild(cartProduct);

    });

});


// IMPORTANT:
// Do not add localStorage.removeItem("cart") here.
// It would delete the cart whenever the page loads.

