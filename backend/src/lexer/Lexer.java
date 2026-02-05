package lexer;

/**
 * LEXER
 * 
 * this is the first phase lexical analysis on source code.
 * It scans char by char and extracts each tokens.
 * Tokens are the smallest meaningful units like keywords, numbers, operators etc.
 * 
 * eg: "make x = 10" becomes tokens: [MAKE, IDENTIFIER(x), ASSIGN, NUMBER(10)]
 */

import java.util.*;

public class Lexer {
    private String source; // the source code
    private int position; // pointer to track position of char
    private int line;
    private int column;
    private char currentChar; // current char at the position
    private List<Token> tokens;

    // map for checking whether a token is a command or a variable
    private static final Map<String, TokenType> KEYWORDS = new HashMap<>();

    static {
        KEYWORDS.put("make", TokenType.MAKE);
        KEYWORDS.put("define", TokenType.DEFINE);
        KEYWORDS.put("check", TokenType.CHECK);
        KEYWORDS.put("otherwise", TokenType.OTHERWISE);
        KEYWORDS.put("repeat", TokenType.REPEAT);
        KEYWORDS.put("return", TokenType.RETURN);
        KEYWORDS.put("main", TokenType.MAIN);
        KEYWORDS.put("read", TokenType.READ);
        KEYWORDS.put("write", TokenType.WRITE);
        KEYWORDS.put("true", TokenType.TRUE);
        KEYWORDS.put("false", TokenType.FALSE);
    }

    public Lexer(String source) {
        this.source = source;
        // assigning default values
        this.position = 0;
        this.line = 1;
        this.column = 1;
        this.currentChar = source.length() > 0 ? source.charAt(0) : '\0';
        this.tokens = new ArrayList<>();
    }

    // this function will move the pointer forward
    private void movePointer() {
        position++;
        column++;
        if (position < source.length()) {
            currentChar = source.charAt(position); // got the character at the position
            // if the character is '\n' move to the next line column 1
            if (currentChar == '\n') {
                line++;
                column = 1;
            }
        } else {
            currentChar = '\0';
        }
    }

    // skips whitespaces, new line or null
    private void skipWhitespace() {
        while (currentChar != '\0' && Character.isWhitespace(currentChar) && currentChar != '\n') {
            movePointer();
        }
    }

    // peek the next character without moving the pointer
    // to make sure that there is a difference between = and ==
    // offset: represents how far ahead to see in the source code
    private char seeNextChar(int offset) {
        int pos = position + offset;
        return pos < source.length() ? source.charAt(pos) : '\0';
    }

    // skips the comments if they exist
    private void skipComment() {
        if (currentChar == '/' && seeNextChar(1) == '/') {
            // until we reach the end of comments
            while (currentChar != '\0' && currentChar != '\n') {
                movePointer();
            }
        }
    }

    // makes the full number integers and decimals 
    private Token makeNumber() {
        int startCol = column;
        StringBuilder num = new StringBuilder();
        
        while (currentChar != '\0' && (Character.isDigit(currentChar) || currentChar == '.')) {
            num.append(currentChar);
            movePointer();
        }
        
        return new Token(TokenType.NUMBER, num.toString(), line, startCol);
    }

    // making the string we will consider every thing between the quotes as string 
    private Token makeString() {
        int startCol = column;
        StringBuilder str = new StringBuilder();
        movePointer(); // we will skip the opening quotation

        while (currentChar != '\0' && currentChar != '"') {
            str.append(currentChar);
            movePointer();
        }

        if (currentChar == '"') {
            movePointer(); // skipping the closing quotation
        }

        return new Token(TokenType.STRING, str.toString(), line, startCol);
    }

    // makes identifiers , variable names and checks if they are keywords
    private Token makeIdentifier() {
        int startCol = column;
        StringBuilder id = new StringBuilder();

        // keep reading till we get letters, digits or underscore
        while (currentChar != '\0' && (Character.isLetterOrDigit(currentChar) || currentChar == '_')) {
            id.append(currentChar);
            movePointer();
        }

        String value = id.toString();
        // check if this identifier is actually a keyword
        TokenType type = KEYWORDS.getOrDefault(value, TokenType.IDENTIFIER);

        return new Token(type, value, line, startCol);
    }

