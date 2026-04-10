package code_generation;

import parser.ASTNode;
import java.util.*;

public class BytecodeGenerator {
    private List<Instruction> instructions;
    // using this map we will give each vairable name and a fixed memory index
    // (slot) in the VM
    private Map<String, Integer> variables;
    private int nextVarIndex;

    public BytecodeGenerator() {
        this.instructions = new ArrayList<>();
        this.variables = new HashMap<>();
        this.nextVarIndex = 0;
    }

    // we will traverse the tree in recursive format and the code generation starts
    // here
    public List<Instruction> generate(ASTNode ast) {
        if (ast instanceof ASTNode.ProgramNode) {
            ASTNode.ProgramNode program = (ASTNode.ProgramNode) ast;
            List<ASTNode.FunctionNode> customFunctions = new ArrayList<>();

            for (ASTNode statement : program.statements) {
                // seprating the custom functions from the normal flow
                if (statement instanceof ASTNode.FunctionNode) {
                    ASTNode.FunctionNode fn = (ASTNode.FunctionNode) statement;
                    if (fn.name.equals("main")) {
                        generateFunction(fn);
                    } else {
                        customFunctions.add(fn);
                    }
                } else {
                    generateStatement(statement);
                }
            }
            // to top the vm we add a Halt instruction
            instructions.add(new Instruction(Instruction.OpCode.HALT));

            // generating all the custom functions at the very end of the file so they dont
            // run automatically
            for (ASTNode.FunctionNode fn : customFunctions) {
                generateFunction(fn);
            }
        }
        return instructions;
    }

    // handeling the differnet types of nodes in the AST
    private void generateStatement(ASTNode node) {
        if (node instanceof ASTNode.VariableDeclarationNode) {
            generateVariableDeclaration((ASTNode.VariableDeclarationNode) node);
        } else if (node instanceof ASTNode.FunctionNode) {
            generateFunction((ASTNode.FunctionNode) node);
        } else if (node instanceof ASTNode.IfNode) {
            generateIf((ASTNode.IfNode) node);
        } else if (node instanceof ASTNode.LoopNode) {
            generateLoop((ASTNode.LoopNode) node);
        } else if (node instanceof ASTNode.ReturnNode) {
            generateReturn((ASTNode.ReturnNode) node);
        } else if (node instanceof ASTNode.FunctionCallNode) {
            generateFunctionCall((ASTNode.FunctionCallNode) node);
        } else {
            generateExpression(node);
        }
    }

    private void generateVariableDeclaration(ASTNode.VariableDeclarationNode node) {
        // first pushing the value of the variable onto the stack then
        generateExpression(node.value);
        // if we have not seen this variable before we will assign it a new memory slot
        if (!variables.containsKey(node.name)) {
            variables.put(node.name, nextVarIndex++);
        }
        // taking the value off the stack and storing it on the assigned slot.
        instructions.add(new Instruction(Instruction.OpCode.STORE, variables.get(node.name)));
    }

    private void generateFunction(ASTNode.FunctionNode node) {
        if (node.name.equals("main")) {
            for (ASTNode stmt : node.body) {
                generateStatement(stmt);
            }
        } else {
            // mark the start of the function for the VM
            instructions.add(new Instruction(Instruction.OpCode.FUNC_START, node.name));

            // assign memory slots for the parameters
            for (String param : node.parameters) {
                if (!variables.containsKey(param)) {
                    variables.put(param, nextVarIndex++);
                }
            }

            // store the values passed by the caller into the parameters
            // doing it backwards because the last argument is on the top of the stack
            for (int i = node.parameters.size() - 1; i >= 0; i--) {
                String param = node.parameters.get(i);
                instructions.add(new Instruction(Instruction.OpCode.STORE, variables.get(param)));
            }

            for (ASTNode stmt : node.body) {
                generateStatement(stmt);
            }

            // add a default return just in case the user forgot to write one
            instructions.add(new Instruction(Instruction.OpCode.RET));
        }
    }

    private void generateIf(ASTNode.IfNode node) {
        // first put the result of the conditon whether its true or false on the stack
        generateExpression(node.condition);

        // now we will add a JIF jump if false but leave its destination as 0 for now
        // because we do not know now where to jump until we have generated the "then"
        // block
        int jifPos = instructions.size();
        instructions.add(new Instruction(Instruction.OpCode.JIF, 0));

        // now generationg the code for the if body
        for (ASTNode stmt : node.thenBranch) {
            generateStatement(stmt);
        }

        if (node.elseBranch != null) {
            // if we have an "else" , then "then" block need to jump over the else block to
            // the end
            int jmpPos = instructions.size();
            instructions.add(new Instruction(Instruction.OpCode.JMP, 0));

            // now after getting the value of "else" from wher it start we can go back and
            // update
            // the original JIF
            int elseStart = instructions.size();
            instructions.set(jifPos, new Instruction(Instruction.OpCode.JIF, elseStart));

            for (ASTNode stmt : node.elseBranch) {
                generateStatement(stmt);
            }

            // finally we will update that jump at the end of the "then" block to point to
            // the end of the source code.
            int end = instructions.size();
            instructions.set(jmpPos, new Instruction(Instruction.OpCode.JMP, end));
        } else {
            // if we have no else then we point the JIF to the current end of the list.
            int end = instructions.size();
            instructions.set(jifPos, new Instruction(Instruction.OpCode.JIF, end));
        }
    }

