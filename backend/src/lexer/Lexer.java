package lexer;

/**
 * LEXER
 * * this is the first phase lexical analysis on source code.
 * It scans char by char and extracts each tokens.
 * Tokens are the smallest meaningful units like keywords, numbers, operators etc.
 * * eg: "make x = 10" becomes tokens: [MAKE, IDENTIFIER(x), ASSIGN, NUMBER(10)]
 */

import java.util.*;
import java.util.regex.*;

public class Lexer {
    private String source;
    private int line;
    private int column;
    private List<Token> tokens;

    // map for checking whether a token is a command or a variable
    private static final Map<String, TokenType> KEYWORDS = new HashMap<>();
    private static final Map<String, TokenType> SYMBOLS = new HashMap<>();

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

        SYMBOLS.put("+", TokenType.PLUS);
        SYMBOLS.put("-", TokenType.MINUS);
        SYMBOLS.put("*", TokenType.MULTIPLY);
        SYMBOLS.put("/", TokenType.DIVIDE);
        SYMBOLS.put("%", TokenType.MODULO);
        SYMBOLS.put("=", TokenType.ASSIGN);
        SYMBOLS.put("==", TokenType.EQUAL);
        SYMBOLS.put("!=", TokenType.NOT_EQUAL);
        SYMBOLS.put("!", TokenType.NOT);
        SYMBOLS.put("<", TokenType.LESS);
        SYMBOLS.put(">", TokenType.GREATER);
        SYMBOLS.put("<=", TokenType.LESS_EQUAL);
        SYMBOLS.put(">=", TokenType.GREATER_EQUAL);
        SYMBOLS.put("&&", TokenType.AND);
        SYMBOLS.put("||", TokenType.OR);
        SYMBOLS.put("(", TokenType.LPAREN);
        SYMBOLS.put(")", TokenType.RPAREN);
        SYMBOLS.put("[", TokenType.LBRACKET);
        SYMBOLS.put("]", TokenType.RBRACKET);
        SYMBOLS.put("{", TokenType.LBRACE);
        SYMBOLS.put("}", TokenType.RBRACE);
        SYMBOLS.put(",", TokenType.COMMA);
        SYMBOLS.put(".", TokenType.DOT);
    }

    private static final Pattern TOKEN_PATTERN = Pattern.compile(
        "(?<COMMENT>//[^\\n]*)" +
        "|(?<STRING>\"[^\"]*\")" +
        "|(?<INVALIDNUMBER>\\d+(\\.\\d+)?[a-zA-Z_]+)" +
        "|(?<NUMBER>\\d+(\\.\\d+)?)" +
        "|(?<IDENTIFIER>[a-zA-Z_][a-zA-Z0-9_]*)" +
        "|(?<OPERATOR>==|!=|<=|>=|&&|\\|\\||[+\\-*/%=!<>])" +
        "|(?<DELIMITER>[()\\[\\]{},.])" +
        "|(?<WHITESPACE>\\s+)" +
        "|(?<INVALID>.)"
    );

    public Lexer(String source) {
        this.source = source;
        // assigning default values
        this.line = 1;
        this.column = 1;
        this.tokens = new ArrayList<>();
    }

    /**
     * this is the main tokenizer function
     * it will scan the entire code and create the tokens
     */
    public List<Token> tokenize() {
        Matcher matcher = TOKEN_PATTERN.matcher(source);

        while (matcher.find()) {
            String match = matcher.group();
            int currentLine = line;
            int currentCol = column;

            for (int i = 0; i < match.length(); i++) {
                if (match.charAt(i) == '\n') {
                    line++;
                    column = 1;
                } else {
                    column++;
                }
            }

            if (matcher.group("WHITESPACE") != null || matcher.group("COMMENT") != null) {
                continue;
            }

            if (matcher.group("INVALIDNUMBER") != null) {
                throw new RuntimeException("Invalid number format: '" + match + "' at line " + currentLine + ", column " + currentCol);
            } else if (matcher.group("NUMBER") != null) {
                tokens.add(new Token(TokenType.NUMBER, match, currentLine, currentCol));
            } else if (matcher.group("STRING") != null) {
                String strValue = match.substring(1, match.length() - 1);
                tokens.add(new Token(TokenType.STRING, strValue, currentLine, currentCol));
            } else if (matcher.group("IDENTIFIER") != null) {
                TokenType type = KEYWORDS.getOrDefault(match, TokenType.IDENTIFIER);
                tokens.add(new Token(type, match, currentLine, currentCol));
            } else if (matcher.group("OPERATOR") != null || matcher.group("DELIMITER") != null) {
                TokenType type = SYMBOLS.get(match);
                tokens.add(new Token(type, match, currentLine, currentCol));
            } else if (matcher.group("INVALID") != null) {
                // if somethign is wrong throwing the error 
                throw new RuntimeException("Unexpected character: '" + match + "' at line " + currentLine + ", column " + currentCol);
            }
        }

        // last token we will add is end of file token
        tokens.add(new Token(TokenType.EOF, "", line, column));
        return tokens;
    }
}