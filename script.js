// Глобальные переменные для обычного калькулятора
let display = document.getElementById('display');
let currentInput = '0';
let operator = null;
let previousInput = null;
let shouldResetDisplay = false;
let currentMode = 'calculator';
let graphChart = null;
let lastFunction = '';
let lastDerivative = '';

// Функции для меню
function toggleMenu() {
    const menu = document.getElementById('menu');
    const menuToggle = document.getElementById('menuToggle');
    menu.classList.toggle('active');
    menuToggle.classList.toggle('active');
}

function switchMode(mode) {
    currentMode = mode;
    const basicCalc = document.getElementById('basicCalculator');
    const derivCalc = document.getElementById('derivativeCalculator');
    const fracCalc = document.getElementById('fractionCalculator');
    const modeTitle = document.getElementById('modeTitle');
    const calculatorContainer = document.getElementById('calculatorContainer');
    
    // Скрываем все режимы
    basicCalc.style.display = 'none';
    derivCalc.style.display = 'none';
    fracCalc.style.display = 'none';
    calculatorContainer.classList.remove('derivative-mode', 'fraction-mode');
    
    if (mode === 'calculator') {
        basicCalc.style.display = 'block';
        modeTitle.textContent = 'Калькулятор';
    } else if (mode === 'derivative') {
        derivCalc.style.display = 'block';
        modeTitle.textContent = 'Производная';
        calculatorContainer.classList.add('derivative-mode');
    } else if (mode === 'fraction') {
        fracCalc.style.display = 'block';
        modeTitle.textContent = 'Дроби';
        calculatorContainer.classList.add('fraction-mode');
        initFractionCalculator();
    }
    
    toggleMenu();
}

// Закрытие меню при клике вне его
document.addEventListener('click', function(event) {
    const menu = document.getElementById('menu');
    const menuToggle = document.getElementById('menuToggle');
    if (!menu.contains(event.target) && !menuToggle.contains(event.target)) {
        menu.classList.remove('active');
        menuToggle.classList.remove('active');
    }
});

// Функции для обычного калькулятора
function updateDisplay() {
    if (display) {
        display.textContent = currentInput;
    }
}

function appendNumber(number) {
    if (shouldResetDisplay) {
        currentInput = '0';
        shouldResetDisplay = false;
    }
    if (currentInput === '0') {
        currentInput = number;
    } else {
        currentInput += number;
    }
    updateDisplay();
}

function appendDecimal() {
    if (shouldResetDisplay) {
        currentInput = '0';
        shouldResetDisplay = false;
    }
    if (!currentInput.includes('.')) {
        currentInput += '.';
    }
    updateDisplay();
}

function appendOperator(op) {
    if (operator !== null && !shouldResetDisplay) {
        calculate();
    }
    previousInput = currentInput;
    operator = op;
    shouldResetDisplay = true;
}

function calculate() {
    if (operator === null || previousInput === null) {
        return;
    }

    let prev = parseFloat(previousInput);
    let curr = parseFloat(currentInput);
    let result;

    switch (operator) {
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
                currentInput = 'Ошибка';
                updateDisplay();
                operator = null;
                previousInput = null;
                shouldResetDisplay = true;
                return;
            }
            result = prev / curr;
            break;
        default:
            return;
    }

    // Округляем результат для избежания проблем с плавающей точкой
    if (result % 1 !== 0) {
        result = Math.round(result * 100000000) / 100000000;
    }

    currentInput = result.toString();
    operator = null;
    previousInput = null;
    shouldResetDisplay = true;
    updateDisplay();
}

function clearDisplay() {
    currentInput = '0';
    operator = null;
    previousInput = null;
    shouldResetDisplay = false;
    updateDisplay();
}

function deleteLast() {
    if (currentInput.length > 1) {
        currentInput = currentInput.slice(0, -1);
    } else {
        currentInput = '0';
    }
    updateDisplay();
}

