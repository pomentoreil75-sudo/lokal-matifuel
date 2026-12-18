// =======================================
// MATI FUEL FINDER
// FUEL AVAILABILITY MANAGEMENT
// LOCAL DEMONSTRATION ONLY
// =======================================

document.addEventListener("DOMContentLoaded", function () {

    const stationSelect =
        document.getElementById("availabilityStation");

    const form =
        document.getElementById("availabilityForm");

    const table =
        document.getElementById("availabilityTable");

    const message =
        document.getElementById("availabilityMessage");

    const regular =
        document.getElementById("regularAvailability");

    const premium =
        document.getElementById("premiumAvailability");

    const diesel =
        document.getElementById("dieselAvailability");

    const clearButton =
        document.getElementById("clearAvailabilityBtn");


    // CHECK REQUIRED ELEMENTS

    if (
        !stationSelect ||
        !form ||
        !table ||
        !message ||
        !regular ||
        !premium ||
        !diesel ||
        !clearButton
    ) {
        console.error("Fuel availability elements not found.");
        return;
    }


    // USE STATIONS FROM admin.js

    function getStations() {

        if (
            typeof adminStations !== "undefined" &&
            Array.isArray(adminStations)
        ) {
            return adminStations;
        }

        return [];
    }


    // DISPLAY STATION OPTIONS

    function loadStationOptions() {

        const selectedId = stationSelect.value;

        stationSelect.replaceChildren();

        const firstOption = document.createElement("option");

        firstOption.value = "";
        firstOption.textContent = "-- Select Station --";

        stationSelect.appendChild(firstOption);

        getStations().forEach(station => {

            const option = document.createElement("option");

            option.value = String(station.id);
            option.textContent = station.name;

            stationSelect.appendChild(option);

        });

        if (
            [...stationSelect.options].some(
                option => option.value === selectedId
            )
        ) {
            stationSelect.value = selectedId;
        }
    }


    // FORMAT AVAILABILITY

    function getAvailabilityText(status) {

        if (status === "available") {
            return "Available";
        }

        if (status === "unavailable") {
            return "Unavailable";
        }

        return "Not Verified";
    }


    // CREATE TABLE CELLS

    function addCell(row, text) {

        const cell = document.createElement("td");

        cell.textContent = text;

        row.appendChild(cell);

        return cell;
    }


    // CREATE STATUS BADGE

    function addAvailabilityBadge(row, status) {

        const cell = document.createElement("td");

        const badge = document.createElement("span");

        const validStatus = [
            "available",
            "unavailable"
        ].includes(status) ? status : "unknown";

        badge.className =
            "availability-badge " + validStatus;

        badge.textContent =
            getAvailabilityText(validStatus);

        cell.appendChild(badge);

        row.appendChild(cell);
    }


    // DISPLAY AVAILABILITY RECORDS

    function displayAvailability() {

        table.replaceChildren();

        getStations().forEach(station => {

            const row = document.createElement("tr");

            const availability =
                station.fuelAvailability || {};

            addCell(row, station.name);

            addAvailabilityBadge(
                row,
                availability.regular
            );

            addAvailabilityBadge(
                row,
                availability.premium
            );

            addAvailabilityBadge(
                row,
                availability.diesel
            );

            const lastUpdated =
                station.availabilityUpdatedAt
                    ? new Date(
                        station.availabilityUpdatedAt
                    ).toLocaleString()
                    : "Not Updated";

            addCell(row, lastUpdated);


            // EDIT BUTTON

            const actionCell =
                document.createElement("td");

            const editButton =
                document.createElement("button");

            editButton.type = "button";

            editButton.className = "edit-price-btn";

            editButton.textContent = "✏️ Edit";

            editButton.addEventListener("click", function () {

                stationSelect.value = String(station.id);

                loadSelectedAvailability();

                form.scrollIntoView({
                    behavior: "smooth",
                    block: "center"
                });

            });

            actionCell.appendChild(editButton);

            row.appendChild(actionCell);

            table.appendChild(row);

        });
    }


    // LOAD SELECTED STATION AVAILABILITY

    function loadSelectedAvailability() {

        const station = getStations().find(
            item => String(item.id) === stationSelect.value
        );

        regular.value = "unknown";
        premium.value = "unknown";
        diesel.value = "unknown";

        if (!station) {
            return;
        }

        const availability =
            station.fuelAvailability || {};

        regular.value = [
            "available",
            "unavailable"
        ].includes(availability.regular)
            ? availability.regular
            : "unknown";

        premium.value = [
            "available",
            "unavailable"
        ].includes(availability.premium)
            ? availability.premium
            : "unknown";

        diesel.value = [
            "available",
            "unavailable"
        ].includes(availability.diesel)
            ? availability.diesel
            : "unknown";
    }


    // SAVE AVAILABILITY

    form.addEventListener("submit", function (event) {

        event.preventDefault();

        const station = getStations().find(
            item => String(item.id) === stationSelect.value
        );

        if (!station) {

            message.textContent =
                "Please select a gasoline station.";

            return;
        }


        // BACKUP VALUES BEFORE SAVING

        const oldAvailability = station.fuelAvailability;

        const oldUpdatedAt = station.availabilityUpdatedAt;


        // UPDATE RECORD

        station.fuelAvailability = {
            regular: regular.value,
            premium: premium.value,
            diesel: diesel.value
        };

        station.availabilityUpdatedAt =
            new Date().toISOString();


        // SAVE USING admin.js

        if (!saveStations()) {

            station.fuelAvailability = oldAvailability;

            station.availabilityUpdatedAt = oldUpdatedAt;

            message.textContent =
                "Unable to save fuel availability.";

            return;
        }


        message.textContent =
            "Fuel availability saved successfully (Demo)!";

        displayAvailability();

    });


    // LOAD SELECTED RECORD

    stationSelect.addEventListener(
        "change",
        loadSelectedAvailability
    );


    // CLEAR FORM

    clearButton.addEventListener("click", function () {

        form.reset();

        message.textContent = "";

    });


    // REFRESH WHEN STATIONS ARE ADDED OR DELETED

    window.addEventListener("stationsUpdated", function () {

        loadStationOptions();

        loadSelectedAvailability();

        displayAvailability();

    });


    // INITIAL LOAD

    loadStationOptions();

    displayAvailability();

});