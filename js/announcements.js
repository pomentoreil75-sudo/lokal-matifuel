// =======================================
// MATI FUEL FINDER
// ANNOUNCEMENT MANAGEMENT
// LOCAL DEMONSTRATION
// =======================================

document.addEventListener("DOMContentLoaded", function () {

    const STORAGE_KEY = "matiFuelAnnouncements";

    const form = document.getElementById("announcementForm");
    const table = document.getElementById("announcementTable");
    const result = document.getElementById("announcementResult");

    const idInput = document.getElementById("announcementId");
    const titleInput = document.getElementById("announcementTitle");
    const categoryInput = document.getElementById("announcementCategory");
    const stationInput = document.getElementById("announcementStation");
    const messageInput = document.getElementById("announcementMessage");
    const statusInput = document.getElementById("announcementStatus");
    const clearButton = document.getElementById("clearAnnouncementBtn");

    if (!form || !table || !result) {
        return;
    }

    const categories = [
        "Fuel Price Update",
        "Station Closure",
        "Station Reopening",
        "Fuel Shortage",
        "General Advisory"
    ];


    // LOAD ANNOUNCEMENTS

    function loadAnnouncements() {

        try {
            const saved = localStorage.getItem(STORAGE_KEY);

            if (!saved) return [];

            const parsed = JSON.parse(saved);

            return Array.isArray(parsed) ? parsed : [];

        } catch (error) {
            console.error("Could not load announcements.", error);
            return [];
        }
    }

    let announcements = loadAnnouncements();


    // SAVE ANNOUNCEMENTS

    function saveAnnouncements() {

        try {
            localStorage.setItem(
                STORAGE_KEY,
                JSON.stringify(announcements)
            );

            return true;

        } catch (error) {
            result.textContent = "Unable to save announcement.";
            return false;
        }
    }


    // LOAD GAS STATIONS

    function loadStationOptions() {

        const previous = stationInput.value;

        stationInput.replaceChildren();

        const general = document.createElement("option");

        general.value = "";
        general.textContent =
            "All Stations / General Announcement";

        stationInput.appendChild(general);

        if (typeof adminStations === "undefined") {
            return;
        }

        adminStations.forEach(station => {

            const option = document.createElement("option");

            option.value = String(station.id);
            option.textContent = station.name;

            stationInput.appendChild(option);
        });

        if ([...stationInput.options].some(
            option => option.value === previous
        )) {
            stationInput.value = previous;
        }
    }


    // CREATE TABLE CELL

    function addCell(row, text) {

        const cell = document.createElement("td");

        cell.textContent = text;

        row.appendChild(cell);

        return cell;
    }


    // DISPLAY ANNOUNCEMENTS

    function displayAnnouncements() {

        table.replaceChildren();

        const sorted = [...announcements].sort(
            (a, b) => new Date(b.updatedAt) - new Date(a.updatedAt)
        );

        sorted.forEach(announcement => {

            const row = document.createElement("tr");

            addCell(row, announcement.title);

            addCell(row, announcement.category);

            addCell(row, announcement.stationName);

            const statusCell = document.createElement("td");

            const badge = document.createElement("span");

            badge.className =
                "announcement-status " + announcement.status;

            badge.textContent =
                announcement.status === "published"
                    ? "Published"
                    : "Draft";

            statusCell.appendChild(badge);
            row.appendChild(statusCell);

            addCell(
                row,
                new Date(announcement.updatedAt).toLocaleString()
            );


            // BUTTONS

            const actions = document.createElement("td");

            const editButton = document.createElement("button");

            editButton.type = "button";
            editButton.className = "edit-station-btn";
            editButton.textContent = "✏️ Edit";

            editButton.addEventListener("click", function () {
                editAnnouncement(announcement.id);
            });


            const deleteButton = document.createElement("button");

            deleteButton.type = "button";
            deleteButton.className = "delete-station-btn";
            deleteButton.textContent = "🗑️ Delete";

            deleteButton.addEventListener("click", function () {
                deleteAnnouncement(announcement.id);
            });

            actions.append(editButton, deleteButton);
            row.appendChild(actions);

            table.appendChild(row);
        });
    }


    // RESET FORM

    function clearForm() {

        form.reset();

        idInput.value = "";

        document.getElementById("announcementFormTitle")
            .textContent = "➕ Create New Announcement";

        result.textContent = "";
    }


    // EDIT ANNOUNCEMENT

    function editAnnouncement(id) {

        const announcement = announcements.find(
            item => item.id === id
        );

        if (!announcement) return;

        idInput.value = announcement.id;

        titleInput.value = announcement.title;

        categoryInput.value = announcement.category;

        stationInput.value = announcement.stationId || "";

        messageInput.value = announcement.message;

        statusInput.value = announcement.status;

        document.getElementById("announcementFormTitle")
            .textContent = "✏️ Edit Announcement";

        form.scrollIntoView({
            behavior: "smooth",
            block: "center"
        });
    }


    // DELETE ANNOUNCEMENT

    function deleteAnnouncement(id) {

        if (!confirm("Delete this announcement?")) {
            return;
        }

        const previous = announcements;

        announcements = announcements.filter(
            item => item.id !== id
        );

        if (!saveAnnouncements()) {
            announcements = previous;
            return;
        }

        clearForm();
        displayAnnouncements();

        result.textContent = "Announcement deleted successfully!";
    }


    // SAVE FORM

    form.addEventListener("submit", function (event) {

        event.preventDefault();

        const title = titleInput.value.trim();
        const category = categoryInput.value;
        const message = messageInput.value.trim();
        const status = statusInput.value;
        const stationId = stationInput.value;

        if (
            !title ||
            !message ||
            !categories.includes(category) ||
            !["draft", "published"].includes(status)
        ) {
            result.textContent =
                "Please complete all required fields correctly.";
            return;
        }

        let stationName = "All Stations";

        if (stationId) {

            const selectedStation =
                [...stationInput.options].find(
                    option => option.value === stationId
                );

            if (!selectedStation) {
                result.textContent = "Please select a valid station.";
                return;
            }

            stationName = selectedStation.textContent;
        }

        const previous = [...announcements];

        const existingId = idInput.value;

        if (existingId) {

            const announcement = announcements.find(
                item => item.id === existingId
            );

            if (!announcement) {
                result.textContent = "Announcement not found.";
                return;
            }

            announcements = announcements.map(item =>
                item.id === existingId
                    ? {
                        ...item,
                        title,
                        category,
                        stationId,
                        stationName,
                        message,
                        status,
                        updatedAt: new Date().toISOString()
                    }
                    : item
            );

        } else {

            announcements.push({
                id: crypto.randomUUID(),
                title,
                category,
                stationId,
                stationName,
                message,
                status,
                updatedAt: new Date().toISOString()
            });
        }

        if (!saveAnnouncements()) {
            announcements = previous;
            return;
        }

        displayAnnouncements();
        clearForm();

        result.textContent = "Announcement saved successfully (Demo)!";
    });


    // CLEAR BUTTON

    clearButton.addEventListener("click", clearForm);


    // REFRESH STATIONS WHEN UPDATED

    window.addEventListener("stationsUpdated", loadStationOptions);


    // INITIALIZE

    loadStationOptions();
    displayAnnouncements();

});