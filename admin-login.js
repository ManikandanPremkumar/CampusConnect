const adminLoginForm = document.getElementById("adminLoginForm");

adminLoginForm.addEventListener("submit", async function (event) {

    event.preventDefault();

    const email = document.getElementById("adminEmail").value;
    const password = document.getElementById("adminPassword").value;
    const message = document.getElementById("adminMessage");

    try {

        const response = await fetch("https://campusconnect-e8h7.onrender.com/api/admin/login", {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                email: email,
                password: password
            })

        });

        const data = await response.json();

        if (!response.ok) {
            message.textContent = data.message || "Login failed.";
            return;
        }

        sessionStorage.setItem("campusAdminToken", data.token);

        message.textContent = "Login successful!";

        window.location.href = "admin.html";

    } catch (error) {

        message.textContent = "Unable to connect to the server.";

        console.error(error);

    }

});