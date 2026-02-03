## **SimpleScript Language Documentation**

---

### **Variables**
``` 
make x = 10
make name = "Hello"
make pi = 3.14
make flag = true
```

---

### **Arithmetic (BODMAS)**
```
make result = (a + b) * c / d - e
```
**Operators:** `+` `-` `*` `/` `%`

---

### **Output**
```
write("Hello World")
write("Value:", x)
```

---

### **Conditionals**
```
check (x > 10) {
    write("Greater")
} otherwise {
    write("Smaller")
}
```
**Operators:** `>` `<` `>=` `<=` `==` `!=` `&&` `||`

---

### **Loops**
```
repeat (i = 0, i < 10, i = i + 1) {
    write(i)
}
```

---

### **Functions**
```
main() {
    make x = 5
    write(x)
}
```

---

### **Comments**
```
// This is a comment
```

---

### **Data Types**
- Numbers: `10`, `3.14`
- Strings: `"text"`
- Booleans: `true`, `false`

---

### **Keywords**
`make` `check` `otherwise` `repeat` `main` `write` `read` `return` `true` `false`

---
