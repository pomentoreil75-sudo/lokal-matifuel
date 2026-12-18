// PUBLIC ANNOUNCEMENTS
// SAME-BROWSER DEMONSTRATION

document.addEventListener("DOMContentLoaded", function () {

    const container =
        document.getElementById("publicAnnouncementList");

    if (!container) return;

    let announcements = [];

    try {

        const saved =
            localStorage.getItem("matiFuelAnnouncements");

        const parsed = saved ? JSON.parse(saved) : [];

        announcements = Array.isArray(parsed) ? parsed : [];

    } catch (error) {

        console.error("Unable to load announcements.", error);

    }


    // ONLY SHOW PUBLISHED ANNOUNCEMENTS

    announcements = announcements
        .filter(item => item.status === "published")
        .sort(
            (a, b) =>
                new Date(b.updatedAt) - new Date(a.updatedAt)
        );

    container.replaceChildren();

    if (announcements.length === 0) {

        const message = document.createElement("p");

        message.textContent =
            "No published announcements available.";

        container.appendChild(message);

        return;
    }


    announcements.forEach(item => {

        const card = document.createElement("article");

        card.className = "public-announcement-card";


        const category = document.createElement("span");

        category.className = "announcement-category";
        category.textContent = item.category;


        const title = document.createElement("h3");

        title.textContent = item.title;


        const station = document.createElement("p");

        station.textContent =
            "⛽ " + (item.stationName || "All Stations");


        const message = document.createElement("p");

        message.textContent = item.message;


        const date = document.createElement("small");

        date.textContent =
            "Updated: " +
            new Date(item.updatedAt).toLocaleString();


        card.append(
            category,
            title,
            station,
            message,
            date
        );

        container.appendChild(card);
    });

});