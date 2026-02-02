
/**
 * this is the first phase of compiler 
 * this will perform lexical analysis
 * scans character by character and then take out token from them 
 */

import java.util.*;

public class Lexer {
    private String source; // the source code (this will be our program)
    private int position; // pointer to track position of character
    private int line;
    private int column;
    private char currentChar; // current character at the position
    private List<Tokens> tokens;

    // map for checking whether a token is a command or a variable
    private static final Map<String, TokenTypes> KEYWORDS = new HashMap<>();

    static {
        KEYWORDS.put("make", TokenTypes.MAKE);
        KEYWORDS.put("define", TokenTypes.DEFINE);
        KEYWORDS.put("check", TokenTypes.CHECK);
        KEYWORDS.put("otherwise", TokenTypes.OTHERWISE);
        KEYWORDS.put("repeat", TokenTypes.REPEAT);
        KEYWORDS.put("return", TokenTypes.RETURN);
        KEYWORDS.put("end", TokenTypes.END);
        KEYWORDS.put("main", TokenTypes.MAIN);
        KEYWORDS.put("read", TokenTypes.READ);
        KEYWORDS.put("write", TokenTypes.WRITE);
        KEYWORDS.put("true", TokenTypes.TRUE);
        KEYWORDS.put("false", TokenTypes.FALSE);
    }

    
    public Lexer(String source) {
        this.source = source;
        // assiginig default values
        this.position = 0;
        this.line = 1;
        this.column = 1;
        this.currentChar = source.length() > 0 ? source.charAt(0) : '\0';
        this.tokens = new ArrayList<>();
    }


    // this function will move the pointer forward
    private void movePointer(){
        position++;
        column++;
        if(position < source.length()){
            currentChar = source.charAt(position); //got the character at the position;
            // if the character is '\n' move to the next line column 1
            if(currentChar == '\n'){
                line++;
                column = 1;
            }
        } else {
            currentChar = '\0';
        }
    }


    // skips whitespaces, new line or null 
    private void skipWhitespace(){
        while(currentChar != '\0' && Character.isWhitespace(currentChar) && currentChar != '\n'){
            movePointer();
        }
    }


    // peek the next character not moving the pointer 
    // tomake sure that there is a difference of its = or ==
    // offset : represent how ahead to see in the source code
    private char seeNextChar(int offset){
        int pos = position + offset;
        return pos < source.length() ? source.charAt(pos) : '\0';
    }


    // skips the comments if it exists
    private void skipComment(){
        if(currentChar == '/' && seeNextChar(1) == '/'){
            // unitl we reach till the end of comments
            while(currentChar != '\0' && currentChar != '\n') {
                movePointer();
            }
        }
    }


    // makes the full number
    private Tokens makeNumber(){
        int startCol = column;
        StringBuilder  num = new StringBuilder();
        while(currentChar != '\0' && Character.isDigit(currentChar) || currentChar == '.'){
            num.append(currentChar);
            movePointer();
        }
        return new Tokens(TokenTypes.NUMBER, num.toString(), line, startCol);
    }



    // making the string
    private Tokens makeString(){
        int startCol = column;
        StringBuilder str = new StringBuilder();
        movePointer(); // here trying to skip the opening quotation

        while (currentChar != '\0' && currentChar != '"') {
            str.append(currentChar);
            movePointer();
        }

        if(currentChar == '"') {
            movePointer(); // skipping the closing quotation
        }

        return new Tokens(TokenTypes.STRING, str.toString(), line, startCol);

    }


}
