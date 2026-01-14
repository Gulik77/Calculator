#include <iostream>
#include <iomanip>
using namespace std;

int main() {
    double num1, num2, result;
    char operation;
    
    cout << "=== Простой калькулятор ===" << endl;
    cout << "Введите первое число: ";
    cin >> num1;
    
    cout << "Введите операцию (+, -, *, /): ";
    cin >> operation;
    
    cout << "Введите второе число: ";
    cin >> num2;
    
    switch (operation) {
        case '+':
            result = num1 + num2;
            break;
        case '-':
            result = num1 - num2;
            break;
        case '*':
            result = num1 * num2;
            break;
        case '/':
            if (num2 != 0) {
                result = num1 / num2;
            } else {
                cout << "Ошибка: деление на ноль!" << endl;
                return 1;
            }
            break;
        default:
            cout << "Ошибка: неверная операция!" << endl;
            return 1;
    }
    
    cout << fixed << setprecision(2);
    cout << "\nРезультат: " << num1 << " " << operation << " " << num2 << " = " << result << endl;
    
    return 0;
}

