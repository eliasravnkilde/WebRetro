const desktopIcons = document.querySelectorAll(".desktop-icon");
const desktop = document.getElementById("desktop");
const startButton = document.getElementById("start-button");
const startMenu = document.getElementById("start-menu");
const startMenuItems = document.querySelectorAll(".start-menu-item[data-app]");
const shutdownButton = document.getElementById("shutdown-button");
const shutdownDialog = document.getElementById("shutdown-dialog");

loadSettings();
applySettings();

desktop.addEventListener("click", (event) => {
    if (!event.target.closest(".desktop-icon")) {
        desktopIcons.forEach((icon) => {
            icon.classList.remove("selected");
        });
    }
});

function launchDesktopIcon(icon) {
    const appId = icon.dataset.app;
    const title = icon.querySelector(".icon-label").textContent;

    createWindow(appId, title);
}

desktopIcons.forEach((icon) => {
    icon.addEventListener("click", () => {
        desktopIcons.forEach((otherIcon) => {
            otherIcon.classList.remove("selected");
        });
        icon.classList.add("selected");
    });

    icon.addEventListener("pointerup", (event) => {
        if (event.pointerType === "touch") {
            launchDesktopIcon(icon);
        }
    });

    icon.addEventListener("keydown", (event) => {
        if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            launchDesktopIcon(icon);
        }
    });

    icon.addEventListener("dblclick", () => {
        launchDesktopIcon(icon);
    });
});

function openStartMenu() {
    startMenu.hidden = false;
    startButton.classList.add("pressed");
    startButton.setAttribute("aria-expanded", "true");
}

function closeStartMenu() {
    startMenu.hidden = true;
    startButton.classList.remove("pressed");
    startButton.setAttribute("aria-expanded", "false");
}

startButton.addEventListener("click", (event) => {
    if (startMenu.hidden) {
        openStartMenu();
        if (event.detail === 0) {
            startMenuItems[0]?.focus();
        }
    } else {
        closeStartMenu();
    }
});

startMenuItems.forEach((item) => {
    item.addEventListener("click", () => {
        const appId = item.dataset.app;
        const title = item.dataset.title;

        createWindow(appId, title);

        closeStartMenu();
    });
});

document.addEventListener("click", (event) => {
    const clickedInsideMenu = startMenu.contains(event.target);
    const clickedStartButton = startButton.contains(event.target);

    if (!clickedInsideMenu && !clickedStartButton) {
        closeStartMenu();
    }
});

document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !startMenu.hidden) {
        closeStartMenu();
        startButton.focus();
    }
});

shutdownButton.addEventListener("click", () => {
    closeStartMenu();

    shutdownDialog.showModal();
});

shutdownDialog.addEventListener("close", () => {
    startButton.focus();
});

shutdownDialog.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
        event.preventDefault();
        shutdownDialog.close();
    }
});

function updateClock() {
    const now = new Date();

    const time = now.toLocaleTimeString("en-GB", {
        hour: "2-digit",
        minute: "2-digit",
    });

    const date = now.toLocaleDateString("en-GB", {
        weekday: "short",
        day: "2-digit",
        month: "short",
        year: "numeric",
    });

    document.getElementById("clock").textContent = time;
    document.getElementById("clock").title = date;
}

updateClock();

setInterval(updateClock, 1000);

initializePowerControls();
bootSystem();
