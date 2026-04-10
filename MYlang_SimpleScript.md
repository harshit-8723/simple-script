# SimpleScript Language Documentation

SimpleScript is a custom-built, compiled programming language designed for educational purposes. It features a full Java-based compilation pipeline that tokenizes code, builds an Abstract Syntax Tree (AST), generates platform-independent bytecode, and executes it on a custom stack-based virtual machine.

---

## 1. Syntax & Working Examples

### Variables (Optional `make` Keyword)

SimpleScript allows flexible variable declaration. The `make` keyword is optional.

```javascript
// Both are valid
make x = 10
y = 20

// Strings and booleans
name = "Technophile"
flag = true
```

---

### Arithmetic (BODMAS Supported)

Standard operator precedence is followed. All numbers are treated as double values.

**Operators:** `+`, `-`, `*`, `/`, `%`

```javascript
result = (10 + 5) * 2 / 3 - 1
```

---

### Output (`write` Function)

#### Method 1: Comma Separation

Each argument is printed on a new line.

```javascript
write("Sum:", 30)

// Output:
// Sum:
// 30.0
```

#### Method 2: String Concatenation

Outputs everything on a single line.

```javascript
write("Sum: " + 30)

// Output:
// Sum: 30.0
```

---

### Conditionals (`check` / `otherwise`)

**Operators:** `>`, `<`, `>=`, `<=`, `==`, `!=`, `&&`, `||`

```javascript
age = 20

check (age >= 18) {
    write("Adult")
} otherwise {
    write("Minor")
}
```

---

### Loops (`repeat`)

```javascript
repeat (i = 1, i <= 3, i = i + 1) {
    write("Count: " + i)
}
```

---

### Custom Functions

```javascript
define getArea(length, width) {
    return length * width
}

main() {
    area = getArea(5, 5)
    write("Area is: " + area)
}
```

---

## 2. Advanced Mechanics

### Floating Code (Global Scripting)

Code outside `main()` is allowed.

```javascript
main() {
    x = 10
}

y = 20
```

**Explanation:**  
The parser processes the program top-to-bottom and wraps everything into a single `ProgramNode`. The bytecode generator executes it sequentially.

**Best Practice:** Keep logic inside `main()` or functions for clarity.

---

## 3. Limitations & What Does NOT Work

SimpleScript is an MVP compiler. Some limitations exist due to simplified architecture.

---

### 1. `read()` Does Not Work in Web UI

```javascript
main() {
    write("Enter your name:")
    read(name)
}
```

**Reason:**  
`read()` blocks execution waiting for input (`System.in`). The web API expects immediate execution, causing request timeouts.

---

### 2. No Variable Scoping (Global Memory Only)

```javascript
main() {
    score = 100
    resetScore()
    write(score) // Expected: 100, Actual: 0
}

define resetScore() {
    score = 0
}
```

**Reason:**  
All variables share a global memory map. No local scope exists.

---

### 3. Recursion Not Supported

```javascript
define factorial(n) {
    check (n <= 1) { return 1 }
    return n * factorial(n - 1)
}
```

**Reason:**  
No stack frames. Recursive calls overwrite global variables, corrupting state.

---

### 4. Arrays & Lists Not Supported

```javascript
myList = [1, 2, 3]
```

**Reason:**  
Lexer and parser recognize arrays, but the VM lacks memory allocation and opcodes for them.

---

### 5. No String Methods

```javascript
name = "Technophile"
len = name.length
```

**Reason:**  
Strings are treated as primitive values. No object methods are implemented.

---

## Summary

SimpleScript is designed as a learning-focused compiler project with a simplified architecture. It supports core programming constructs like variables, loops, conditionals, and functions, but does not inlcude features such as local scope, recursion, and dynamic memory structures.
