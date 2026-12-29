let highestZIndex = 0;
const openWindows = new Map();

function createWindow(appId, title) {
    if (openWindows.has(appId)) {
        const existingWindow = openWindows.get(appId);

        existingWindow.style.display = 'flex';

        focusWindow(existingWindow);

        return existingWindow;
    }

    const appWindow = document.createElement('section');

    appWindow.className = 'app-window';
    appWindow.dataset.app = appId;

    appWindow.innerHTML = `
        <div class="title-bar">
            <span class="window-title"></span>

            <div class="window-controls">
                <button class="minimize-btn">-</button>
                <button class="maximize-btn">[ ]</button>
                <button class="close-btn">X</button>
            </div>
        </div>

        <div class="window-content">
            application goes here.
        </div>
    `;

    appWindow.querySelector('.window-title').textContent = title;

    document.getElementById('desktop').appendChild(appWindow);

    appWindow.addEventListener('pointerdown', () => {
        focusWindow(appWindow);
    });

    const taskbarButton = createTaskbarButton(title, appWindow);

        appWindow.querySelector(".close-btn")
        .addEventListener("click", () => {
            appWindow.remove();
            taskbarButton.remove();
            openWindows.delete(appId);
        });

        appWindow.querySelector(".minimize-btn")
        .addEventListener("click", () => {
            appWindow.style.display = "none";
        });

    makeDraggable(appWindow);
    makeMaximizable(appWindow);
    openWindows.set(appId, appWindow);

    const content = appWindow.querySelector(".window-content")

    initializeApp(appId, content)

    return appWindow;
}

function focusWindow(appWindow) {
    document.querySelectorAll('.app-window').forEach(window => {
        window.classList.remove('active');
    });

    appWindow.classList.add('active');

    highestZIndex++;
    appWindow.style.zIndex = highestZIndex;
}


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
        button.textContent = title;

        button.addEventListener("click", () => {
            if (appWindow.style.display === "none") {
                appWindow.style.display = "flex";
                focusWindow(appWindow);
            } else if (
                Number(appWindow.style.zIndex) === highestZIndex
            ) {
                appWindow.style.display = "none";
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

                button.textContent = "[ ]";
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
            }
        });

    // Double click the title bar to toggle maximization
    appWindow.querySelector(".title-bar").addEventListener("dblclick", (event) => {
        if (event.button !== 0) return;
        if (event.target.closest("button")) return;
        if (appWindow.classList.contains("maximized")) {
            
            Object.assign(appWindow.style, previousBounds);

            appWindow.classList.remove("maximized");

            button.textContent = "[ ]";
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
        }
    });
}

function initializeApp(appId, container) { 
    switch (appId) {
        case "notepad":
            initNotepad(container)
            break;

        case "calculator":
            initCalculator(container)
            break;

        case "paint":
            initPaint(container)
            break;

        case "settings":
            initSettings(container)
            break;

        default:
            container.textContent = "This application is currently not avalible"
    }
}