# SimpleScript Compiler

A custom programming language compiler built from scratch in Java, featuring a complete compilation pipeline with lexical analysis, parsing, bytecode generation, and virtual machine execution. Includes a React-based web interface for interactive code compilation.

---

## Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Architecture](#architecture)
- [Language Syntax](#language-syntax)
- [Prerequisites](#prerequisites)
- [Installation](#installation)
- [Running the Project](#running-the-project)
- [API Documentation](#api-documentation)
- [Example Programs](#example-programs)
- [Team](#team)

---

## Overview

SimpleScript is a minimal programming language designed for educational purposes. This project implements a full compiler pipeline including:

- Lexical analyzer (tokenization)
- Recursive descent parser (AST generation)
- Bytecode generator
- Stack-based virtual machine
- REST API server
- Web-based IDE interface

The compiler converts SimpleScript source code into platform-independent bytecode, similar to how Java compiles to JVM bytecode. This makes compiled programs portable across different systems.

---

## Features

- Custom language syntax with clean, readable grammar
- Complete compiler implementation without external parser generators
- Four-phase compilation process with detailed output
- Platform-independent bytecode execution
- RESTful API for frontend integration
- Interactive web interface built with React
- Support for variables, arithmetic, conditionals, loops, and fully functioning custom functions
- Comprehensive error reporting with line and column numbers

---

## Architecture

The compiler follows a modular pipeline architecture:

```
Source Code → Lexer → Parser → Code Generator → Virtual Machine → Output
```

**Phase 1: Lexical Analysis** Converts source code into tokens (keywords, identifiers, operators, literals)

**Phase 2: Syntax Analysis** Validates grammar and builds Abstract Syntax Tree (AST)

**Phase 3: Code Generation** Transforms AST into bytecode instructions

**Phase 4: Execution** Virtual machine executes bytecode and produces output

---

## Language Syntax

### Variables (The `make` keyword is optional)


```
make x = 10
make name = "Hello"
pi = 3.14
```

### Variable Reassignment

```
make x = 10
x = x + 5    // x is now 15
```

### Arithmetic

```
make result = (a + b) * c / d
```

### Output

```
write("Hello World")
write("Sum:", x + y)
```

### Conditionals

```
check (x > 10) {
    write("Greater")
} otherwise {
    write("Smaller")
}
```

### Loops

```
repeat (i = 0, i < 10, i = i + 1) {
    write(i)
}
```

### Functions

```
define add(a, b) {
    return a + b
}

main() {
    ans = add(5, 10)
    write(ans)
}
```

### Comments

```
// This is a comment
```

### Data Types

- **Numbers:** `10`, `3.14`, `0.5`
- **Strings:** `"Hello"`, `"World"`
- **Booleans:** `true`, `false`

### Operators

**Arithmetic:** `+`, `-`, `*`, `/`, `%`  
**Comparison:** `>`, `<`, `>=`, `<=`, `==`, `!=`  
**Logical:** `&&`, `||`, `!`

### Keywords

`make`, `check`, `otherwise`, `repeat`, `main`, `write`, `read`, `return`, `define`, `true`, `false`

---

## Prerequisites

### Backend

- Java Development Kit (JDK) 11 or higher
- Gson library (included in project)

### Frontend

- Node.js (v14 or higher)
- npm or yarn

---

## Installation

### Backend Setup

1. Navigate to the backend directory:

```bash
cd backend
```

2. Verify Gson library is present:

```bash
ls gson-2.10.1.jar
```

If missing, download from:

```
https://repo1.maven.org/maven2/com/google/code/gson/gson/2.10.1/gson-2.10.1.jar
```

### Frontend Setup

1. Navigate to the frontend directory:

```bash
cd frontend
```

2. Install dependencies:

```bash
npm install
```

---

## Running the Project

### Testing Individual Phases

Run each compiler phase independently for testing:

**Lexical Analyzer:**

```bash
javac src/lexer/*.java && java -cp src lexer.RunLexer
```

**Parser:**

```bash
javac -cp src src/parser/*.java src/lexer/*.java && java -cp src parser.RunParser
```

**Code Generator:**

```bash
javac -cp src src/code_generation/*.java src/parser/*.java src/lexer/*.java && java -cp src code_generation.RunCodeGen
```

**Virtual Machine:**

```bash
javac -cp src src/vm/*.java src/code_generation/*.java src/parser/*.java src/lexer/*.java && java -cp src vm.RunVM
```

### Running the API Server

Start the backend server (required for frontend):

```bash
javac -cp ".:gson-2.10.1.jar:src" src/server/*.java src/lexer/*.java src/parser/*.java src/code_generation/*.java src/vm/*.java && java -cp ".:gson-2.10.1.jar:src" server.RunServer
```

Server will start on `http://localhost:8080`

### Running the Frontend

In a separate terminal:

```bash
cd frontend
npm run dev
```

Frontend will start on `http://localhost:3000`

---

## API Documentation

### Base URL

```
http://localhost:8080
```

### Endpoints

**POST /compile**

Compiles SimpleScript source code and returns all compilation phases.

**Request:**

```json
{
  "code": "main() { make x = 10 write(x) }"
}
```

**Response:**

```json
{
  "success": true,
  "tokens": [
    {"type": "MAIN", "value": "main", "line": 1, "column": 1},
    {"type": "LPAREN", "value": "(", "line": 1, "column": 5}
  ],
  "ast": {
    "type": "Program",
    "statements": [...]
  },
  "bytecode": [
    "PUSH 10.0",
    "STORE 0",
    "LOAD 0",
    "PRINT"
  ],
  "output": ["10.0"]
}
```

**GET /health**

Health check endpoint.

**Response:**

```json
{
  "status": "ready"
}
```

---

## Example Programs

### Basic Arithmetic

```
main() {
    make x = 5
    make y = 3
    make sum = x + y
    write("Sum is:", sum)
}
```

### Conditional Logic

```
main() {
    make age = 20
    check (age > 18) {
        write("Adult")
    } otherwise {
        write("Minor")
    }
}
```

### Loops

```
main() {
    repeat (i = 0, i < 5, i = i + 1) {
        write("Count:", i)
    }
}
```

### Complex Example

```
main() {
    make total = 0
    repeat (i = 1, i <= 10, i = i + 1) {
        make value = i * 2
        check (value > 10) {
            write("Large:", value)
        }
        total = total + value
    }
    write("Total:", total)
}
```

---

## Team

**Team Name:** Technophile

**Members:**

- Rohit Devrani (Team Lead)
- Anushka Negi
- Harshit Bhatt

**Mentor:** Dr. Chandradeep Bhatt

---

## Notes

This is an educational compiler project demonstrating core compilation concepts with support for variables, control flow, loops, and custom functions. **Note:** The Virtual Machine uses a Global Memory Map for execution, meaning local variable scoping and recursion are not supported in version 1.0

---

## License

This project is developed for educational purposes as part of a college compiler design course.

---

## Acknowledgments

- Built without external parser generators to understand internals
- Thanks to our mentor for guidance throughout the project