(function () {
  "use strict";

  const displayEl = document.getElementById("display");
  const expressionEl = document.getElementById("expression");
  const keysEl = document.getElementById("keys");

  let current = "0";
  let stored = null;
  let pendingOp = null;
  let fresh = true;

  function formatDisplay(value) {
    if (value === "Error") return "Error";
    const n = parseFloat(value);
    if (!Number.isFinite(n)) return "0";
    let s = String(n);
    if (s.length > 12) {
      const exp = n.toExponential(6);
      return exp.length > 12 ? n.toExponential(4) : exp;
    }
    return s;
  }

  function updateView() {
    displayEl.textContent = formatDisplay(current);
    if (stored !== null && pendingOp) {
      const opLabel = { "+": "+", "-": "−", "*": "×", "/": "÷" }[pendingOp] || pendingOp;
      expressionEl.textContent = `${formatDisplay(String(stored))} ${opLabel}`;
    } else {
      expressionEl.textContent = "";
    }
  }

  function applyOp(a, b, op) {
    switch (op) {
      case "+":
        return a + b;
      case "-":
        return a - b;
      case "*":
        return a * b;
      case "/":
        return b === 0 ? NaN : a / b;
      default:
        return b;
    }
  }

  function commitPending() {
    if (stored === null || pendingOp === null) return;
    const a = stored;
    const b = parseFloat(current);
    const result = applyOp(a, b, pendingOp);
    current = Number.isFinite(result) ? String(result) : "Error";
    stored = null;
    pendingOp = null;
    fresh = true;
  }

  function inputDigit(d) {
    if (current === "Error") {
      current = d;
      fresh = false;
      updateView();
      return;
    }
    if (fresh) {
      current = d;
      fresh = false;
    } else {
      if (current === "0" && d !== "0") current = d;
      else if (current === "0" && d === "0") return;
      else if (current.replace(".", "").length < 14) current += d;
    }
    updateView();
  }

  function inputDecimal() {
    if (current === "Error") return;
    if (fresh) {
      current = "0.";
      fresh = false;
    } else if (!current.includes(".")) {
      current += ".";
    }
    updateView();
  }

  function inputOperator(op) {
    if (current === "Error") return;
    const n = parseFloat(current);
    if (stored !== null && pendingOp && !fresh) {
      const result = applyOp(stored, n, pendingOp);
      if (!Number.isFinite(result)) {
        current = "Error";
        stored = null;
        pendingOp = null;
        fresh = true;
        updateView();
        return;
      }
      stored = result;
    } else {
      stored = n;
    }
    pendingOp = op;
    fresh = true;
    updateView();
  }

  function inputEquals() {
    if (current === "Error") return;
    commitPending();
    updateView();
  }

  function clearAll() {
    current = "0";
    stored = null;
    pendingOp = null;
    fresh = true;
    updateView();
  }

  function toggleSign() {
    if (current === "Error" || fresh && current === "0") return;
    if (current.startsWith("-")) current = current.slice(1);
    else if (current !== "0") current = "-" + current;
    updateView();
  }

  function percent() {
    if (current === "Error") return;
    const n = parseFloat(current) / 100;
    current = String(n);
    fresh = true;
    updateView();
  }

  keysEl.addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-action]");
    if (!btn) return;
    const action = btn.dataset.action;

    switch (action) {
      case "digit":
        inputDigit(btn.dataset.value);
        break;
      case "decimal":
        inputDecimal();
        break;
      case "operator":
        inputOperator(btn.dataset.op);
        break;
      case "equals":
        inputEquals();
        break;
      case "clear":
        clearAll();
        break;
      case "sign":
        toggleSign();
        break;
      case "percent":
        percent();
        break;
      default:
        break;
    }
  });

  document.addEventListener("keydown", (e) => {
    if (e.key >= "0" && e.key <= "9") {
      e.preventDefault();
      inputDigit(e.key);
      return;
    }
    if (e.key === ".") {
      e.preventDefault();
      inputDecimal();
      return;
    }
    const opMap = { "+": "+", "-": "-", "*": "*", "/": "/" };
    if (opMap[e.key]) {
      e.preventDefault();
      inputOperator(opMap[e.key]);
      return;
    }
    if (e.key === "Enter" || e.key === "=") {
      e.preventDefault();
      inputEquals();
      return;
    }
    if (e.key === "Escape") {
      e.preventDefault();
      clearAll();
      return;
    }
    if (e.key === "Backspace") {
      e.preventDefault();
      if (current === "Error" || fresh) return;
      if (current.length <= 1) current = "0";
      else current = current.slice(0, -1);
      updateView();
    }
  });

  updateView();
})();