// Функции для калькулятора производных
function calculateDerivative() {
    const functionInput = document.getElementById('functionInput');
    const pointInput = document.getElementById('pointInput');
    const resultValue = document.getElementById('derivativeValue');
    
    const func = functionInput.value.trim();
    const point = pointInput.value.trim();
    
    if (!func) {
        resultValue.textContent = 'Пожалуйста, введите функцию';
        return;
    }
    
    try {
        let derivative = findDerivative(func);
        
        // Сохраняем для использования в графике
        lastFunction = func;
        lastDerivative = derivative;
        
        if (point) {
            const pointValue = parseFloat(point);
            const numericValue = evaluateExpression(derivative, pointValue);
            if (numericValue !== null && isFinite(numericValue)) {
                resultValue.innerHTML = `<strong>Производная:</strong> ${derivative}<br><strong>Значение в точке ${point}:</strong> ${numericValue.toFixed(6)}`;
            } else {
                resultValue.innerHTML = `<strong>Производная:</strong> ${derivative}<br><strong>Значение в точке ${point}:</strong> не определено`;
            }
        } else {
            resultValue.innerHTML = `<strong>Производная:</strong><br>${derivative}`;
        }
        
        // Если график уже был построен, обновляем его
        const graphContainer = document.getElementById('graphContainer');
        if (graphContainer && graphContainer.style.display !== 'none' && graphChart) {
            plotGraph();
        }
    } catch (error) {
        resultValue.textContent = 'Ошибка: ' + error.message;
    }
}

function findDerivative(func) {
    // Нормализуем функцию (заменяем пробелы, приводим к нижнему регистру)
    func = func.replace(/\s+/g, '').toLowerCase();
    
    // Упрощенный парсер для основных случаев
    
    // Константа
    if (!func.includes('x')) {
        return '0';
    }
    
    // Простые случаи
    if (func === 'x') {
        return '1';
    }
    
    // Степени x^n
    const powerMatch = func.match(/x\^(\d+)/);
    if (powerMatch && func === `x^${powerMatch[1]}`) {
        const n = parseInt(powerMatch[1]);
        if (n === 1) return '1';
        if (n === 2) return '2*x';
        return `${n}*x^${n - 1}`;
    }
    
    // Множитель перед x: n*x
    const coeffMatch = func.match(/^(-?\d*\.?\d+)\*x$/);
    if (coeffMatch) {
        return coeffMatch[1];
    }
    
    // Множитель и степень: n*x^m
    const coeffPowerMatch = func.match(/^(-?\d*\.?\d+)\*x\^(\d+)$/);
    if (coeffPowerMatch) {
        const coeff = parseFloat(coeffPowerMatch[1]);
        const power = parseInt(coeffPowerMatch[2]);
        const newCoeff = coeff * power;
        if (power === 1) return `${newCoeff}`;
        if (power === 2) return `${newCoeff}*x`;
        return `${newCoeff}*x^${power - 1}`;
    }
    
    // Сумма: n*x + m
    const sumMatch = func.match(/^(-?\d*\.?\d+)\*x\s*\+\s*(-?\d*\.?\d+)$/);
    if (sumMatch) {
        return findDerivative(`${sumMatch[1]}*x`);
    }
    
    // Разность: n*x - m
    const diffMatch = func.match(/^(-?\d*\.?\d+)\*x\s*-\s*(-?\d*\.?\d+)$/);
    if (diffMatch) {
        return findDerivative(`${diffMatch[1]}*x`);
    }
    
    // x^2 + n*x + m (квадратичная)
    const quadMatch = func.match(/x\^2\s*\+\s*(-?\d*\.?\d+)\*x\s*\+\s*(-?\d*\.?\d+)/);
    if (quadMatch) {
        return `2*x + ${quadMatch[1]}`;
    }
    
    // Тригонометрические функции
    if (func.startsWith('sin(x)')) {
        const rest = func.slice(6);
        if (!rest || rest === '') return 'cos(x)';
        // sin(x) умножить на что-то
        const sinMult = func.match(/sin\(x\)\*\s*(-?\d*\.?\d+)/);
        if (sinMult) {
            return `${sinMult[1]}*cos(x)`;
        }
    }
    
    if (func.startsWith('cos(x)')) {
        const rest = func.slice(6);
        if (!rest || rest === '') return '-sin(x)';
        const cosMult = func.match(/cos\(x\)\*\s*(-?\d*\.?\d+)/);
        if (cosMult) {
            return `${-parseFloat(cosMult[1])}*sin(x)`;
        }
    }
    
    // Экспонента
    if (func === 'exp(x)' || func === 'e^x') {
        return 'exp(x)';
    }
    
    // Натуральный логарифм
    if (func === 'ln(x)') {
        return '1/x';
    }
    
    // Более сложные случаи - пытаемся обработать простые суммы/разности
    if (func.includes('+')) {
        const parts = func.split('+');
        if (parts.length === 2) {
            const deriv1 = findDerivative(parts[0].trim());
            const deriv2 = findDerivative(parts[1].trim());
            if (deriv2 === '0') return deriv1;
            return `${deriv1} + ${deriv2}`;
        }
    }
    
    if (func.includes('-') && !func.startsWith('-')) {
        const parts = func.split('-');
        if (parts.length === 2) {
            const deriv1 = findDerivative(parts[0].trim());
            const deriv2 = findDerivative(parts[1].trim());
            if (deriv2 === '0') return deriv1;
            return `${deriv1} - ${deriv2}`;
        }
    }
    
    throw new Error('Неподдерживаемая функция. Используйте простые формы: x, x^2, n*x, sin(x), cos(x) и т.д.');
}

