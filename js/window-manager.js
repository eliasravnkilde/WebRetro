let highestZIndex = 0;
const openWindows = new Map();
const APP_ICONS = {
    notepad: "assets/icons/notepad.svg",
    calculator: "assets/icons/calculator.svg",
    paint: "assets/icons/paint.svg",
    settings: "assets/icons/settings.svg",
};

function createWindow(appId, title) {
    if (openWindows.has(appId)) {
        const existingWindow = openWindows.get(appId);

        existingWindow.style.display = "flex";
        constrainWindow(existingWindow);

        focusWindow(existingWindow);

        return existingWindow;
    }

    const appWindow = document.createElement("section");

    appWindow.className = "app-window";
    appWindow.dataset.app = appId;

    appWindow.innerHTML = `
        <div class="title-bar">
            <div class="window-title-group">
                <img class="window-icon" alt="" draggable="false">
                <span class="window-title"></span>
            </div>

            <div class="window-controls">
                <button class="minimize-btn" aria-label="Minimize window">-</button>
                <button class="maximize-btn" aria-label="Maximize window">[ ]</button>
                <button class="close-btn" aria-label="Close window">X</button>
            </div>
        </div>

        <div class="window-content">
            application goes here.
        </div>
    `;

    const windowIcon = appWindow.querySelector(".window-icon");
    const iconPath = APP_ICONS[appId];

    if (iconPath) {
        windowIcon.src = iconPath;
    } else {
        windowIcon.hidden = true;
    }

    appWindow.querySelector(".window-title").textContent = title;

    const desktop = document.getElementById("desktop");
    desktop.appendChild(appWindow);

    const initialWidth = Math.min(
        appId === "paint" ? 560 : 400,
        desktop.clientWidth,
    );
    const initialHeight = Math.min(
        appId === "paint" ? 460 : 280,
        desktop.clientHeight,
    );

    appWindow.style.width = `${initialWidth}px`;
    appWindow.style.height = `${initialHeight}px`;
    appWindow.style.left = `${Math.max(
        0,
        Math.min(120, desktop.clientWidth - appWindow.offsetWidth),
    )}px`;
    appWindow.style.top = `${Math.max(
        0,
        Math.min(50, desktop.clientHeight - appWindow.offsetHeight),
    )}px`;
    constrainWindow(appWindow);

    appWindow.addEventListener("pointerdown", () => {
        focusWindow(appWindow);
    });

    const taskbarButton = createTaskbarButton(title, appWindow);

    appWindow.querySelector(".close-btn").addEventListener("click", () => {
        appWindow.remove();
        taskbarButton.remove();
        openWindows.delete(appId);
        focusTopWindow();
    });

    appWindow.querySelector(".minimize-btn").addEventListener("click", () => {
        minimizeWindow(appWindow);
    });

    makeDraggable(appWindow);
    makeMaximizable(appWindow);
    openWindows.set(appId, appWindow);
    focusWindow(appWindow);

    const content = appWindow.querySelector(".window-content");

    initializeApp(appId, content);

    return appWindow;
}

function focusWindow(appWindow) {
    document.querySelectorAll(".app-window").forEach((window) => {
        window.classList.remove("active");
    });

    appWindow.classList.add("active");

    highestZIndex++;
    appWindow.style.zIndex = highestZIndex;

    document.querySelectorAll(".taskbar-app").forEach((button) => {
        button.classList.toggle(
            "active",
            button.dataset.app === appWindow.dataset.app,
        );
    });
}

function focusTopWindow() {
    let topWindow = null;

    openWindows.forEach((appWindow) => {
        if (
            appWindow.style.display !== "none" &&
            (!topWindow ||
                Number(appWindow.style.zIndex) > Number(topWindow.style.zIndex))
        ) {
            topWindow = appWindow;
        }
    });

    if (topWindow) {
        focusWindow(topWindow);
        return;
    }

    document.querySelectorAll(".app-window").forEach((appWindow) => {
        appWindow.classList.remove("active");
    });

    document.querySelectorAll(".taskbar-app").forEach((button) => {
        button.classList.remove("active");
    });
}

function minimizeWindow(appWindow) {
    appWindow.style.display = "none";
    appWindow.classList.remove("active");

    focusTopWindow();
}

function constrainWindow(appWindow) {
    if (
        appWindow.classList.contains("maximized") ||
        appWindow.style.display === "none"
    ) {
        return;
    }

    const desktop = document.getElementById("desktop");

    const maxX = Math.max(0, desktop.clientWidth - appWindow.offsetWidth);

    const maxY = Math.max(0, desktop.clientHeight - appWindow.offsetHeight);

    const x = Math.max(0, Math.min(appWindow.offsetLeft, maxX));

    const y = Math.max(0, Math.min(appWindow.offsetTop, maxY));

    appWindow.style.left = x + "px";
    appWindow.style.top = y + "px";
}