    /**
     * this is the main tokenizer function
     * it will scan the entire code and create the tokens
     */
    public List<Token> tokenize() {
        while (currentChar != '\0') {
            skipWhitespace();

            if (currentChar == '\0')
                break;

            // skipping  comments // 
            if (currentChar == '/' && seeNextChar(1) == '/') {
                skipComment();
                continue;
            }

            // skipping newlines
            if (currentChar == '\n') {
                movePointer();
                continue;
            }

            // if it starts with a digit then it will be a number
            if (Character.isDigit(currentChar)) {
                tokens.add(makeNumber());
                continue;
            }

            // if it starts with a quote its string
            if (currentChar == '"') {
                tokens.add(makeString());
                continue;
            }

            // if it starts with a letter or underscore so its identifier
            if (Character.isLetter(currentChar) || currentChar == '_') {
                tokens.add(makeIdentifier());
                continue;
            }

            // handle all operators and delimiters, seperators
            int startCol = column;
            switch (currentChar) {
                case '+':
                    tokens.add(new Token(TokenType.PLUS, "+", line, startCol));
                    movePointer();
                    break;
                case '-':
                    tokens.add(new Token(TokenType.MINUS, "-", line, startCol));
                    movePointer();
                    break;
                case '*':
                    tokens.add(new Token(TokenType.MULTIPLY, "*", line, startCol));
                    movePointer();
                    break;
                case '/':
                    tokens.add(new Token(TokenType.DIVIDE, "/", line, startCol));
                    movePointer();
                    break;
                case '%':
                    tokens.add(new Token(TokenType.MODULO, "%", line, startCol));
                    movePointer();
                    break;
                case '=':
                    // check if  == or just =
                    if (seeNextChar(1) == '=') {
                        tokens.add(new Token(TokenType.EQUAL, "==", line, startCol));
                        movePointer();
                        movePointer();
                    } else {
                        tokens.add(new Token(TokenType.ASSIGN, "=", line, startCol));
                        movePointer();
                    }
                    break;
                case '!':
                    if (seeNextChar(1) == '=') {
                        tokens.add(new Token(TokenType.NOT_EQUAL, "!=", line, startCol));
                        movePointer();
                        movePointer();
                    } else {
                        tokens.add(new Token(TokenType.NOT, "!", line, startCol));
                        movePointer();
                    }
                    break;
                case '<':
                    if (seeNextChar(1) == '=') {
                        tokens.add(new Token(TokenType.LESS_EQUAL, "<=", line, startCol));
                        movePointer();
                        movePointer();
                    } else {
                        tokens.add(new Token(TokenType.LESS, "<", line, startCol));
                        movePointer();
                    }
                    break;
                case '>':
                    if (seeNextChar(1) == '=') {
                        tokens.add(new Token(TokenType.GREATER_EQUAL, ">=", line, startCol));
                        movePointer();
                        movePointer();
                    } else {
                        tokens.add(new Token(TokenType.GREATER, ">", line, startCol));
                        movePointer();
                    }
                    break;
                case '&':
                    if (seeNextChar(1) == '&') {
                        tokens.add(new Token(TokenType.AND, "&&", line, startCol));
                        movePointer();
                        movePointer();
                    }
                    break;
                case '|':
                    if (seeNextChar(1) == '|') {
                        tokens.add(new Token(TokenType.OR, "||", line, startCol));
                        movePointer();
                        movePointer();
                    }
                    break;
                case '(':
                    tokens.add(new Token(TokenType.LPAREN, "(", line, startCol));
                    movePointer();
                    break;
                case ')':
                    tokens.add(new Token(TokenType.RPAREN, ")", line, startCol));
                    movePointer();
                    break;
                case '[':
                    tokens.add(new Token(TokenType.LBRACKET, "[", line, startCol));
                    movePointer();
                    break;
                case ']':
                    tokens.add(new Token(TokenType.RBRACKET, "]", line, startCol));
                    movePointer();
                    break;
                case '{':
                    tokens.add(new Token(TokenType.LBRACE, "{", line, startCol));
                    movePointer();
                    break;
                case '}':
                    tokens.add(new Token(TokenType.RBRACE, "}", line, startCol));
                    movePointer();
                    break;
                case ',':
                    tokens.add(new Token(TokenType.COMMA, ",", line, startCol));
                    movePointer();
                    break;
                case '.':
                    tokens.add(new Token(TokenType.DOT, ".", line, startCol));
                    movePointer();
                    break;
                default:
                    // if somethign is wrong throwing the error 
                    throw new RuntimeException("Unexpected character: '" + currentChar + "' at line " + line + ", column " + column);
            }
        }

        // last token we will add is end of file token
        tokens.add(new Token(TokenType.EOF, "", line, column));
        return tokens;
    }
}