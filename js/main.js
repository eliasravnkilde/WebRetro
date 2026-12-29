const desktopIcons = document.querySelectorAll('.desktop-icon');
const desktop = document.getElementById('desktop');
const startButton = document.getElementById('start-button');
const startMenu = document.getElementById('start-menu');
const startMenuItems = document.querySelectorAll(".start-menu-item[data-app]");
const shutdownButton = document.getElementById('shutdown-button');

loadSettings();
applySettings();

desktop.addEventListener('click', (event) => {
    if (!event.target.closest('.desktop-icon')) {
        desktopIcons.forEach(icon => {
            icon.classList.remove('selected');
        });
    }
});

function launchDesktopIcon(icon) {
    const appId = icon.dataset.app;
    const title = icon.querySelector(".icon-label").textContent;

    createWindow(appId, title);
    console.log(`Opening ${appId}...`);
}

desktopIcons.forEach(icon => {
    icon.addEventListener('click', () => {
        desktopIcons.forEach(otherIcon => {
            otherIcon.classList.remove('selected');
        });
        icon.classList.add('selected');
    });

    icon.addEventListener("pointerup", (event) => {
        if (event.pointerType === "touch") {
            launchDesktopIcon(icon);
        }
    });

    icon.addEventListener("dblclick", () => {
        launchDesktopIcon(icon);
    });
});

function openStartMenu() {
    startMenu.hidden = false
    startButton.classList.add('pressed');
    startButton.setAttribute('aria-expanded', 'true');
}

function closeStartMenu() {
    startMenu.hidden = true
    startButton.classList.remove('pressed');
    startButton.setAttribute('aria-expanded', 'false)');
}

startButton.addEventListener('click', () => {
    if (startMenu.hidden) {
        openStartMenu();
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

document.addEventListener('click', (event) => {
    const clickedInsideMenu = startMenu.contains(event.target);
    const clickedStartButton = startButton.contains(event.target);

    if (!clickedInsideMenu && !clickedStartButton) {
        closeStartMenu();
    }
});

document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
        closeStartMenu();
    }
});

shutdownButton.addEventListener("click", () => {
    closeStartMenu();

    document.getElementById("shutdown-dialog")
        .showModal();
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

    document.getElementById('clock').textContent = time;
    document.getElementById('clock').title = date;
}

updateClock();

setInterval(updateClock, 1000);

initializePowerControls();
bootSystem();