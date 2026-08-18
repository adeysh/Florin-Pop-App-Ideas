class Calculator {
  constructor(displayElement) {
    this.displayElement = displayElement;
    this.clearAll();
  }

  clearAll() {
    this.currentOperand = "0";
    this.previousOperand = "";
    this.operation = undefined;
    this.isError = false;
    this.awaitingNewOperand = false;
  }

  clearLast() {
    if (this.isError) {
      this.clearAll();
      return;
    }

    // If the last thing typed was an operator, go back to just the number
    if (this.awaitingNewOperand && this.operation) {
      this.operation = undefined;
      this.currentOperand = this.previousOperand;
      this.previousOperand = "";
      this.awaitingNewOperand = false;
    } else {
      // Act as a backspace for the current input
      this.currentOperand = this.currentOperand.toString().slice(0, -1);
      if (this.currentOperand === "" || this.currentOperand === "-") {
        this.currentOperand = "0";
      }
    }
  }

  appendNumber(number) {
    if (this.isError) this.clearAll();

    if (this.awaitingNewOperand) {
      this.previousOperand = this.currentOperand;
      this.currentOperand = "";
      this.awaitingNewOperand = false;
    }

    // Handle decimal constraints
    if (number === "." && this.currentOperand.includes(".")) return;

    if (this.currentOperand.includes(".")) {
      const [, decimalPart] = this.currentOperand.split(".");
      if (decimalPart && decimalPart.length >= 3) return; // Max 3 decimal places
    }

    // Handle 8 digit maximum constraint (ignore decimals and signs for the count)
    const digitCount = this.currentOperand.replace(/[^0-9]/g, "").length;
    if (digitCount >= 8 && number !== ".") return;

    if (this.currentOperand === "0" && number !== ".") {
      this.currentOperand = number.toString();
    } else {
      this.currentOperand += number.toString();
    }
  }

  chooseOperation(operation) {
    if (this.isError) return;
    if (this.currentOperand === "") return;

    // If we already have a queued operation, compute it first
    if (this.previousOperand !== "" && !this.awaitingNewOperand) {
      this.compute();
    }

    this.operation = operation;
    this.awaitingNewOperand = true;
  }

  compute() {
    if (this.isError || !this.operation) return;

    let result;
    const prev = parseFloat(this.previousOperand);
    const current = parseFloat(this.currentOperand);

    if (isNaN(prev) || isNaN(current)) return;

    // Strict constraint: No eval() used.
    switch (this.operation) {
      case "+":
        result = prev + current;
        break;
      case "-":
        result = prev - current;
        break;
      case "*":
        result = prev * current;
        break;
      case "/":
        if (current === 0) {
          this.triggerError();
          return;
        }
        result = prev / current;
        break;
      default:
        return;
    }

    // Enforce 3 decimal place max on calculations
    result = Math.round(result * 1000) / 1000;

    // Trigger ERR if integer length exceeds 8 digits
    const intPart = Math.trunc(result).toString().replace("-", "");
    if (intPart.length > 8) {
      this.triggerError();
      return;
    }

    this.currentOperand = result.toString();
    this.operation = undefined;
    this.previousOperand = "";
    this.awaitingNewOperand = true;
  }

  toggleSign() {
    if (
      this.isError ||
      this.currentOperand === "0" ||
      this.currentOperand === ""
    )
      return;

    if (this.currentOperand.toString().startsWith("-")) {
      this.currentOperand = this.currentOperand.toString().slice(1);
    } else {
      this.currentOperand = "-" + this.currentOperand;
    }
  }

  triggerError() {
    this.isError = true;
    this.currentOperand = "ERR";
    this.operation = undefined;
    this.previousOperand = "";
  }

  updateDisplay() {
    this.displayElement.innerText = this.currentOperand;
  }
}

// --- Initialization and Event Listeners ---
const displayElement = document.getElementById("display");
const calculator = new Calculator(displayElement);

document.querySelectorAll("button").forEach((button) => {
  button.addEventListener("click", () => {
    const action = button.dataset.action;
    const value = button.innerText;

    switch (action) {
      case "number":
        calculator.appendNumber(value);
        break;
      case "operation":
        calculator.chooseOperation(value);
        break;
      case "compute":
        calculator.compute();
        break;
      case "clear-all":
        calculator.clearAll();
        break;
      case "clear":
        calculator.clearLast();
        break;
      case "sign":
        calculator.toggleSign();
        break;
    }
    calculator.updateDisplay();
  });
});
