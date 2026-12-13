// ===============================
// ADMIN LOGIN PROTECTION
// ===============================

if (!sessionStorage.getItem("campusAdminToken")) {
    window.location.href = "admin-login.html";
}

// ===============================
// CAMPUSCONNECT ADMIN DASHBOARD
// ===============================

// Get data from localStorage
function getEvents() {
    return JSON.parse(localStorage.getItem("campusEvents")) || [];
}

function getStudents() {
    return JSON.parse(localStorage.getItem("campusStudents")) || [];
}

function getRegistrations() {
    return JSON.parse(localStorage.getItem("campusRegistrations")) || [];
}

// ===============================
// UPDATE DASHBOARD STATISTICS
// ===============================

async function updateStatistics() {

    try {

        const response = await fetch(
            "https://campusconnect-e8h7.onrender.com/api/statistics",
            {
                method: "GET",
                headers: {
                    "Authorization": "Bearer " + sessionStorage.getItem("campusAdminToken")
                }
            }
        );

        const statistics = await response.json();

        if (!response.ok) {
            throw new Error("Failed to load statistics.");
        }

        document.getElementById("totalEvents").textContent =
            statistics.totalEvents;

        document.getElementById("totalStudents").textContent =
            statistics.totalStudents;

        document.getElementById("totalRegistrations").textContent =
            statistics.totalRegistrations;

    } catch (error) {

        console.error("Statistics Error:", error);

    }
}
// ===============================
// DISPLAY EVENTS
// ===============================

async function displayEvents() {
    const eventList = document.getElementById("adminEventList");

    try {
        const response = await fetch(
            "https://campusconnect-e8h7.onrender.com/api/events"
        );

        const events = await response.json();

        if (!response.ok) {
            throw new Error("Failed to load events.");
        }

        eventList.innerHTML = "";

        if (events.length === 0) {
            eventList.textContent = "No events added yet.";
            return;
        }

        events.forEach(function(event) {
            const card = document.createElement("div");
            card.className = "admin-event-card";

            const heading = document.createElement("h3");
            heading.textContent = event.name;

            const details = document.createElement("p");
            details.textContent =
                event.category + " | " + event.date +
                " | " + event.venue;

            const description = document.createElement("p");
            description.textContent = event.description;

            const editButton = document.createElement("button");
            editButton.textContent = "Edit";
            editButton.type = "button";
            editButton.addEventListener("click", function() {
                editEvent(event._id);
            });

            const deleteButton = document.createElement("button");
            deleteButton.textContent = "Delete";
            deleteButton.type = "button";
            deleteButton.addEventListener("click", function() {
                deleteEvent(event._id);
            });

            card.appendChild(heading);
            card.appendChild(details);
            card.appendChild(description);
            card.appendChild(editButton);
            card.appendChild(deleteButton);

            eventList.appendChild(card);
        });

    } catch (error) {
        console.error("Event Display Error:", error);
        eventList.textContent = "Unable to load events.";
    }
}


// ===============================
// ADD OR UPDATE EVENT
// ===============================

let editingEventId = null;

const eventForm = document.getElementById("eventForm");

eventForm.addEventListener("submit", async function(e) {
    e.preventDefault();

    const name = document.getElementById("eventName").value.trim();
    const category = document.getElementById("eventCategory").value;
    const date = document.getElementById("eventDate").value;
    const venue = document.getElementById("eventVenue").value.trim();
    const description = document.getElementById("eventDescription").value.trim();
    const imageUrl = document.getElementById("eventImage").value.trim();

    if (!name || !category || !date || !venue) {
        alert("Please fill in all required fields.");
        return;
    }

    const eventData = {
        name,
        category,
        date,
        venue,
        description,
        imageUrl
    };

    try {
        let response;

        if (editingEventId !== null) {
            response = await fetch(
                "https://campusconnect-e8h7.onrender.com/api/events/" + editingEventId,
                {
                    method: "PUT",
                    headers: {
    "Content-Type": "application/json",
    "Authorization": "Bearer " + sessionStorage.getItem("campusAdminToken")
},
                    body: JSON.stringify(eventData)
                }
            );
        } else {
            response = await fetch(
                "https://campusconnect-e8h7.onrender.com/api/events",
                {
                    method: "POST",
                    headers: {
    "Content-Type": "application/json",
    "Authorization": "Bearer " + sessionStorage.getItem("campusAdminToken")
},
                    body: JSON.stringify(eventData)
                }
            );
        }

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Event save failed.");
        }

        editingEventId = null;
        eventForm.reset();

        const submitButton = eventForm.querySelector('[type="submit"]');
        if (submitButton) {
            submitButton.textContent = "Add Event";
        }

        await displayEvents();
        alert(data.message);

    } catch (error) {
        console.error("Event Save Error:", error);
        alert(error.message);
    }
});

