package parser;
import lexer.*;
import java.util.*;

public class RunParser {
    public static void main(String[] args) {
        String code = "main() { make x = 5 + 3 check (x > 5) { write(\"Yes\") } }";
        
        System.out.println("PARSER TEST");
        System.out.println("Input: " + code + "\n");
        
        Lexer lexer = new Lexer(code);
        List<Token> tokens = lexer.tokenize();
        System.out.println("Tokens: " + tokens.size());
        
        Parser parser = new Parser(tokens);
        ASTNode.ProgramNode ast = parser.parse();
        
        System.out.println("\nParse successful!");
        System.out.println("AST: " + ast.toJSON());
    }
}