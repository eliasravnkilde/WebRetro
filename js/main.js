const desktopIcons = document.querySelectorAll('.desktop-icon');
const desktop = document.getElementById('desktop');

desktop.addEventListener('click', (event) => {
    if (!event.target.closest('.desktop-icon')) {
        desktopIcons.forEach(icon => {
            icon.classList.remove('selected');
        });
    }
});

desktopIcons.forEach(icon => {
    icon.addEventListener('click', () => {
        desktopIcons.forEach(otherIcon => {
            otherIcon.classList.remove('selected');
        });
        icon.classList.add('selected');
    });

    icon.addEventListener("dblclick", () => {
        createWindow(icon.dataset.app, icon.querySelector('.icon-label').textContent);
        console.log(`Opening ${icon.dataset.app}...`);
    });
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