function evaluateExpression(expr, x) {
    if (!expr || expr.trim() === '') return 0;
    
    // Заменяем специальные константы
    expr = expr.replace(/\bπ\b/g, Math.PI.toString());
    expr = expr.replace(/\be\b/g, Math.E.toString());
    
    // Заменяем x на значение (но не внутри функций или имен функций)
    // Сначала заменяем сложные случаи
    expr = expr.replace(/\bx\b(?![a-z])/g, `(${x})`);
    
    // Заменяем математические функции (более полный список)
    const functions = [
        { pattern: /sin\(([^)]+)\)/g, replacement: 'Math.sin' },
        { pattern: /cos\(([^)]+)\)/g, replacement: 'Math.cos' },
        { pattern: /tan\(([^)]+)\)/g, replacement: 'Math.tan' },
        { pattern: /cot\(([^)]+)\)/g, replacement: (m, a) => `1/Math.tan(${a})` },
        { pattern: /sec\(([^)]+)\)/g, replacement: (m, a) => `1/Math.cos(${a})` },
        { pattern: /csc\(([^)]+)\)/g, replacement: (m, a) => `1/Math.sin(${a})` },
        { pattern: /arcsin\(([^)]+)\)/g, replacement: 'Math.asin' },
        { pattern: /arccos\(([^)]+)\)/g, replacement: 'Math.acos' },
        { pattern: /arctan\(([^)]+)\)/g, replacement: 'Math.atan' },
        { pattern: /exp\(([^)]+)\)/g, replacement: 'Math.exp' },
        { pattern: /ln\(([^)]+)\)/g, replacement: 'Math.log' },
        { pattern: /log\(([^)]+)\)/g, replacement: 'Math.log10' },
        { pattern: /sqrt\(([^)]+)\)/g, replacement: 'Math.sqrt' },
        { pattern: /abs\(([^)]+)\)/g, replacement: 'Math.abs' },
        { pattern: /pow\(([^,]+),([^)]+)\)/g, replacement: 'Math.pow' }
    ];
    
    for (let func of functions) {
        if (typeof func.replacement === 'string') {
            expr = expr.replace(func.pattern, `${func.replacement}($1)`);
        } else {
            expr = expr.replace(func.pattern, func.replacement);
        }
    }
    
    // Заменяем ^ на ** для JavaScript (степень)
    expr = expr.replace(/\^/g, '**');
    
    // Заменяем явное умножение, если нужно
    expr = expr.replace(/(\d)\s*([a-z\(])/gi, '$1*$2');
    expr = expr.replace(/([a-z\)])\s*(\d)/gi, '$1*$2');
    expr = expr.replace(/(\))\s*\(/g, '$1*(');
    
    try {
        const result = Function(`"use strict"; return (${expr})`)();
        if (!isFinite(result)) {
            return null;
        }
        return result;
    } catch (e) {
        // Попытка упростить выражение
        try {
            // Если есть ошибка, возможно нужно обработать специальные случаи
            return null;
        } catch (e2) {
            throw new Error('Не удалось вычислить значение: ' + e.message);
        }
    }
}

