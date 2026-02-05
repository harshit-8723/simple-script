package lexer;

// helper class for parser 

public class Token {
    private TokenType type;
    private String value;
    private int line;
    private int column; 
    
    public Token(TokenType type, String value, int line, int column){
        this.type = type; // this stores the type of what the token is 
        this.value = value; // stores the value 
        this.line = line; // stores at which line the token is present
        this.column = column;  // it stores the column of the token present     
    }


    // making the functions to let the parser read the data of the token types
    public TokenType getTokenType() {
        return type;
    }

    public String getValue(){
        return value;
    }

    public int getLine(){
        return line;
    }

    public int getColumn(){
        return column;
    }

    @Override
    public String toString() {
        return "Token(" + type + ", '" + value + "', " + line + ":" + column + ")";
    }

}
