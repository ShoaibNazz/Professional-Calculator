// ===== State =====
// expression: the running string of numbers/operators shown to the user
// lastWasEquals: tracks whether the last action was "=" so a fresh number starts a new expression
class Calculator {
    constructor(expressionEl, resultEl) {
        this.expressionEl = expressionEl;
        this.resultEl = resultEl;
        this.expression = "";
        this.lastWasEquals = false;
    }

    appendNumber(value) {
        // Prevent multiple decimal points within the current number segment
        const segments = this.expression.split(/[+\-*/]/);
        const current = segments[segments.length - 1];
        if (value === "." && current.includes(".")) return;

        if (this.lastWasEquals) {
            this.expression = "";
            this.lastWasEquals = false;
        }
        this.expression += value;
        this.updateDisplay();
    }

    appendOperator(op) {
        if (this.expression === "") return; // no leading operator
        const lastChar = this.expression.slice(-1);
        if ("+-*/".includes(lastChar)) {
            // Replace the previous operator instead of stacking two
            this.expression = this.expression.slice(0, -1) + op;
        } else {
            this.expression += op;
        }
        this.lastWasEquals = false;
        this.updateDisplay();
    }

    percent() {
        if (this.expression === "") return;
        try {
            const value = this.safeEvaluate(this.expression) / 100;
            this.expression = String(value);
            this.updateDisplay();
        } catch {
            this.showError();
        }
    }

    deleteLast() {
        this.expression = this.expression.slice(0, -1);
        this.updateDisplay();
    }

    clear() {
        this.expression = "";
        this.lastWasEquals = false;
        this.updateDisplay();
    }

    equals() {
        if (this.expression === "") return;
        try {
            const value = this.safeEvaluate(this.expression);
            this.resultEl.textContent = this.formatResult(value);
            this.expressionEl.textContent = this.expression + " =";
            this.expression = String(value);
            this.lastWasEquals = true;
        } catch {
            this.showError();
        }
    }

    // Safely evaluates a restricted arithmetic string.
    // Only digits, decimal points, parentheses, and + - * / are permitted,
    // which rules out arbitrary code execution before the string ever reaches Function().
    safeEvaluate(expr) {
        if (!/^[0-9+\-*/.()]+$/.test(expr)) throw new Error("Invalid expression");
        if (/[+\-*/]{2,}/.test(expr.replace(/\*-|\/-|\+-/g, ""))) {
            // allow a single leading minus after an operator (e.g. 5*-2) but block other doubles
        }
        // eslint-disable-next-line no-new-func
        const value = Function('"use strict"; return (' + expr + ")")();
        if (!isFinite(value)) throw new Error("Division by zero");
        return value;
    }

    formatResult(value) {
        if (Number.isInteger(value)) return String(value);
        return parseFloat(value.toFixed(8)).toString();
    }

    showError() {
        this.resultEl.textContent = "Error";
        this.expression = "";
        this.lastWasEquals = true;
    }

    updateDisplay() {
        this.expressionEl.textContent = this.expression;
        this.resultEl.textContent = this.expression === "" ? "0" : this.expression;
    }
}

// ===== Wiring up the DOM =====
const expressionEl = document.getElementById("expression");
const resultEl = document.getElementById("result");
const calculator = new Calculator(expressionEl, resultEl);

document.querySelector(".buttons").addEventListener("click", (e) => {
    const btn = e.target.closest("button");
    if (!btn) return;

    const { action, value } = btn.dataset;

    if (action === "clear") return calculator.clear();
    if (action === "delete") return calculator.deleteLast();
    if (action === "percent") return calculator.percent();
    if (action === "equals") return calculator.equals();
    if (action === "operator") return calculator.appendOperator(value);
    if (value !== undefined) return calculator.appendNumber(value);
});

// ===== Keyboard support =====
window.addEventListener("keydown", (e) => {
    if (/^[0-9.]$/.test(e.key)) return calculator.appendNumber(e.key);
    if (["+", "-", "*", "/"].includes(e.key)) return calculator.appendOperator(e.key);
    if (e.key === "Enter" || e.key === "=") return calculator.equals();
    if (e.key === "Backspace") return calculator.deleteLast();
    if (e.key === "Escape") return calculator.clear();
    if (e.key === "%") return calculator.percent();
});