window.addEventListener("resize", () => {
    openWindows.forEach((appWindow) => {
        constrainWindow(appWindow);
    });
});

function makeDraggable(appWindow) {
    const titleBar = appWindow.querySelector(".title-bar");

    let offsetX = 0;
    let offsetY = 0;
    let isDragging = false;

    titleBar.addEventListener("pointerdown", (event) => {
        if (event.button !== 0) return;
        if (event.target.closest("button")) return;
        if (appWindow.classList.contains("maximized")) return;

        const rect = appWindow.getBoundingClientRect();

        offsetX = event.clientX - rect.left;
        offsetY = event.clientY - rect.top;

        isDragging = true;

        titleBar.setPointerCapture(event.pointerId);
    });

    titleBar.addEventListener("pointermove", (event) => {
        if (!isDragging) return;

        const desktop = document.getElementById("desktop");
        const rect = desktop.getBoundingClientRect();

        const maxLeft = rect.width - appWindow.offsetWidth;
        const maxTop = rect.height - appWindow.offsetHeight;

        const left = event.clientX - rect.left - offsetX;
        const top = event.clientY - rect.top - offsetY;

        appWindow.style.left = `${Math.max(0, Math.min(left, maxLeft))}px`;
        appWindow.style.top = `${Math.max(0, Math.min(top, maxTop))}px`;
    });

    function stopDragging() {
        isDragging = false;
    }

    titleBar.addEventListener("pointerup", stopDragging);
    titleBar.addEventListener("pointercancel", stopDragging);
    titleBar.addEventListener("lostpointercapture", stopDragging);
}

function createTaskbarButton(title, appWindow) {
    const button = document.createElement("button");

    button.className = "taskbar-app";
    button.dataset.app = appWindow.dataset.app;
    button.textContent = title;

    button.addEventListener("click", () => {
        if (appWindow.style.display === "none") {
            appWindow.style.display = "flex";
            constrainWindow(appWindow);
            focusWindow(appWindow);
        } else if (appWindow.classList.contains("active")) {
            minimizeWindow(appWindow);
        } else {
            focusWindow(appWindow);
        }
    });

    document.getElementById("taskbar-apps").appendChild(button);

    return button;
}

function makeMaximizable(appWindow) {
    let previousBounds = null;

    const button = appWindow.querySelector(".maximize-btn");

    button.addEventListener("click", () => {
        if (appWindow.classList.contains("maximized")) {
            Object.assign(appWindow.style, previousBounds);

            appWindow.classList.remove("maximized");
            constrainWindow(appWindow);

            button.textContent = "[ ]";
            button.setAttribute("aria-label", "Maximize window");
        } else {
            previousBounds = {
                left: appWindow.style.left,
                top: appWindow.style.top,
                width: appWindow.style.width,
                height: appWindow.style.height,
            };
            appWindow.classList.add("maximized");
            Object.assign(appWindow.style, {
                left: "0px",
                top: "0px",
                width: "100%",
                height: "100%",
            });

            button.textContent = "[×]";
            button.setAttribute("aria-label", "Restore window");
        }
    });

    // Double click the title bar to toggle maximization
    appWindow
        .querySelector(".title-bar")
        .addEventListener("dblclick", (event) => {
            if (event.button !== 0) return;
            if (event.target.closest("button")) return;
            if (appWindow.classList.contains("maximized")) {
                Object.assign(appWindow.style, previousBounds);

                appWindow.classList.remove("maximized");
                constrainWindow(appWindow);

                button.textContent = "[ ]";
                button.setAttribute("aria-label", "Maximize window");
            } else {
                previousBounds = {
                    left: appWindow.style.left,
                    top: appWindow.style.top,
                    width: appWindow.style.width,
                    height: appWindow.style.height,
                };
                appWindow.classList.add("maximized");
                Object.assign(appWindow.style, {
                    left: "0px",
                    top: "0px",
                    width: "100%",
                    height: "100%",
                });

                button.textContent = "[×]";
                button.setAttribute("aria-label", "Restore window");
            }
        });
}

function initializeApp(appId, container) {
    switch (appId) {
        case "notepad":
            initNotepad(container);
            break;

        case "calculator":
            initCalculator(container);
            break;

        case "paint":
            initPaint(container);
            break;

        case "settings":
            initSettings(container);
            break;

        default:
            container.textContent =
                "This application is currently not avalible";
    }
}
