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

function updateStatistics() {
    document.getElementById("totalEvents").textContent =
        getEvents().length;

    document.getElementById("totalStudents").textContent =
        getStudents().length;

    document.getElementById("totalRegistrations").textContent =
        getRegistrations().length;
}


// ===============================
// DISPLAY EVENTS
// ===============================

function displayEvents() {
    const eventList = document.getElementById("adminEventList");
    const events = getEvents();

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
            editEvent(event.id);
        });

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";
        deleteButton.type = "button";
        deleteButton.addEventListener("click", function() {
            deleteEvent(event.id);
        });

        card.appendChild(heading);
        card.appendChild(details);
        card.appendChild(description);
        card.appendChild(editButton);
        card.appendChild(deleteButton);

        eventList.appendChild(card);
    });
}


// ===============================
// ADD OR UPDATE EVENT
// ===============================

let editingEventId = null;

const eventForm = document.getElementById("eventForm");

eventForm.addEventListener("submit", function(e) {
    e.preventDefault();

    const name = document.getElementById("eventName").value.trim();
    const category = document.getElementById("eventCategory").value;
    const date = document.getElementById("eventDate").value;
    const venue = document.getElementById("eventVenue").value.trim();
    const description =
        document.getElementById("eventDescription").value.trim();
        const imageUrl = document.getElementById("eventImage").value.trim();

    if (!name || !category || !date || !venue) {
        alert("Please fill in all required fields.");
        return;
    }

    let events = getEvents();

    if (editingEventId !== null) {

        events = events.map(function(event) {
            if (event.id === editingEventId) {
                return {
                    id: event.id,
                    name: name,
                    category: category,
                    date: date,
                    venue: venue,
                    description: description,
                    imageUrl: imageUrl
                };
            }

            return event;
        });

        editingEventId = null;

    } else {

        const newEvent = {
            id: Date.now(),
            name: name,
            category: category,
            date: date,
            venue: venue,
            description: description,
            imageUrl: imageUrl
        };

        events.push(newEvent);
    }

    localStorage.setItem("campusEvents", JSON.stringify(events));

    eventForm.reset();
    const submitButton = eventForm.querySelector('[type="submit"]');
    if (submitButton) {
        submitButton.textContent = "Add Event";
    }

    displayEvents();
    updateStatistics();

    alert("Event saved successfully!");
});


// ===============================
// EDIT EVENT
// ===============================

function editEvent(id) {
    const event = getEvents().find(function(item) {
        return item.id === id;
    });

    if (!event) return;

    document.getElementById("eventName").value = event.name;
    document.getElementById("eventCategory").value = event.category;
    document.getElementById("eventDate").value = event.date;
    document.getElementById("eventVenue").value = event.venue;
    document.getElementById("eventDescription").value =
        event.description;

    editingEventId = id;

    const submitButton = eventForm.querySelector('[type="submit"]');
    if (submitButton) {
        submitButton.textContent = "Update Event";
    }

    eventForm.scrollIntoView({ behavior: "smooth" });
}


// ===============================
// DELETE EVENT
// ===============================

function deleteEvent(id) {
    const confirmDelete = confirm(
        "Are you sure you want to delete this event?"
    );

    if (!confirmDelete) return;

    const updatedEvents = getEvents().filter(function(event) {
        return event.id !== id;
    });

    localStorage.setItem("campusEvents", JSON.stringify(updatedEvents));

    displayEvents();
    updateStatistics();

    alert("Event deleted successfully!");
}


// ===============================
// DISPLAY REGISTRATIONS
// ===============================

function displayRegistrations() {
    const registrationList =
        document.getElementById("adminRegistrationList");

    const registrations = getRegistrations();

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
}


// ===============================
// INITIAL LOAD
// ===============================

displayEvents();
displayRegistrations();
updateStatistics();