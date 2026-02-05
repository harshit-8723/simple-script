package lexer;

public enum TokenType {
    // keywords in custom programming language
    MAKE, 
    DEFINE,
    CHECK,
    OTHERWISE,
    REPEAT, 
    RETURN,
    END, 
    MAIN,
    READ, 
    WRITE,
    TRUE,
    FALSE,


    // identifiers and the literals
    IDENTIFIER, 
    NUMBER,
    STRING,
    BOOLEAN,


    // operators 
    PLUS, 
    MINUS, 
    MULTIPLY,
    DIVIDE,
    MODULO,
    ASSIGN,
    EQUAL,
    NOT_EQUAL,
    LESS,
    GREATER,
    LESS_EQUAL,
    GREATER_EQUAL,
    AND,
    OR,
    NOT,

    // delimeters
    LPAREN, //  this is for left parenthesis
    RPAREN, // for right parenthesis
    LBRACKET,
    RBRACKET,
    LBRACE,
    RBRACE,
    COMMA,
    DOT,

    // special tokens
    EOF,
    NEWLINE,
    COMMENT
    
}