// ===============================
// EDIT EVENT
// ===============================

async function editEvent(id) {
    try {
        const response = await fetch(
            "https://campusconnect-e8h7.onrender.com/api/events"
        );

        const events = await response.json();

        if (!response.ok) {
            throw new Error("Unable to load event details.");
        }

        const event = events.find(function(item) {
            return item._id === id;
        });

        if (!event) {
            alert("Event not found.");
            return;
        }

        document.getElementById("eventName").value = event.name;
        document.getElementById("eventCategory").value = event.category;
        document.getElementById("eventDate").value = event.date;
        document.getElementById("eventVenue").value = event.venue;
        document.getElementById("eventDescription").value =
            event.description || "";
        document.getElementById("eventImage").value =
            event.imageUrl || "";

        editingEventId = event._id;

        const submitButton = eventForm.querySelector('[type="submit"]');

        if (submitButton) {
            submitButton.textContent = "Update Event";
        }

        eventForm.scrollIntoView({ behavior: "smooth" });

    } catch (error) {
        console.error("Edit Event Error:", error);
        alert(error.message);
    }
}

// ===============================
// DELETE EVENT
// ===============================

async function deleteEvent(id) {
    const confirmDelete = confirm(
        "Are you sure you want to delete this event?"
    );

    if (!confirmDelete) return;

    try {
        const response = await fetch(
            "https://campusconnect-e8h7.onrender.com/api/events/" + id,
            {
                method: "DELETE",
                headers: {
                    "Authorization": "Bearer " + sessionStorage.getItem("campusAdminToken")
                }
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Event deletion failed.");
        }

        await displayEvents();

        alert(data.message);

    } catch (error) {
        console.error("Delete Event Error:", error);
        alert(error.message);
    }
}

// ===============================
// DISPLAY REGISTRATIONS
// ===============================
async function displayRegistrations() {

    const registrationList =
        document.getElementById("adminRegistrationList");

    try {

        const response = await fetch(
            "https://campusconnect-e8h7.onrender.com/api/registrations",
            {
                method: "GET",
                headers: {
                    "Authorization": "Bearer " + sessionStorage.getItem("campusAdminToken")
                }
            }
        );

        const registrations = await response.json();

        if (!response.ok) {
            throw new Error("Failed to load registrations.");
        }

        registrationList.innerHTML = "";

        if (registrations.length === 0) {
            registrationList.textContent = "No registrations yet.";
            return;
        }

        registrations.forEach(function(registration) {

            const card = document.createElement("div");
            card.className = "admin-registration-card";

            const heading = document.createElement("h3");
            heading.textContent = registration.event;

            const details = document.createElement("p");

            details.textContent =
                "Name: " + registration.name +
                " | Register Number: " + registration.registerNumber +
                " | Email: " + registration.email +
                " | Department: " + registration.department;

            const date = document.createElement("p");

            date.textContent = registration.registeredAt
                ? "Registered: " +
                  new Date(registration.registeredAt).toLocaleString()
                : "Registration date unavailable";

            card.appendChild(heading);
            card.appendChild(details);
            card.appendChild(date);

            registrationList.appendChild(card);

        });

    } catch (error) {

        console.error("Registration Display Error:", error);

        registrationList.textContent =
            "Unable to load registrations.";

    }
}
// ===============================
// INITIAL LOAD
// ===============================

displayEvents();
displayRegistrations();
updateStatistics();

// ===============================
// ADMIN LOGOUT
// ===============================

function adminLogout() {

    sessionStorage.removeItem("campusAdminToken");

    window.location.href = "admin-login.html";

}