package code_generation;
import lexer.*;
import parser.*;
import java.util.*;

public class RunCodeGen {
    public static void main(String[] args) {
        String code = "main() { make x = 10 make y = x + 5 }";
        
        System.out.println("CODE GENERATOR TEST");
        System.out.println("Input: " + code + "\n");
        
        Lexer lexer = new Lexer(code);
        Parser parser = new Parser(lexer.tokenize());
        ASTNode.ProgramNode ast = parser.parse();
        
        BytecodeGenerator gen = new BytecodeGenerator();
        List<Instruction> bytecode = gen.generate(ast);
        
        System.out.println("Bytecode generated: " + bytecode.size() + " instructions\n");
        for (int i = 0; i < bytecode.size(); i++) {
            System.out.printf("%3d: %s\n", i, bytecode.get(i));
        }
    }
}