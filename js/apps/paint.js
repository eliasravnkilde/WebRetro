
function initPaint(container) {
    container.classList.add("paint-app");
    container.tabIndex = 0;

    container.addEventListener("pointerdown", () => {
        container.focus();
    });

    container.innerHTML = `
        <div class="paint-toolbar">
            <button data-action="undo">Undo</button>
            <button data-action="redo">Redo</button>
            <button data-action="clear">Clear</button>
            <button data-action="save">Save PNG</button>
        </div>

        <div class="paint-workspace">
            <div class="paint-tools">
                <button data-tool="brush">Brush</button>
                <button data-tool="eraser">Eraser</button>

                <hr>

                <button data-size="2">Thin</button>
                <button data-size="6">Medium</button>
                <button data-size="16">Thick</button>
            </div>

            <div class="paint-canvas-wrapper">
                <canvas
                    class="paint-canvas"
                    width="640"
                    height="400"
                    aria-label="Drawing canvas"
                ></canvas>
            </div>
        </div>

        <div class="paint-palette"></div>

        <div class="paint-status">
            Ready
        </div>
    `;

    const canvas = container.querySelector(".paint-canvas");
    const ctx = canvas.getContext("2d");
    const palette = container.querySelector(".paint-palette");
    const status = container.querySelector(".paint-status");

    ctx.fillStyle = "#ffffff";

    ctx.fillRect(0, 0, canvas.width, canvas.height);

    let history = [];
    let historyIndex = -1;

    const maxHistory = 25;

    function saveHistory() {
        history = history.slice(0, historyIndex + 1);

        const snapshot = ctx.getImageData(
            0,
            0,
            canvas.width,
            canvas.height
        );

        history.push(snapshot);

        if (history.length > maxHistory) {
            history.shift();
        }

        historyIndex = history.length - 1;
    }

    saveHistory();

    function undo() {
        if (historyIndex <= 0) return;

        historyIndex--;

        ctx.putImageData(
            history[historyIndex], 0, 0
        );
    }

    function redo() {
        if (historyIndex >= history.length - 1) return;

        historyIndex++;

        ctx.putImageData(
            history[historyIndex], 0, 0
        );
    }

    container.querySelector('[data-action="undo"]')
        .addEventListener("click", undo);

    container.querySelector('[data-action="redo"]')
        .addEventListener("click", redo);

    let isDrawing = false;
    let brushColor = "#000000";
    let brushSize = 6;
    let activeTool = "brush";

    function updateSelection(selector, attribute, value) {
        container.querySelectorAll(selector).forEach((button) => {
            button.classList.toggle(
                "selected",
                button.dataset[attribute] === String(value)
            );
        });
    }

    function selectTool(tool) {
        activeTool = tool;
        updateSelection("[data-tool]", "tool", activeTool);
        status.textContent = "Tool: " + activeTool;
    }

    updateSelection("[data-tool]", "tool", activeTool);
    updateSelection("[data-size]", "size", brushSize);


    function getCanvasPosition(event) {
        const rect = canvas.getBoundingClientRect();

        return {
            x: (event.clientX - rect.left)
                * (canvas.width / rect.width),

            y: (event.clientY - rect.top)
                * (canvas.height / rect.height)
        };
    }


    canvas.addEventListener("pointerdown", (event) => {
        if (event.button !== 0 || isDrawing) return;

        isDrawing = true;

        canvas.setPointerCapture(event.pointerId);

        const position = getCanvasPosition(event);

        ctx.strokeStyle =
            activeTool === "eraser" ? "#ffffff" : brushColor;

        ctx.fillStyle = ctx.strokeStyle;
        ctx.lineWidth = brushSize;
        ctx.lineCap = "round";
        ctx.lineJoin = "round";

        ctx.beginPath();

        ctx.arc(
            position.x,
            position.y,
            brushSize / 2,
            0,
            Math.PI * 2
        );

        ctx.fill();

        ctx.beginPath();
        ctx.moveTo(position.x, position.y);
    });


    canvas.addEventListener("pointermove", (event) => {
        if (!isDrawing) return;

        const position = getCanvasPosition(event);

        ctx.lineTo(position.x, position.y);
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(position.x, position.y);
    });

    function stopDrawing() {
        if (!isDrawing) return;

        isDrawing = false;

        saveHistory();
    }

    canvas.addEventListener("pointerup", stopDrawing);
    canvas.addEventListener("pointercancel", stopDrawing);
    canvas.addEventListener("lostpointercapture", stopDrawing);


    const colors = [
        "#000000", "#808080", "#800000", "#808000",
        "#008000", "#008080", "#000080", "#800080",
        "#ffffff", "#c0c0c0", "#ff0000", "#ffff00",
        "#00ff00", "#00ffff", "#0000ff", "#ff00ff",
        "#ff8000", "#ffb6c1"
    ];

    colors.forEach((color) => {
        const button = document.createElement("button");

        button.className = "paint-color";
        button.style.backgroundColor = color;
        button.title = color;
        button.setAttribute("aria-label", color);

        button.addEventListener("click", () => {
            brushColor = color;
            activeTool = "brush";
            updateSelection("[data-tool]", "tool", activeTool);

            status.textContent = "Color: " + color;
        });

        palette.appendChild(button);
    });

    container.querySelectorAll("[data-size]")
        .forEach((button) => {
            button.addEventListener("click", () => {
                brushSize = Number(button.dataset.size);
                updateSelection("[data-size]", "size", brushSize);

                status.textContent =
                    "Brush size: " + brushSize + "px";
            });
        });

    container.querySelectorAll("[data-tool]")
        .forEach((button) => {
            button.addEventListener("click", () => {
                selectTool(button.dataset.tool);
            });
        });


    function clearCanvas() {
        if (!confirm("Clear the entire canvas?")) return;

        ctx.fillStyle = "#ffffff";

        ctx.fillRect(
            0,
            0,
            canvas.width,
            canvas.height
        );

        saveHistory();

        status.textContent = "Canvas cleared";
    }

    container.querySelector('[data-action="clear"]')
        .addEventListener("click", clearCanvas);

    function saveImage() {
        const filename = prompt("Choose a filename");
        if (!filename) return;

        canvas.toBlob((blob) => {
            if (!blob) {
                status.textContent = "Export failed";
                return;
            }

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

            status.textContent = "Image exported";
        }, "image/png");
    }

    container.querySelector('[data-action="save"]')
        .addEventListener("click", saveImage);

    container.addEventListener("keydown", (event) => {
        const key = event.key.toLowerCase();

        if (event.ctrlKey && !event.altKey && !event.metaKey) {
            if (key === "z") {
                event.preventDefault();
                event.shiftKey ? redo() : undo();
            } else if (key === "y" && !event.shiftKey) {
                event.preventDefault();
                redo();
            } else if (key === "s" && !event.shiftKey) {
                event.preventDefault();
                saveImage();
            }

            return;
        }

        if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) {
            return;
        }

        if (key === "b") {
            selectTool("brush");
        } else if (key === "e") {
            selectTool("eraser");
        }
    });
}