// Поддержка клавиатуры для обычного калькулятора
document.addEventListener('keydown', function(event) {
    if (currentMode !== 'calculator') return;
    
    if (event.key >= '0' && event.key <= '9') {
        appendNumber(event.key);
    } else if (event.key === '.') {
        appendDecimal();
    } else if (event.key === '+') {
        appendOperator('+');
    } else if (event.key === '-') {
        appendOperator('-');
    } else if (event.key === '*') {
        appendOperator('*');
    } else if (event.key === '/') {
        event.preventDefault();
        appendOperator('/');
    } else if (event.key === 'Enter' || event.key === '=') {
        event.preventDefault();
        calculate();
    } else if (event.key === 'Escape' || event.key === 'c' || event.key === 'C') {
        clearDisplay();
    } else if (event.key === 'Backspace') {
        event.preventDefault();
        deleteLast();
    }
});

// Функции для виртуальной клавиатуры
function insertText(text) {
    const functionInput = document.getElementById('functionInput');
    if (!functionInput) return;
    
    const start = functionInput.selectionStart || 0;
    const end = functionInput.selectionEnd || 0;
    const currentValue = functionInput.value;
    
    functionInput.value = currentValue.slice(0, start) + text + currentValue.slice(end);
    
    // Устанавливаем курсор после вставленного текста
    const newPosition = start + text.length;
    functionInput.setSelectionRange(newPosition, newPosition);
    functionInput.focus();
}

function insertFunction(funcName) {
    const functionInput = document.getElementById('functionInput');
    if (!functionInput) return;
    
    const start = functionInput.selectionStart || 0;
    const end = functionInput.selectionEnd || 0;
    const currentValue = functionInput.value;
    
    // Определяем, что нужно вставить в зависимости от функции
    let textToInsert = '';
    if (funcName === 'sqrt') {
        textToInsert = 'sqrt(x)';
    } else if (funcName === 'abs') {
        textToInsert = 'abs(x)';
    } else {
        textToInsert = funcName + '(x)';
    }
    
    functionInput.value = currentValue.slice(0, start) + textToInsert + currentValue.slice(end);
    
    // Устанавливаем курсор внутри скобок
    const newPosition = start + textToInsert.indexOf('(') + 1;
    functionInput.setSelectionRange(newPosition, newPosition);
    functionInput.focus();
}

function deleteFromInput() {
    const functionInput = document.getElementById('functionInput');
    if (!functionInput) return;
    
    const start = functionInput.selectionStart || 0;
    const end = functionInput.selectionEnd || 0;
    const currentValue = functionInput.value;
    
    if (start === end && start > 0) {
        // Удаляем один символ перед курсором
        functionInput.value = currentValue.slice(0, start - 1) + currentValue.slice(start);
        functionInput.setSelectionRange(start - 1, start - 1);
    } else {
        // Удаляем выделенный текст
        functionInput.value = currentValue.slice(0, start) + currentValue.slice(end);
        functionInput.setSelectionRange(start, start);
    }
    functionInput.focus();
}

function clearInput() {
    const functionInput = document.getElementById('functionInput');
    if (functionInput) {
        functionInput.value = '';
        functionInput.focus();
    }
}

// Поддержка Enter для калькулятора производных
document.addEventListener('keydown', function(event) {
    if (currentMode === 'derivative' && event.key === 'Enter') {
        const functionInput = document.getElementById('functionInput');
        if (document.activeElement === functionInput || 
            document.activeElement === document.getElementById('pointInput')) {
            calculateDerivative();
        }
    }
});

// Функции для калькулятора дробей
let fractions = [];
let fractionCounter = 0;

