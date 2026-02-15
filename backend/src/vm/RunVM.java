package vm;
import lexer.*;
import parser.*;
import code_generation.*;
import java.util.*;

public class RunVM {
    public static void main(String[] args) {
        String code = "main() { make x = 7 make y = 3/2*44/8889 write(\"Result:\", x / y) }";
        
        System.out.println("VM Test ");
        System.out.println("Input: " + code + "\n");
        
        Lexer lexer = new Lexer(code);
        Parser parser = new Parser(lexer.tokenize());
        ASTNode.ProgramNode ast = parser.parse();
        
        BytecodeGenerator gen = new BytecodeGenerator();
        List<Instruction> bytecode = gen.generate(ast);
        
        System.out.println("Executing bytecode...\n");
        VirtualMachine vm = new VirtualMachine(bytecode);
        List<String> output = vm.execute();
        
        System.out.println("=== OUTPUT ===");
        for (String line : output) {
            System.out.print(line);
        }
    }
}
