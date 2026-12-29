function sleep(milliseconds) {
    return new Promise((resolve) => {
        setTimeout(resolve, milliseconds);
    });
}

async function example() {
    console.log("Starting");

    await sleep(1000);

    console.log("One second later");
}

let isBooting = false;

async function bootSystem() {
    if (isBooting) return;

    isBooting = true;

    const bootScreen =
        document.getElementById("boot-screen");

    const bios =
        document.getElementById("bios-screen");

    const startup =
        document.getElementById("startup-screen");

    const messages =
        document.getElementById("bios-messages");

    const powerOff =
        document.getElementById("power-off-screen");

    powerOff.hidden = true;
    bootScreen.hidden = false;

    bios.hidden = false;
    startup.hidden = true;

    messages.textContent = "";

    const screenResolution =
        `${window.innerWidth} x ${window.innerHeight}`;

    const registeredApplications =
        document.querySelectorAll(".desktop-icon").length;

    const startupMessages = [
        "Initializing WebRetro BIOS...",
        `Screen resolution ........ ${screenResolution}`,
        "Memory check ............ OK",
        "Checking local storage ... OK",
        `Registered applications . ${registeredApplications}`,
        "Loading applications .... OK",
        "Starting desktop environment..."
    ];

    for (const message of startupMessages) {
        messages.textContent += message + "\n";

        await sleep(300);
    }

    bios.hidden = true;
    startup.hidden = false;

    await sleep(1500);

    bootScreen.hidden = true;

    isBooting = false;
}

function initializePowerControls() {
    const dialog =
        document.getElementById("shutdown-dialog");

    const confirmButton =
        document.getElementById("shutdown-confirm");

    const cancelButton =
        document.getElementById("shutdown-cancel");

    cancelButton.addEventListener("click", () => {
        dialog.close();
    });

    confirmButton.addEventListener("click", () => {
        const action = dialog.querySelector(
            'input[name="power-action"]:checked'
        ).value;

        dialog.close();

        if (action === "restart") {
            window.location.reload();
        } else {
            shutdownSystem();
        }
    });

    document.getElementById("power-on-button")
    .addEventListener("click", () => {
        window.location.reload();
    });
}

function shutdownSystem() {
    const desktop =
        document.getElementById("desktop");

    const taskbar =
        document.getElementById("taskbar");

    desktop.inert = true;
    taskbar.inert = true;

    document.getElementById("power-off-screen")
        .hidden = false;
}
