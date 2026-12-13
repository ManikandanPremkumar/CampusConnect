// =================================
// CAMPUSCONNECT STUDENT AUTH MODULE
// FRONTEND DEMO VERSION
// =================================


// Get stored student profiles

function getStudents() {

    return JSON.parse(
        localStorage.getItem("campusStudents") || "[]"
    );

}


// Display messages

function showMessage(element, message, type) {

    if (!element) return;

    element.textContent = message;
    element.className = "message " + type;

}


// =================================
// PASSWORD VISIBILITY
// =================================

document.querySelectorAll(".toggle-password")
.forEach(function(button) {

    button.addEventListener("click", function() {

        const input = document.getElementById(
            button.dataset.target
        );

        if (input.type === "password") {

            input.type = "text";
            button.textContent = "Hide";

        } else {

            input.type = "password";
            button.textContent = "Show";

        }

    });

});

// =================================
// STUDENT SIGNUP - MONGODB BACKEND
// =================================

const signupForm = document.getElementById("signupForm");

if (signupForm) {

    signupForm.addEventListener("submit", async function(event) {

        event.preventDefault();

        const name = document.getElementById("studentName").value.trim();

        const registerNumber =
            document.getElementById("registerNumber").value.trim();

        const department =
            document.getElementById("department").value;

        const email =
            document.getElementById("signupEmail").value.trim().toLowerCase();

        const password =
            document.getElementById("signupPassword").value;

        const confirmPassword =
            document.getElementById("confirmPassword").value;

        const message = document.getElementById("signupMessage");

        // Basic validation

        if (name.length < 3) {
            showMessage(message, "Please enter your full name.", "error");
            return;
        }

        if (!registerNumber) {
            showMessage(message, "Please enter your register number.", "error");
            return;
        }

        if (password.length < 8) {
            showMessage(message, "Password must contain at least 8 characters.", "error");
            return;
        }

        if (password !== confirmPassword) {
            showMessage(message, "Passwords do not match.", "error");
            return;
        }

        // Send student details to backend

        try {

            showMessage(message, "Creating your account...", "success");

            const response = await fetch(
                "https://campusconnect-e8h7.onrender.com/api/students/register",
                {
                    method: "POST",

                    headers: {
                        "Content-Type": "application/json"
                    },

                    body: JSON.stringify({
                        name,
                        registerNumber,
                        department,
                        email,
                        password
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                showMessage(message, data.message || "Registration failed.", "error");
                return;
            }

            showMessage(
                message,
                "Account created successfully! Redirecting to login...",
                "success"
            );

            signupForm.reset();

            setTimeout(function() {
                window.location.href = "login.html";
            }, 1200);

        } catch (error) {

            console.error("Signup Error:", error);

            showMessage(
                message,
                "Cannot connect to server. Please try again.",
                "error"
            );

        }

    });

}


// =================================
// STUDENT LOGIN - MONGODB BACKEND
// =================================

const loginForm = document.getElementById("loginForm");

if (loginForm) {

    loginForm.addEventListener("submit", async function(event) {

        event.preventDefault();

        const email = document.getElementById("loginEmail")
            .value.trim().toLowerCase();

        const password = document.getElementById("loginPassword").value;

        const message = document.getElementById("loginMessage");

        if (password.length < 8) {
            showMessage(
                message,
                "Please enter a password with at least 8 characters.",
                "error"
            );
            return;
        }

        try {

            showMessage(message, "Verifying login...", "success");

            const response = await fetch(
                "https://campusconnect-e8h7.onrender.com/api/students/login",
                {
                    method: "POST",

                    headers: {
                        "Content-Type": "application/json"
                    },

                    body: JSON.stringify({
                        email,
                        password
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                showMessage(
                    message,
                    data.message || "Login failed.",
                    "error"
                );
                return;
            }

            // Store logged-in student details
sessionStorage.setItem(
    "campusCurrentStudent",
    JSON.stringify(data.student)
);

// Store JWT authentication token
sessionStorage.setItem(
    "campusToken",
    data.token
);

            showMessage(
                message,
                "Login successful! Opening dashboard...",
                "success"
            );

            setTimeout(function() {
                window.location.href = "dashboard.html";
            }, 800);

        } catch (error) {

            console.error("Login Error:", error);

            showMessage(
                message,
                "Cannot connect to server. Please try again.",
                "error"
            );

        }

    });

}


// =================================
// STUDENT DASHBOARD
// =================================

const studentNameElement =
    document.getElementById("dashboardName");

if (studentNameElement) {

    const currentStudent = JSON.parse(
        sessionStorage.getItem("campusCurrentStudent") || "null"
    );


    if (!currentStudent) {

        window.location.href = "login.html";

    } else {

        studentNameElement.textContent = currentStudent.name;

        document.getElementById("profileName").textContent =
            currentStudent.name;

        document.getElementById("profileEmail").textContent =
            currentStudent.email;

        document.getElementById("profileRegister").textContent =
            currentStudent.registerNumber;

        document.getElementById("profileDepartment").textContent =
            currentStudent.department;

    }

}


// =================================
// LOGOUT
// =================================

const logoutButton = document.getElementById("logoutButton");

if (logoutButton) {

    logoutButton.addEventListener("click", function() {

        sessionStorage.removeItem("campusCurrentStudent");

        window.location.href = "login.html";

    });

}
// ======================================
 // CAMPUSCONNECT - MY REGISTERED EVENTS
 // MONGODB VERSION
 // ======================================

const myEventsContainer = document.getElementById("myEvents");

if (myEventsContainer) {

    async function loadMyRegisteredEvents() {

        const student = JSON.parse(
            sessionStorage.getItem("campusCurrentStudent") || "null"
        );

        const token = sessionStorage.getItem("campusToken");

        const count = document.getElementById("eventCount");

        if (!student || !token) {
            myEventsContainer.textContent = "Please login again.";
            return;
        }

        try {

            myEventsContainer.textContent = "Loading your events...";

            const response = await fetch(
                "https://campusconnect-e8h7.onrender.com/api/student/registrations",
                {
                    method: "GET",
                    headers: {
                        "Authorization": "Bearer " + token
                    }
                }
            );

            const registrations = await response.json();

            if (!response.ok) {
                throw new Error(
                    registrations.message || "Failed to load events."
                );
            }

            count.textContent = registrations.length + " Events";

            myEventsContainer.replaceChildren();

            if (registrations.length === 0) {

                const empty = document.createElement("p");
                empty.className = "empty-events";
                empty.textContent =
                    "You haven't registered for any events yet. Explore campus events!";

                myEventsContainer.appendChild(empty);
                return;
            }

            registrations.forEach(function(event) {

                const card = document.createElement("div");
                card.className = "my-event-card";

                const heading = document.createElement("h3");
                heading.textContent = event.event || "Campus Event";

                const department = document.createElement("p");
                department.textContent =
                    "Department: " + (event.department || "Not specified");

                const date = document.createElement("p");
                date.textContent =
                    "Registered: " +
                    (event.registeredAt
                        ? new Date(event.registeredAt).toLocaleDateString()
                        : "Date unavailable");

                const status = document.createElement("span");
                status.className = "event-status";
                status.textContent = "Registered";

                card.append(heading, department, date, status);

                myEventsContainer.appendChild(card);

            });

        } catch (error) {

            console.error("Load Student Events Error:", error);

            myEventsContainer.textContent =
                "Unable to load registered events. Please try again.";

        }
    }

    loadMyRegisteredEvents();

}
// ======================================
// CAMPUSCONNECT - EDIT STUDENT PROFILE
// ======================================

const editButton = document.getElementById("editProfileButton");
const editForm = document.getElementById("editProfileForm");
const saveButton = document.getElementById("saveProfileButton");
const cancelButton = document.getElementById("cancelProfileButton");

if (editButton && editForm) {

    const currentStudent = JSON.parse(
        sessionStorage.getItem("campusCurrentStudent") || "null"
    );

    editButton.addEventListener("click", function() {

        if (!currentStudent) return;

        document.getElementById("editName").value = currentStudent.name;
        document.getElementById("editEmail").value = currentStudent.email;
        document.getElementById("editDepartment").value = currentStudent.department;

        editForm.hidden = false;

    });

    cancelButton.addEventListener("click", function() {
        editForm.hidden = true;
    });

   saveButton.addEventListener("click", async function() {

    const name = document.getElementById("editName").value.trim();
    const email = document.getElementById("editEmail").value.trim().toLowerCase();
    const department = document.getElementById("editDepartment").value;
    const message = document.getElementById("editProfileMessage");

    if (name.length < 3 || !email || !department) {
        message.textContent = "Please fill all fields correctly.";
        message.style.color = "red";
        return;
    }

    const token = sessionStorage.getItem("campusToken");

    if (!token) {
        message.textContent = "Please login again.";
        message.style.color = "red";
        return;
    }

    try {

        message.textContent = "Updating profile...";
        message.style.color = "blue";

        const response = await fetch(
            "https://campusconnect-e8h7.onrender.com/api/students/profile",
            {
                method: "PUT",

                headers: {
                    "Content-Type": "application/json",
                    "Authorization": "Bearer " + token
                },

                body: JSON.stringify({
                    name,
                    email,
                    department
                })
            }
        );

        const data = await response.json();

        if (!response.ok) {
            message.textContent = data.message || "Profile update failed.";
            message.style.color = "red";
            return;
        }

        const updatedStudent = data.student;

        // Update browser session
        sessionStorage.setItem(
            "campusCurrentStudent",
            JSON.stringify(updatedStudent)
        );

        // Update existing event registrations
        const registrations = JSON.parse(
            localStorage.getItem("campusRegistrations") || "[]"
        );

        registrations.forEach(function(item) {

            if (
                item.email &&
                item.email.toLowerCase() === currentStudent.email.toLowerCase()
            ) {
                item.email = email;
                item.department = department;
            }

        });

        localStorage.setItem(
            "campusRegistrations",
            JSON.stringify(registrations)
        );

        message.textContent = "Profile updated successfully!";
        message.style.color = "green";

        setTimeout(function() {
            window.location.reload();
        }, 800);

    } catch (error) {

        console.error("Profile Update Error:", error);

        message.textContent = "Cannot connect to server.";
        message.style.color = "red";

    }

});
}