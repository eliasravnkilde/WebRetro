
function initCalculator(container) {
    container.classList.add("calculator-app");

    container.innerHTML = `
        <div class="calculator-display">0</div>

        <div class="calculator-buttons">
            <button data-key="Backspace">Back</button>
            <button data-key="CE">CE</button>
            <button data-key="C">C</button>
            <button data-key="/">÷</button>

            <button data-key="7">7</button>
            <button data-key="8">8</button>
            <button data-key="9">9</button>
            <button data-key="*">×</button>

            <button data-key="4">4</button>
            <button data-key="5">5</button>
            <button data-key="6">6</button>
            <button data-key="-">−</button>

            <button data-key="1">1</button>
            <button data-key="2">2</button>
            <button data-key="3">3</button>
            <button data-key="+">+</button>

            <button data-key="sign">+/−</button>
            <button data-key="0">0</button>
            <button data-key=".">.</button>
            <button data-key="=">=</button>
        </div>
    `;
    

    const display = container.querySelector(
        ".calculator-display"
    );

    const buttons = container.querySelectorAll(
        ".calculator-buttons button"
    );

    let currentValue = "0";
    let previousValue = null;
    let operator = null;
    let waitingForNumber = false;

    function updateDisplay() {
        display.textContent = currentValue;
    }

    function inputNumber(number) {
        if (currentValue === "Error") {
            clearCalculator();
        }

        if (waitingForNumber || currentValue === "0") {
            currentValue= number;
            waitingForNumber = false;
        } else {
            currentValue += number;
        }

        updateDisplay()
    }

    function clearCalculator() {
        currentValue = "0";
        previousValue = null
        operator = null;
        waitingForNumber = false;

        updateDisplay();
    }

    function handleInput(key) {
        if (/^[0-9]$/.test(key)) {
            inputNumber(key);
        } else if (key === "C") {
            clearCalculator();
        } else if (key === ".") {
            inputDecimal();
        } else if (["+", "-", "*", "/"].includes(key)) {
            selectOperator(key);
        } else if (key === "=") {
            if (!waitingForNumber) {
                performCalculation();
            }
        } else if (key === "sign") {
            toggleSign();
        } else if (key == "CE") {
            clearEntry();
        }
    }

    function inputDecimal() {
        if (currentValue === "Error") {
            clearCalculator();
        }

        if (waitingForNumber) {
            currentValue = "0";
            waitingForNumber = false;
        }

        if (!currentValue.includes(".")) {
            currentValue += ".";
        }

        updateDisplay();
    }

    buttons.forEach((button) => {
        button.addEventListener("click", () => {
            handleInput(button.dataset.key);
        });
    });

    function toggleSign() {
        if (currentValue === "Error") return;

        if (waitingForNumber && operator !== null) {
            currentValue = "0";
            waitingForNumber = false;
        }

        currentValue = String(-Number(currentValue));
        updateDisplay();
    }

    function clearEntry() {
        currentValue = "0";
        waitingForNumber = false;

        updateDisplay();
    }

    function performCalculation() {
        if (previousValue === null || operator === null) {
            return;
        }

        const result = calculate(
            previousValue,
            Number(currentValue),
            operator
        );

        if (!Number.isFinite(result)) {
            currentValue = "Error";
        } else {
            currentValue = String(
                Number(result.toPrecision(12))
            );
        }

        previousValue = null;
        operator = null;
        waitingForNumber = true;

        updateDisplay();
    }


    function selectOperator(nextOperator) {
        if (currentValue === "Error") return;

        if (operator !== null && !waitingForNumber) {
            performCalculation();
        }

        if (currentValue === "Error") return;

        previousValue = Number(currentValue);
        operator = nextOperator;
        waitingForNumber = true;
    }

    // Keyboard support

    function backspace() {
        if (waitingForNumber) return;

        if (currentValue === "Error") {
            clearCalculator();
            return;
        }

        currentValue = currentValue.slice(0, -1);

        if (!currentValue || currentValue === "-") {
            currentValue = "0";
        }

        updateDisplay();
    }

    document.addEventListener('keydown', (event) => {
        if (event.key === 'Backspace') {
            backspace();
        }
    });

    container.tabIndex = 0;

    container.addEventListener("keydown", (event) => {
        if (event.ctrlKey || event.metaKey || event.altKey) {
            return;
        }

        let key = event.key;

        if (key === "Enter") {
            key = "=";
        } else if (key === "Escape") {
            key = "C";
        } else if (key === "c") {
            key = "C";
        } else if (key === "Delete") {
            key = "CE";
        } else if (key === ",") {
            key = ".";
        }

        const validKeys = [
            "+", "-", "*", "/", ".",
            "=", "C", "Backspace"
        ];

        if (/^[0-9]$/.test(key) || validKeys.includes(key)) {
            event.preventDefault();

            handleInput(key);
        }
    });

    container.focus()
}

function calculate(a, b, operator) {
    switch (operator) {
        case "+":
            return a + b;

        case "-":
            return a - b;

        case "*":
            return a * b;

        case "/":
            return b === 0 ? NaN : a / b;

        default:
            return NaN;
    }

    
}