    private void generateLoop(ASTNode.LoopNode node) {
        // it will intitialize the loop variable
        if (node.init != null) {
            generateStatement(node.init);
        }

        // marking wher we need to jump bakc for each iteration
        int loopStart = instructions.size();
        generateExpression(node.condition);

        // jump our of the loop if condition is false
        int jifPos = instructions.size();
        instructions.add(new Instruction(Instruction.OpCode.JIF, 0));

        for (ASTNode stmt : node.body) {
            generateStatement(stmt);
        }

        // incrementing the variable
        if (node.increment != null) {
            generateStatement(node.increment);
        }

        // checking the condition again by going back
        instructions.add(new Instruction(Instruction.OpCode.JMP, loopStart));

        // filling the jump destination now that now we have reached the end of the
        // block.
        int end = instructions.size();
        instructions.set(jifPos, new Instruction(Instruction.OpCode.JIF, end));
    }

    private void generateReturn(ASTNode.ReturnNode node) {
        if (node.value != null) {
            generateExpression(node.value);
        }
        instructions.add(new Instruction(Instruction.OpCode.RET));
    }

    private void generateFunctionCall(ASTNode.FunctionCallNode node) {
        // console commands like write and read
        if (node.name.equals("write")) {
            for (ASTNode arg : node.arguments) {
                generateExpression(arg);
                instructions.add(new Instruction(Instruction.OpCode.PRINT));
            }
        } else if (node.name.equals("read")) {
            for (ASTNode arg : node.arguments) {
                if (arg instanceof ASTNode.StringNode) {
                    generateExpression(arg);
                    instructions.add(new Instruction(Instruction.OpCode.PRINT));
                } else if (arg instanceof ASTNode.IdentifierNode) {
                    // Ask user for input and save it directly into the variable's slot
                    instructions.add(new Instruction(Instruction.OpCode.INPUT));
                    ASTNode.IdentifierNode id = (ASTNode.IdentifierNode) arg;
                    if (!variables.containsKey(id.name)) {
                        variables.put(id.name, nextVarIndex++);
                    }
                    instructions.add(new Instruction(Instruction.OpCode.STORE, variables.get(id.name)));
                }
            }
        } else {
            // custom function call
            // push all arguments to the stack left to right
            for (ASTNode arg : node.arguments) {
                generateExpression(arg);
            }
            // tell the vm to jump to the function
            instructions.add(new Instruction(Instruction.OpCode.CALL, node.name));
        }
    }

    // leave exactly ONE value on top of the VM stack
    private void generateExpression(ASTNode node) {
        if (node instanceof ASTNode.NumberNode) {
            ASTNode.NumberNode num = (ASTNode.NumberNode) node;
            instructions.add(new Instruction(Instruction.OpCode.PUSH, num.value));
        } else if (node instanceof ASTNode.StringNode) {
            ASTNode.StringNode str = (ASTNode.StringNode) node;
            instructions.add(new Instruction(Instruction.OpCode.PUSH, str.value));
        } else if (node instanceof ASTNode.IdentifierNode) {
            ASTNode.IdentifierNode id = (ASTNode.IdentifierNode) node;
            if (!variables.containsKey(id.name)) {
                variables.put(id.name, nextVarIndex++);
            }
            // load the value from the variable memory slot to the stack
            instructions.add(new Instruction(Instruction.OpCode.LOAD, variables.get(id.name)));
        } else if (node instanceof ASTNode.BinaryOpNode) {
            ASTNode.BinaryOpNode bin = (ASTNode.BinaryOpNode) node;
            // postfix generating the left then right expression then the operator
            generateExpression(bin.left);
            generateExpression(bin.right);

            switch (bin.operator) {
                case "+":
                    instructions.add(new Instruction(Instruction.OpCode.ADD));
                    break;
                case "-":
                    instructions.add(new Instruction(Instruction.OpCode.SUB));
                    break;
                case "*":
                    instructions.add(new Instruction(Instruction.OpCode.MUL));
                    break;
                case "/":
                    instructions.add(new Instruction(Instruction.OpCode.DIV));
                    break;
                case "%":
                    instructions.add(new Instruction(Instruction.OpCode.MOD));
                    break;
                case "==":
                    instructions.add(new Instruction(Instruction.OpCode.EQ));
                    break;
                case "!=":
                    instructions.add(new Instruction(Instruction.OpCode.NEQ));
                    break;
                case "<":
                    instructions.add(new Instruction(Instruction.OpCode.LT));
                    break;
                case ">":
                    instructions.add(new Instruction(Instruction.OpCode.GT));
                    break;
                case "<=":
                    instructions.add(new Instruction(Instruction.OpCode.LTE));
                    break;
                case ">=":
                    instructions.add(new Instruction(Instruction.OpCode.GTE));
                    break;
                case "&&":
                    instructions.add(new Instruction(Instruction.OpCode.AND));
                    break;
                case "||":
                    instructions.add(new Instruction(Instruction.OpCode.OR));
                    break;
            }
        } else if (node instanceof ASTNode.VariableDeclarationNode) {
            generateVariableDeclaration((ASTNode.VariableDeclarationNode) node);
        } else if (node instanceof ASTNode.FunctionCallNode) {
            // FIX: This routes function calls correctly when they are assigned to
            // variables!
            generateFunctionCall((ASTNode.FunctionCallNode) node);
        }
    }

    public List<Instruction> getInstructions() {
        return instructions;
    }
}