// Инициализация калькулятора дробей
function initFractionCalculator() {
    fractions = [];
    fractionCounter = 0;
    const exampleRow = document.getElementById('fractionExampleRow');
    if (exampleRow) {
        exampleRow.innerHTML = '';
        addFraction(); // Добавляем первую дробь
        addFraction(); // Добавляем вторую дробь
    }
}

function addFraction() {
    fractionCounter++;
    const fractionId = `frac${fractionCounter}`;
    const exampleRow = document.getElementById('fractionExampleRow');
    
    if (!exampleRow) return;
    
    const fractionDiv = document.createElement('div');
    fractionDiv.className = 'fraction-item';
    fractionDiv.id = `fractionItem${fractionCounter}`;
    
    if (fractions.length > 0) {
        // Добавляем оператор перед дробью
        const operatorDiv = document.createElement('div');
        operatorDiv.className = 'fraction-operator-inline';
        
        const operatorSelect = document.createElement('select');
        operatorSelect.className = 'fraction-operator-select';
        operatorSelect.id = `operator${fractionCounter}`;
        operatorSelect.innerHTML = `
            <option value="+">+</option>
            <option value="-">−</option>
            <option value="*">×</option>
            <option value="/">÷</option>
        `;
        
        operatorDiv.appendChild(operatorSelect);
        exampleRow.appendChild(operatorDiv);
    }
    
    // Добавляем дробь (вертикальный формат: числитель сверху, знаменатель снизу)
    fractionDiv.innerHTML = `
        <div class="fraction-input-vertical">
            <input type="number" id="${fractionId}Num" class="fraction-input-num" placeholder="Числ." value="" />
            <div class="fraction-line-horizontal"></div>
            <input type="number" id="${fractionId}Den" class="fraction-input-den" placeholder="Знам." value="" />
        </div>
        <button class="fraction-remove-btn" onclick="removeFraction(${fractionCounter})" title="Удалить дробь">×</button>
    `;
    
    exampleRow.appendChild(fractionDiv);
    
    // Добавляем знак равно в конце
    const equalsDiv = exampleRow.querySelector('.fraction-equals');
    if (equalsDiv) {
        equalsDiv.remove();
    }
    
    const equals = document.createElement('div');
    equals.className = 'fraction-operator-inline fraction-equals';
    equals.innerHTML = '<div class="operator-display">=</div>';
    exampleRow.appendChild(equals);
    
    fractions.push({ id: fractionId, index: fractionCounter });
}

function removeFraction(index) {
    if (fractions.length <= 2) {
        alert('Минимум должно быть две дроби');
        return;
    }
    
    const item = document.getElementById(`fractionItem${index}`);
    const operator = document.getElementById(`operator${index}`);
    
    if (item) {
        // Удаляем оператор перед этой дробью (если есть)
        if (operator && operator.parentElement) {
            operator.parentElement.remove();
        }
        item.remove();
        
        // Удаляем из массива
        fractions = fractions.filter(f => f.index !== index);
    }
    
    // Обновляем знак равно
    const exampleRow = document.getElementById('fractionExampleRow');
    const equalsDiv = exampleRow.querySelector('.fraction-equals');
    if (equalsDiv) {
        equalsDiv.remove();
    }
    
    if (fractions.length > 0) {
        const equals = document.createElement('div');
        equals.className = 'fraction-operator-inline fraction-equals';
        equals.innerHTML = '<div class="operator-display">=</div>';
        exampleRow.appendChild(equals);
    }
}

// Наибольший общий делитель (НОД)
function gcd(a, b) {
    a = Math.abs(a);
    b = Math.abs(b);
    while (b !== 0) {
        const temp = b;
        b = a % b;
        a = temp;
    }
    return a;
}

// Упрощение дроби
function simplifyFraction(numerator, denominator) {
    if (denominator === 0) {
        return { numerator: 0, denominator: 1, error: 'Деление на ноль' };
    }
    
    if (numerator === 0) {
        return { numerator: 0, denominator: 1 };
    }
    
    const divisor = gcd(numerator, denominator);
    let num = numerator / divisor;
    let den = denominator / divisor;
    
    // Обрабатываем знак
    if (den < 0) {
        num = -num;
        den = -den;
    }
    
    return { numerator: num, denominator: den };
}

