// ======================================
// MATI FUEL FINDER
// ADMIN STATION MANAGEMENT
// LOCAL DEMONSTRATION ONLY
// ======================================

const STORAGE_KEY = "matiFuelDemoStations";


// DEFAULT GASOLINE STATIONS
// Status information is fictional demonstration data.

const defaultStations = [
    {
        id: 1,
        name: "Shell",
        location: "Mati City",
        status: "open"
    },
    {
        id: 2,
        name: "Petron",
        location: "Mati City",
        status: "open"
    },
    {
        id: 3,
        name: "SEAOIL",
        location: "Mati City",
        status: "open"
    },
    {
        id: 4,
        name: "Caltex",
        location: "Mati City",
        status: "open"
    },
    {
        id: 5,
        name: "Phoenix",
        location: "Mati City",
        status: "closed"
    },
    {
        id: 6,
        name: "Flying V",
        location: "Mati City",
        status: "open"
    },
    {
        id: 7,
        name: "Jetti",
        location: "Mati City",
        status: "open"
    },
    {
        id: 8,
        name: "My Gas",
        location: "Mati City",
        status: "closed"
    }
];

let adminStations = [];


// ======================================
// LOAD SAVED STATIONS
// ======================================

function loadStations() {

    try {

        const saved = localStorage.getItem(STORAGE_KEY);

        if (saved === null) {
            return defaultStations.map(station => ({ ...station }));
        }

        const parsed = JSON.parse(saved);

        if (!Array.isArray(parsed)) {
            throw new Error("Invalid station data");
        }

        return parsed;

    } catch (error) {

        alert("Could not load saved station data.");

        return defaultStations.map(station => ({ ...station }));

    }
}


// ======================================
// SAVE STATIONS
// ======================================

function saveStations() {

    try {

        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(adminStations)
        );

        return true;

    } catch (error) {

        alert("Unable to save station data in this browser.");

        return false;

    }
}


// ======================================
// CREATE TABLE CELL
// ======================================

function createCell(row, text) {

    const cell = document.createElement("td");

    cell.textContent = text;

    row.appendChild(cell);

    return cell;

}


// ======================================
// DISPLAY STATIONS IN TABLE
// ======================================

function displayAdminStations() {

    const table = document.getElementById("adminStationTable");

    if (!table) {
        console.error("adminStationTable was not found.");
        return;
    }

    table.replaceChildren();

    adminStations.forEach(station => {

        const row = document.createElement("tr");

        // STATION NAME
        createCell(row, station.name);

        // LOCATION
        createCell(row, station.location);


        // STATUS
        const statusCell = document.createElement("td");

        const badge = document.createElement("span");

        badge.className = "table-status " + station.status;

        const labels = {
            open: "Open (Demo)",
            closed: "Closed (Demo)",
            unknown: "Not Verified"
        };

        badge.textContent =
            labels[station.status] || "Not Verified";

        statusCell.appendChild(badge);

        row.appendChild(statusCell);


        // ACTION BUTTONS
        const actionCell = document.createElement("td");


        // EDIT BUTTON
        const editButton = document.createElement("button");

        editButton.type = "button";

        editButton.className = "edit-station-btn";

        editButton.textContent = "✏️ Edit";

        editButton.addEventListener("click", function() {

            editStation(station.id);

        });


        // DELETE BUTTON
        const deleteButton = document.createElement("button");

        deleteButton.type = "button";

        deleteButton.className = "delete-station-btn";

        deleteButton.textContent = "🗑️ Delete";

        deleteButton.addEventListener("click", function() {

            deleteStation(station.id);

        });


        actionCell.appendChild(editButton);

        actionCell.appendChild(deleteButton);

        row.appendChild(actionCell);

        table.appendChild(row);

    });

    updateDashboardCounts();

}


// ======================================
// UPDATE DASHBOARD TOTALS
// ======================================

