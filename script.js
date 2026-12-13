// ===============================
// 1. MOBILE NAVIGATION
// ===============================

const menuBtn = document.getElementById("menuBtn");
const navLinks = document.getElementById("navLinks");

if (menuBtn && navLinks) {
    menuBtn.addEventListener("click", function () {
        navLinks.classList.toggle("open");
    });

    document.querySelectorAll("#navLinks a").forEach(function (link) {
        link.addEventListener("click", function () {
            navLinks.classList.remove("open");
        });
    });
}


// ===============================
// 2. LOAD ADMIN EVENTS
// ===============================

// ===============================
// 2. LOAD ADMIN EVENTS FROM MONGODB
// ===============================

const eventGrid = document.getElementById("eventGrid");

async function displayAdminEvents() {

    try {
        const response = await fetch(
            "https://campusconnect-e8h7.onrender.com/api/events"
        );

        if (!response.ok) {
            throw new Error("Unable to load events.");
        }

        const adminEvents = await response.json();

        eventGrid.innerHTML = "";

        adminEvents.forEach(function(event) {

            const card = document.createElement("article");
            card.className = "event-card";
            card.dataset.category = event.category;

            const imageSection = document.createElement("div");
            imageSection.className = "event-image";

            const img = document.createElement("img");
            img.src = event.imageUrl ||
                "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=700";
            img.alt = event.name + " event";

            imageSection.appendChild(img);

            const category = document.createElement("span");
            category.className = "category-label";

            if (event.category === "Cultural") {
                category.classList.add("cultural");
            } else if (event.category === "Sports") {
                category.classList.add("sports");
            } else if (event.category === "Workshop") {
                category.classList.add("workshop");
            }

            category.textContent = event.category.toUpperCase();
            imageSection.appendChild(category);

            const info = document.createElement("div");
            info.className = "event-info";

            const date = document.createElement("div");
            date.className = "event-date";

            date.textContent = event.date
                ? new Date(event.date + "T00:00:00")
                    .toLocaleDateString("en-US", {
                        month: "short",
                        day: "2-digit",
                        year: "numeric"
                    }).toUpperCase()
                : "";

            const heading = document.createElement("h3");
            heading.textContent = event.name;

            const description = document.createElement("p");
            description.textContent = event.description || "";

            const bottom = document.createElement("div");
            bottom.className = "event-bottom";

            const venue = document.createElement("span");
            venue.textContent = "📍 " + event.venue;

            const registerButton = document.createElement("button");
            registerButton.className = "register-btn";
            registerButton.dataset.event = event.name;
            registerButton.textContent = "Register ↗";

            bottom.appendChild(venue);
            bottom.appendChild(registerButton);

            info.appendChild(date);
            info.appendChild(heading);
            info.appendChild(description);
            info.appendChild(bottom);

            card.appendChild(imageSection);
            card.appendChild(info);

            eventGrid.appendChild(card);
        });

    } catch (error) {
        console.error("Event Loading Error:", error);
        eventGrid.textContent = "Unable to load events. Please try again.";
    }
}

if (eventGrid) {
    displayAdminEvents();
}

// ===============================
// 3. EVENT SEARCH
// ===============================

const searchInput = document.getElementById("searchInput");
const noResults = document.getElementById("noResults");

let selectedCategory = "All";

function filterEvents() {

    const searchText = searchInput.value.toLowerCase();

    const eventCards = document.querySelectorAll(".event-card");

    let visibleCount = 0;

    eventCards.forEach(function (card) {

        const category = card.dataset.category;

        const eventText = card.textContent.toLowerCase();

        const matchesCategory =
            selectedCategory === "All" ||
            category === selectedCategory;

        const matchesSearch = eventText.includes(searchText);

        if (matchesCategory && matchesSearch) {
            card.style.display = "block";
            visibleCount++;
        } else {
            card.style.display = "none";
        }

    });

    noResults.hidden = visibleCount !== 0;
}

searchInput.addEventListener("input", filterEvents);


// ===============================
// 4. EVENT CATEGORY FILTER
// ===============================

const filterButtons = document.querySelectorAll(".filter-btn");

filterButtons.forEach(function (button) {

    button.addEventListener("click", function () {

        filterButtons.forEach(function (btn) {
            btn.classList.remove("active");
        });

        button.classList.add("active");

        selectedCategory = button.dataset.category;

        filterEvents();

    });

});


// ===============================
// 5. REGISTRATION MODAL
// ===============================

const modal = document.getElementById("registrationModal");
const closeModal = document.getElementById("closeModal");
const selectedEvent = document.getElementById("selectedEvent");

const registrationForm =
    document.getElementById("registrationForm");

let currentEvent = "";


// Event delegation: works for both existing and admin-added events

eventGrid.addEventListener("click", function (event) {

    const button = event.target.closest(".register-btn");

    if (!button) return;

    currentEvent = button.dataset.event;

    selectedEvent.textContent =
        "You are registering for: " + currentEvent;

    modal.classList.add("show");

});


// Close modal button

closeModal.addEventListener("click", function () {
    modal.classList.remove("show");
});


// Close when clicking outside the form

modal.addEventListener("click", function (event) {

    if (event.target === modal) {
        modal.classList.remove("show");
    }

});


// Close modal using Escape key

document.addEventListener("keydown", function (event) {

    if (event.key === "Escape") {
        modal.classList.remove("show");
    }

});


// ===============================
 // 6. STUDENT REGISTRATION
 // ===============================

registrationForm.addEventListener("submit", async function (event) {

    event.preventDefault();

    const studentName =
        document.getElementById("studentName").value.trim();

    const registerNumber =
        document.getElementById("studentRegisterNumber").value.trim();

    const studentEmail =
        document.getElementById("studentEmail").value.trim();

    const studentDept =
        document.getElementById("studentDept").value;

    if (!studentName || !registerNumber || !studentEmail || !studentDept) {
        alert("Please complete all registration fields.");
        return;
    }

    const registrationData = {
        name: studentName,
        registerNumber: registerNumber,
        email: studentEmail,
        department: studentDept,
        event: currentEvent
    };

    try {

        const response = await fetch(
            "https://campusconnect-e8h7.onrender.com/api/registrations",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(registrationData)
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Registration failed.");
        }

        alert(
            "Registration successful!\n\n" +
            "Student: " + studentName +
            "\nRegister Number: " + registerNumber +
            "\nEvent: " + currentEvent
        );

        registrationForm.reset();
        modal.classList.remove("show");

    } catch (error) {

        console.error("Registration Error:", error);
        alert(error.message);

    }

});
// ===============================
// 7. INITIAL MESSAGE
// ===============================

console.log("CampusConnect website loaded successfully!");
console.log("Welcome to CampusConnect!");