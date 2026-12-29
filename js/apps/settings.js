
const SETTINGS_KEY = "webretro.settings";

const DEFAULT_SETTINGS = {
    backgroundColor: "#008080",
    wallpaper: "none",
    accentColor: "#000080",
    desktopIconSize: "medium"
};

let systemSettings = { ...DEFAULT_SETTINGS };

const DESKTOP_ICON_SIZES = {
    small: "24px",
    medium: "32px",
    large: "48px"
};

function loadSettings() {
    try {
        const saved = localStorage.getItem(SETTINGS_KEY);

        systemSettings = {
            ...DEFAULT_SETTINGS,
            ...(saved ? JSON.parse(saved) : {})
        };
    } catch (error) {
        console.warn("Could not load settings:", error);

        systemSettings = { ...DEFAULT_SETTINGS };
    }
}

function saveSettings() {
    try {
        localStorage.setItem(
            SETTINGS_KEY,
            JSON.stringify(systemSettings)
        );

        return true;
    } catch (error) {
        console.warn("Could not save settings:", error);

        return false;
    }
}

const WALLPAPERS = {
    none: "none",

    grid: `
        linear-gradient(#ffffff25 1px, transparent 1px),
        linear-gradient(90deg, #ffffff25 1px, transparent 1px)
    `,

    sunset: `
        linear-gradient(160deg, #24104f, #be3971, #ffc078)
    `,

    night: `
        radial-gradient(ellipse at 70% 20%, #344b80, #080e25)
    `,

    checker: `
        repeating-conic-gradient(
            #ffffff20 0% 25%,
            transparent 0% 50%
        )
    `
};

function applySettings() {
    const desktop = document.getElementById("desktop");
    const desktopIconSize =
        DESKTOP_ICON_SIZES[systemSettings.desktopIconSize];

    desktop.style.backgroundColor =
        systemSettings.backgroundColor;

    desktop.style.backgroundImage =
        WALLPAPERS[systemSettings.wallpaper] ?? "none";

    switch (systemSettings.wallpaper) {
        case "grid":
            desktop.style.backgroundSize = "24px 24px";
            break;

        case "checker":
            desktop.style.backgroundSize = "40px 40px";
            break;

        default:
            desktop.style.backgroundSize = "cover";
    }

    document.documentElement.style.setProperty(
        "--accent-color",
        systemSettings.accentColor
    );

    document.documentElement.style.setProperty(
        "--desktop-icon-size",
        typeof desktopIconSize === "string"
            ? desktopIconSize
            : DESKTOP_ICON_SIZES.medium
    );
}

function initSettings(container) {
    container.classList.add("settings-app");

    container.innerHTML = `
        <h3>Display Properties</h3>

        <div class="settings-preview">
            <div class="preview-window">
                <div class="preview-title">WebRetro</div>
                <div class="preview-content"></div>
            </div>

            <div class="preview-taskbar">Start</div>
        </div>

        <fieldset>
            <legend>Desktop background</legend>

            <label>
                Wallpaper
                <select class="settings-wallpaper">
                    <option value="none">None</option>
                    <option value="grid">Retro Grid</option>
                    <option value="sunset">Sunset</option>
                    <option value="night">Midnight</option>
                    <option value="checker">Checkerboard</option>
                </select>
            </label>

            <label>
                Background color
                <input type="color"
                    class="settings-background">
            </label>
        </fieldset>

        <fieldset>
            <legend>Appearance</legend>

            <label>
                Title bar color
                <input type="color"
                    class="settings-accent">
            </label>

            <label>
                Desktop icon size
                <select class="settings-icon-size">
                    <option value="small">Small</option>
                    <option value="medium">Medium</option>
                    <option value="large">Large</option>
                </select>
            </label>
        </fieldset>

        <div class="settings-actions">
            <button data-action="reset">Defaults</button>
            <button data-action="factory-reset">Factory Reset</button>
            <button data-action="cancel">Cancel</button>
            <button data-action="apply">Apply</button>
        </div>

        <div class="settings-status">Ready</div>
    `;

    const wallpaper = container.querySelector(
        ".settings-wallpaper"
    );

    const background = container.querySelector(
        ".settings-background"
    );

    const accent = container.querySelector(
        ".settings-accent"
    );

    const iconSize = container.querySelector(
        ".settings-icon-size"
    );

    const preview = container.querySelector(
        ".settings-preview"
    );

    const status = container.querySelector(
        ".settings-status"
    );

    function updatePreview() {
        preview.style.backgroundColor = background.value;

        preview.style.backgroundImage =
            WALLPAPERS[wallpaper.value] ?? "none";

        if (wallpaper.value === "grid") {
            preview.style.backgroundSize = "12px 12px";
        } else if (wallpaper.value === "checker") {
            preview.style.backgroundSize = "20px 20px";
        } else {
            preview.style.backgroundSize = "cover";
        }

        preview.querySelector(".preview-title")
            .style.backgroundColor = accent.value;
    }

    function populateForm(settings) {
        wallpaper.value = settings.wallpaper;
        background.value = settings.backgroundColor;
        accent.value = settings.accentColor;
        iconSize.value = settings.desktopIconSize;

        updatePreview();
    }

        wallpaper.addEventListener("change", updatePreview);
        background.addEventListener("input", updatePreview);
        accent.addEventListener("input", updatePreview);

        populateForm(systemSettings);


    function applyChanges() {
        systemSettings = {
            ...systemSettings,
            wallpaper: wallpaper.value,
            backgroundColor: background.value,
            accentColor: accent.value,
            desktopIconSize: iconSize.value
        };

        applySettings();

        const saved = saveSettings();

        status.textContent = saved
            ? "Settings saved successfully"
            : "Applied, but could not save settings";
    }

    container.querySelector('[data-action="apply"]')
        .addEventListener("click", applyChanges);

    container.querySelector('[data-action="cancel"]')
    .addEventListener("click", () => {
        populateForm(systemSettings);

        status.textContent = "Changes discarded";
    });

    
    container.querySelector('[data-action="reset"]')
        .addEventListener("click", () => {
            populateForm(DEFAULT_SETTINGS);

            status.textContent =
                "Defaults selected. Click Apply.";
        });

        container.querySelector('[data-action="factory-reset"]')
        
    .addEventListener("click", () => {
        const confirmed = confirm(
            "Reset WebRetro? All saved settings " +
            "and Notepad text will be deleted."
        );

        if (!confirmed) return;

        localStorage.removeItem(SETTINGS_KEY);

        localStorage.removeItem(
            "webretro.notepad.content"
        );

        window.location.reload();
    });
}
