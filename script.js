class Calculator {
    constructor() {
        this.display = document.getElementById('display');
        this.history = document.getElementById('history');
        this.currentValue = '0';
        this.previousValue = null;
        this.operator = null;
        this.shouldResetDisplay = false;
        this.themeToggle = document.querySelector('.theme-toggle');
        
        this.initializeEventListeners();
        this.loadTheme();
    }
    
    initializeEventListeners() {
        // Number buttons
        document.querySelectorAll('[data-number]').forEach(button => {
            button.addEventListener('click', (e) => {
                this.handleNumber(e.target.dataset.number);
            });
        });
        
        // Operator buttons
        document.querySelectorAll('[data-operator]').forEach(button => {
            button.addEventListener('click', (e) => {
                this.handleOperator(e.target.dataset.operator);
            });
        });
        
        // Function buttons
        document.querySelectorAll('[data-action]').forEach(button => {
            button.addEventListener('click', (e) => {
                this.handleAction(e.target.dataset.action);
            });
        });
        
        // Theme toggle
        this.themeToggle.addEventListener('click', () => {
            this.toggleTheme();
        });
        
        // Keyboard support
        document.addEventListener('keydown', (e) => {
            this.handleKeyboard(e);
        });
    }
    
    handleNumber(num) {
        if (this.shouldResetDisplay) {
            this.currentValue = '0';
            this.shouldResetDisplay = false;
        }
        
        if (num === '.' && this.currentValue.includes('.')) {
            return;
        }
        
        if (this.currentValue === '0' && num !== '.') {
            this.currentValue = num;
        } else {
            this.currentValue += num;
        }
        
        this.updateDisplay();
    }
    
    handleOperator(op) {
        if (this.operator && !this.shouldResetDisplay) {
            this.calculate();
        }
        
        this.previousValue = this.currentValue;
        this.operator = op;
        this.shouldResetDisplay = true;
        this.updateHistory();
    }
    
    handleAction(action) {
        switch(action) {
            case 'clear':
                this.clear();
                break;
            case 'toggle-sign':
                this.toggleSign();
                break;
            case 'percentage':
                this.percentage();
                break;
            case 'equals':
                this.calculate();
                break;
        }
    }
    
    calculate() {
        if (!this.operator || !this.previousValue) {
            return;
        }
        
        const prev = parseFloat(this.previousValue);
        const curr = parseFloat(this.currentValue);
        let result;
        
        switch(this.operator) {
            case '+':
                result = prev + curr;
                break;
            case '-':
                result = prev - curr;
                break;
            case '*':
                result = prev * curr;
                break;
            case '/':
                if (curr === 0) {
                    this.showError('Cannot divide by zero');
                    return;
                }
                result = prev / curr;
                break;
        }
        
        this.currentValue = this.formatResult(result);
        this.operator = null;
        this.previousValue = null;
        this.shouldResetDisplay = true;
        this.updateDisplay();
        this.updateHistory();
    }
    
    clear() {
        this.currentValue = '0';
        this.previousValue = null;
        this.operator = null;
        this.shouldResetDisplay = false;
        this.updateDisplay();
        this.updateHistory();
    }
    
    toggleSign() {
        if (this.currentValue === '0') {
            return;
        }
        
        if (this.currentValue.startsWith('-')) {
            this.currentValue = this.currentValue.slice(1);
        } else {
            this.currentValue = '-' + this.currentValue;
        }
        
        this.updateDisplay();
    }
    
    percentage() {
        const value = parseFloat(this.currentValue);
        this.currentValue = (value / 100).toString();
        this.updateDisplay();
    }
    
    formatResult(num) {
        if (Number.isInteger(num)) {
            return num.toString();
        }
        
        const str = num.toString();
        if (str.length > 10) {
            if (Math.abs(num) < 0.000001) {
                return num.toExponential(4);
            }
            return num.toFixed(6);
        }
        
        return str;
    }
    
    showError(message) {
        this.display.textContent = 'Error';
        this.currentValue = '0';
        this.operator = null;
        this.previousValue = null;
        this.shouldResetDisplay = true;
        
        setTimeout(() => {
            this.updateDisplay();
        }, 1500);
    }
    
    updateDisplay() {
        this.display.textContent = this.currentValue;
    }
    
    updateHistory() {
        if (this.operator && this.previousValue) {
            const operatorSymbol = {
                '+': '+',
                '-': '-',
                '*': '×',
                '/': '÷'
            };
            this.history.textContent = `${this.previousValue} ${operatorSymbol[this.operator]}`;
        } else {
            this.history.textContent = '';
        }
    }
    
    handleKeyboard(e) {
        if (e.key >= '0' && e.key <= '9') {
            this.handleNumber(e.key);
        } else if (e.key === '.') {
            this.handleNumber('.');
        } else if (e.key === '+' || e.key === '-' || e.key === '*' || e.key === '/') {
            this.handleOperator(e.key);
        } else if (e.key === 'Enter' || e.key === '=') {
            e.preventDefault();
            this.handleAction('equals');
        } else if (e.key === 'Escape' || e.key === 'c' || e.key === 'C') {
            this.handleAction('clear');
        } else if (e.key === 'Backspace') {
            this.handleBackspace();
        }
    }
    
    handleBackspace() {
        if (this.shouldResetDisplay) {
            return;
        }
        
        if (this.currentValue.length > 1) {
            this.currentValue = this.currentValue.slice(0, -1);
        } else {
            this.currentValue = '0';
        }
        
        this.updateDisplay();
    }
    
    toggleTheme() {
        document.body.classList.toggle('dark-theme');
        const isDark = document.body.classList.contains('dark-theme');
        localStorage.setItem('theme', isDark ? 'dark' : 'light');
    }
    
    loadTheme() {
        const savedTheme = localStorage.getItem('theme');
        if (savedTheme === 'dark' || (!savedTheme && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
            document.body.classList.add('dark-theme');
        }
    }
}

// Initialize calculator when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    new Calculator();
});