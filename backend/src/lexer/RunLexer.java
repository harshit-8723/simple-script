package lexer;

import java.util.*;

public class RunLexer {
    public static void main(String[] args) {
        String code = "main() { make x = 10 make y = 20 write(\"Sum:\", x + y) }";
        
        System.out.println("LEXER TEST");
        System.out.println("input: " + code + "\n");
        
        Lexer lexer = new Lexer(code);
        List<Token> tokens = lexer.tokenize();
        
        System.out.println("tokens found: " + tokens.size() + "\n");
        for (int i = 0; i < tokens.size(); i++) {
            System.out.printf("%3d. %-15s '%s'\n", i, tokens.get(i).getTokenType(), tokens.get(i).getValue());
        }
    }
}