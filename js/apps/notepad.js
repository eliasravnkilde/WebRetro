function initNotepad(container) {
    container.classList.add("notepad-app");

    container.innerHTML = `
        <div class="notepad-menu-bar">
            <div class="notepad-menu">
                <button class="notepad-menu-trigger" type="button" aria-expanded="false">File</button>
                <div class="notepad-dropdown" hidden>
                    <button class="notepad-menu-item notepad-new" type="button"><span>New</span><span>Ctrl+N</span></button>
                    <button class="notepad-menu-item notepad-save" type="button"><span>Save</span><span>Ctrl+S</span></button>
                    <button class="notepad-menu-item notepad-download" type="button"><span>Download...</span></button>
                    <hr>
                    <button class="notepad-menu-item notepad-exit" type="button"><span>Exit</span></button>
                </div>
            </div>
            <div class="notepad-menu">
                <button class="notepad-menu-trigger" type="button" aria-expanded="false">Edit</button>
                <div class="notepad-dropdown" hidden>
                    <button class="notepad-menu-item notepad-select-all" type="button"><span>Select all</span><span>Ctrl+A</span></button>
                </div>
            </div>
            <div class="notepad-menu">
                <button class="notepad-menu-trigger" type="button" aria-expanded="false">Help</button>
                <div class="notepad-dropdown" hidden>
                    <button class="notepad-menu-item notepad-about" type="button"><span>About Notepad</span></button>
                </div>
            </div>
        </div>

        <textarea
            class="notepad-editor"
            spellcheck="false"
            aria-label="Notepad document"
            placeholder="Start typing..."
        ></textarea>

        <div class="notepad-statusbar">
            <span class="notepad-status">Ready</span>
            <span class="notepad-count">0 characters</span>
        </div>
    `;

    const editor = container.querySelector(".notepad-editor");
    const status = container.querySelector(".notepad-status");
    const count = container.querySelector(".notepad-count");
    const newButton = container.querySelector(".notepad-new");
    const saveButton = container.querySelector(".notepad-save");
    const downloadButton = container.querySelector(".notepad-download");

    const storageKey = "webretro.notepad.content";

    function updateCount() {
        count.textContent = `${editor.value.length} characters`;
    }

    try {
        editor.value = localStorage.getItem(storageKey) ?? "";
    } catch (error) {
        editor.value = "";
        console.warn("Notepad storage error:", error);
    }
    updateCount();

    function saveDocument() {
        try {
            localStorage.setItem(storageKey, editor.value);

            status.textContent = "Saved";
        } catch (error) {
            status.textContent = "Unable to save document";

            console.warn("Notepad storage error:", error);
        }
    }

    editor.addEventListener("input", () => {
        updateCount();
        saveDocument();
    });

    saveButton.addEventListener("click", saveDocument);

    newButton.addEventListener("click", () => {
        if (editor.value !== "") {
            const confirmed = confirm(
                "Create a new document? This will clear the current text.",
            );

            if (!confirmed) return;
        }

        editor.value = "";

        saveDocument();
        updateCount();

        editor.focus();
    });

    editor.addEventListener("keydown", (event) => {
        if (
            (event.ctrlKey || event.metaKey) &&
            event.key.toLowerCase() === "n"
        ) {
            event.preventDefault();
            newButton.click();
        }
        if (
            (event.ctrlKey || event.metaKey) &&
            event.key.toLowerCase() === "s"
        ) {
            event.preventDefault(); // stops the browser's Save Page dialog
            saveDocument();
        }
        if (
            (event.ctrlKey || event.metaKey) &&
            event.key.toLowerCase() === "a"
        ) {
            event.preventDefault();
            editor.select();
        }
    });

    function downloadDocument() {
        const filename = prompt("Choose a filename");
        if (!filename) return;

        const blob = new Blob([editor.value], {
            type: "text/plain;charset=utf-8",
        });

        const url = URL.createObjectURL(blob);

        const link = document.createElement("a");

        link.href = url;
        link.download = filename;

        document.body.appendChild(link);
        link.click();
        link.remove();

        setTimeout(() => {
            URL.revokeObjectURL(url);
        }, 1000);

        status.textContent = "Document exported";
    }

    downloadButton.addEventListener("click", downloadDocument);

    const menus = [...container.querySelectorAll(".notepad-menu")];

    function closeMenus() {
        menus.forEach((menu) => {
            menu.querySelector(".notepad-dropdown").hidden = true;
            menu.querySelector(".notepad-menu-trigger").setAttribute(
                "aria-expanded",
                "false",
            );
        });
    }

    menus.forEach((menu) => {
        const trigger = menu.querySelector(".notepad-menu-trigger");
        const dropdown = menu.querySelector(".notepad-dropdown");

        trigger.addEventListener("click", () => {
            const shouldOpen = dropdown.hidden;
            closeMenus();
            dropdown.hidden = !shouldOpen;
            trigger.setAttribute("aria-expanded", String(shouldOpen));
        });

        dropdown.querySelectorAll(".notepad-menu-item").forEach((item) => {
            item.addEventListener("click", closeMenus);
        });
    });

    document.addEventListener("click", (event) => {
        if (!event.target.closest(".notepad-menu")) closeMenus();
    });

    container.querySelector(".notepad-exit").addEventListener("click", () => {
        closeMenus();
        container.closest(".app-window")?.querySelector(".close-btn")?.click();
    });

    container
        .querySelector(".notepad-select-all")
        .addEventListener("click", () => {
            editor.select();
            editor.focus();
            closeMenus();
        });

    container.querySelector(".notepad-about").addEventListener("click", () => {
        status.textContent = "Notepad — A simple text editor";
        closeMenus();
    });
}