function updateDashboardCounts() {

    const total = adminStations.length;

    const open = adminStations.filter(
        station => station.status === "open"
    ).length;

    const closed = adminStations.filter(
        station => station.status === "closed"
    ).length;

    const cards = document.querySelectorAll(
        ".admin-stat-card h2"
    );

    if (cards.length >= 3) {

        cards[0].textContent = total;

        cards[1].textContent = open;

        cards[2].textContent = closed;

    }

}


// ======================================
// CLEAR FORM
// ======================================

function clearStationForm() {

    document.getElementById("stationForm").reset();

    document.getElementById("editStationId").value = "";

    document.getElementById("formTitle").textContent =
        "➕ Add New Gas Station";

    document.getElementById("stationMessage").textContent = "";

}


// ======================================
// EDIT STATION
// ======================================

function editStation(id) {

    const station = adminStations.find(
        item => item.id === id
    );

    if (!station) {
        alert("Station not found.");
        return;
    }

    document.getElementById("editStationId").value = station.id;

    document.getElementById("stationName").value = station.name;

    document.getElementById("stationLocation").value =
        station.location;

    document.getElementById("stationAvailability").value =
        station.status;

    document.getElementById("formTitle").textContent =
        "✏️ Edit Gas Station";

    document.getElementById("stationForm").scrollIntoView({
        behavior: "smooth",
        block: "center"
    });

}


// ======================================
// DELETE STATION
// ======================================

function deleteStation(id) {

    const station = adminStations.find(
        item => item.id === id
    );

    if (!station) {
        alert("Station not found.");
        return;
    }

    const confirmed = confirm(
        "Are you sure you want to delete " +
        station.name + "?"
    );

    if (!confirmed) {
        return;
    }

    const previous = adminStations;

    adminStations = adminStations.filter(
        item => item.id !== id
    );

    if (!saveStations()) {

        adminStations = previous;

        return;

    }

    clearStationForm();

    displayAdminStations();

    document.getElementById("stationMessage").textContent =
        "Gas station deleted successfully!";

}


// ======================================
// INITIALIZE ADMIN DASHBOARD
// ======================================

document.addEventListener("DOMContentLoaded", function() {

    adminStations = loadStations();

    displayAdminStations();


    // ==================================
    // SAVE FORM
    // ==================================

    const stationForm = document.getElementById("stationForm");

    if (!stationForm) {
        console.error("stationForm was not found.");
        return;
    }

    stationForm.addEventListener("submit", function(event) {

        event.preventDefault();

        const editId = document.getElementById(
            "editStationId"
        ).value;

        const name = document.getElementById(
            "stationName"
        ).value.trim();

        const location = document.getElementById(
            "stationLocation"
        ).value.trim();

        const status = document.getElementById(
            "stationAvailability"
        ).value;


        // VALIDATION
        if (!name || !location) {

            alert("Please complete all required fields.");

            return;

        }

        if (!["open", "closed", "unknown"].includes(status)) {

            alert("Invalid station status.");

            return;

        }


        // BACKUP CURRENT DATA
        const previous = adminStations.map(
            station => ({ ...station })
        );


        // EDIT EXISTING STATION
        if (editId !== "") {

            const station = adminStations.find(
                item => item.id === Number(editId)
            );

            if (!station) {

                alert("Station not found.");

                return;

            }

            station.name = name;

            station.location = location;

            station.status = status;

        } else {

            // ADD NEW STATION
            const newId = adminStations.reduce(
                (maximum, station) =>
                    Math.max(maximum, Number(station.id) || 0),
                0
            ) + 1;

            adminStations.push({

                id: newId,

                name: name,

                location: location,

                status: status

            });

        }


        // SAVE DATA
        if (!saveStations()) {

            adminStations = previous;

            return;

        }


        // REFRESH TABLE AND TOTALS
        displayAdminStations();
updateDashboardCounts();
window.dispatchEvent(new Event("stationsUpdated"));
        clearStationForm();

        document.getElementById("stationMessage").textContent =
            "Gas station saved successfully!";

    });


    // ==================================
    // CLEAR BUTTON
    // ==================================

    const clearButton = document.getElementById("clearStationBtn");

    if (clearButton) {

        clearButton.addEventListener(
            "click",
            clearStationForm
        );

    }

});