// Форматирование дроби для отображения
function formatFraction(numerator, denominator) {
    if (denominator === 0) {
        return '<span style="color: #e53e3e;">Ошибка: деление на ноль</span>';
    }
    
    if (numerator === 0) {
        return '0';
    }
    
    const simplified = simplifyFraction(numerator, denominator);
    let num = simplified.numerator;
    let den = simplified.denominator;
    
    // Если знаменатель равен 1, показываем только числитель
    if (den === 1) {
        return num.toString();
    }
    
    // Если числитель больше знаменателя, показываем смешанное число
    if (Math.abs(num) >= Math.abs(den)) {
        const whole = Math.floor(Math.abs(num) / Math.abs(den));
        const remainder = Math.abs(num) % Math.abs(den);
        if (num < 0) {
            if (remainder === 0) {
                return (-whole).toString();
            }
            return `-${whole} <span class="fraction-number"><span class="fraction-numerator">${remainder}</span><span class="fraction-denominator">${den}</span></span>`;
        } else {
            if (remainder === 0) {
                return whole.toString();
            }
            return `${whole} <span class="fraction-number"><span class="fraction-numerator">${remainder}</span><span class="fraction-denominator">${den}</span></span>`;
        }
    }
    
    // Обычная дробь
    return `<span class="fraction-number"><span class="fraction-numerator">${num}</span><span class="fraction-denominator">${den}</span></span>`;
}

function calculateFraction() {
    const resultDiv = document.getElementById('fractionResultText');
    
    if (fractions.length < 2) {
        resultDiv.innerHTML = '<span style="color: #e53e3e;">Нужно минимум две дроби</span>';
        return;
    }
    
    // Собираем все дроби и операции
    let resultNum = null;
    let resultDen = null;
    
    for (let i = 0; i < fractions.length; i++) {
        const frac = fractions[i];
        const num = parseInt(document.getElementById(`${frac.id}Num`).value) || 0;
        const den = parseInt(document.getElementById(`${frac.id}Den`).value) || 1;
        
        if (den === 0) {
            resultDiv.innerHTML = '<span style="color: #e53e3e;">Ошибка: деление на ноль</span>';
            return;
        }
        
        if (i === 0) {
            resultNum = num;
            resultDen = den;
        } else {
            // Получаем оператор перед этой дробью
            const operatorSelect = document.getElementById(`operator${frac.index}`);
            const operator = operatorSelect ? operatorSelect.value : '+';
            
            let newNum, newDen;
            
            switch (operator) {
                case '+':
                    // Сложение: (a/b) + (c/d) = (ad + bc) / bd
                    newNum = resultNum * den + num * resultDen;
                    newDen = resultDen * den;
                    break;
                case '-':
                    // Вычитание: (a/b) - (c/d) = (ad - bc) / bd
                    newNum = resultNum * den - num * resultDen;
                    newDen = resultDen * den;
                    break;
                case '*':
                    // Умножение: (a/b) * (c/d) = ac / bd
                    newNum = resultNum * num;
                    newDen = resultDen * den;
                    break;
                case '/':
                    // Деление: (a/b) / (c/d) = ad / bc
                    if (num === 0) {
                        resultDiv.innerHTML = '<span style="color: #e53e3e;">Ошибка: деление на ноль</span>';
                        return;
                    }
                    newNum = resultNum * den;
                    newDen = resultDen * num;
                    break;
                default:
                    newNum = resultNum;
                    newDen = resultDen;
            }
            
            resultNum = newNum;
            resultDen = newDen;
        }
    }
    
    resultDiv.innerHTML = formatFraction(resultNum, resultDen);
}

function clearFraction() {
    const exampleRow = document.getElementById('fractionExampleRow');
    if (exampleRow) {
        exampleRow.innerHTML = '';
    }
    const resultDiv = document.getElementById('fractionResultText');
    if (resultDiv) {
        resultDiv.textContent = '?';
    }
    initFractionCalculator();
}

// Функция построения графика
function plotGraph() {
    const functionInput = document.getElementById('functionInput');
    const graphContainer = document.getElementById('graphContainer');
    const graphCanvas = document.getElementById('graphCanvas');
    
    if (!functionInput || !functionInput.value.trim()) {
        alert('Пожалуйста, сначала введите функцию');
        return;
    }
    
    try {
        // Вычисляем производную
        const func = functionInput.value.trim();
        let derivative;
        
        // Если функция изменилась, пересчитываем производную
        if (lastFunction !== func || !lastDerivative) {
            try {
                derivative = findDerivative(func);
                lastFunction = func;
                lastDerivative = derivative;
            } catch (error) {
                alert('Ошибка при вычислении производной: ' + error.message);
                return;
            }
        } else {
            derivative = lastDerivative;
        }
        
        // Показываем контейнер графика
        graphContainer.style.display = 'block';
        
        // Получаем параметры диапазона
        const rangeStart = parseFloat(document.getElementById('graphRangeStart').value) || -10;
        const rangeEnd = parseFloat(document.getElementById('graphRangeEnd').value) || 10;
        const step = parseFloat(document.getElementById('graphStep').value) || 0.1;
        
        // Генерируем точки для графика
        const labels = [];
        const originalData = [];
        const derivativeData = [];
        
        for (let x = rangeStart; x <= rangeEnd; x += step) {
            labels.push(x.toFixed(2));
            
            try {
                const origValue = evaluateExpression(func, x);
                originalData.push(isFinite(origValue) ? origValue : null);
            } catch (e) {
                originalData.push(null);
            }
            
            try {
                const derivValue = evaluateExpression(derivative, x);
                derivativeData.push(isFinite(derivValue) ? derivValue : null);
            } catch (e) {
                derivativeData.push(null);
            }
        }
        
        // Уничтожаем предыдущий график, если он существует
        if (graphChart) {
            graphChart.destroy();
        }
        
        // Создаем новый график
        const ctx = graphCanvas.getContext('2d');
        graphChart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: labels,
                datasets: [
                    {
                        label: 'Исходная функция: ' + func,
                        data: originalData,
                        borderColor: '#667eea',
                        backgroundColor: 'rgba(102, 126, 234, 0.1)',
                        borderWidth: 2,
                        fill: false,
                        tension: 0.4,
                        pointRadius: 0,
                        pointHoverRadius: 4
                    },
                    {
                        label: 'Производная: ' + derivative,
                        data: derivativeData,
                        borderColor: '#f5576c',
                        backgroundColor: 'rgba(245, 87, 108, 0.1)',
                        borderWidth: 2,
                        fill: false,
                        tension: 0.4,
                        pointRadius: 0,
                        pointHoverRadius: 4,
                        borderDash: [5, 5]
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: true,
                aspectRatio: 2,
                interaction: {
                    intersect: false,
                    mode: 'index'
                },
                plugins: {
                    legend: {
                        display: true,
                        position: 'top',
                        labels: {
                            font: {
                                size: 12
                            },
                            usePointStyle: true
                        }
                    },
                    tooltip: {
                        enabled: true,
                        callbacks: {
                            label: function(context) {
                                let label = context.dataset.label || '';
                                if (label) {
                                    label += ': ';
                                }
                                if (context.parsed.y !== null) {
                                    label += context.parsed.y.toFixed(4);
                                }
                                return label;
                            }
                        }
                    }
                },
                scales: {
                    x: {
                        title: {
                            display: true,
                            text: 'x',
                            font: {
                                size: 14,
                                weight: 'bold'
                            }
                        },
                        grid: {
                            color: 'rgba(0, 0, 0, 0.05)'
                        }
                    },
                    y: {
                        title: {
                            display: true,
                            text: 'y',
                            font: {
                                size: 14,
                                weight: 'bold'
                            }
                        },
                        grid: {
                            color: 'rgba(0, 0, 0, 0.05)'
                        }
                    }
                }
            }
        });
        
        // Прокручиваем к графику
        graphContainer.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        
    } catch (error) {
        alert('Ошибка при построении графика: ' + error.message);
    }
}
