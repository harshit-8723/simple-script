package vm;

import code_generation.Instruction;
import java.util.*;

// vm acts as a mini cpu it uses a stack to perform math 
public class VirtualMachine {
    private Stack<Object> stack;
    private Stack<Integer> callStack; // keeps track of where to return after a function finishes
    private Map<String, Integer> functionAddresses; // knows which line number each function starts at
    private Map<Integer, Object> memory;
    private List<Instruction> instructions;
    private int pc; // program counter will tell the next instruction
    private List<String> output;
    private Scanner scanner;

    public VirtualMachine(List<Instruction> instructions) {
        this.instructions = instructions;
        this.stack = new Stack<>();
        this.callStack = new Stack<>();
        this.functionAddresses = new HashMap<>();
        this.memory = new HashMap<>();
        this.pc = 0;
        this.output = new ArrayList<>();
        this.scanner = new Scanner(System.in);

        // scan the bytecode before running to find where all the functions are located
        for (int i = 0; i < instructions.size(); i++) {
            if (instructions.get(i).getOpcode() == Instruction.OpCode.FUNC_START) {
                functionAddresses.put((String) instructions.get(i).getOperand(), i);
            }
        }
    }

    public List<String> execute() {
        // this will do the fetch decode and execute cycle until we have reached halt
        while (pc < instructions.size()) {
            Instruction inst = instructions.get(pc);
            executeInstruction(inst);
            pc++; // Move to the next line of bytecode
        }
        return output;
    }

    private void executeInstruction(Instruction inst) {
        switch (inst.getOpcode()) {

            case FUNC_START:
                // does nothing during execution, it is just a marker for the VM
                break;

            case PUSH:
                stack.push(inst.getOperand());
                break;

            case POP:
                stack.pop();
                break;

            case STORE:
                // take out the value from the stack and save that value to the memeory slot
                int storeAddr = (Integer) inst.getOperand();
                memory.put(storeAddr, stack.pop());
                break;

            case LOAD:
                // put the value from memory to the stack
                int loadAddr = (Integer) inst.getOperand();
                Object value = memory.getOrDefault(loadAddr, 0.0);
                stack.push(value);
                break;

            case ADD:
                Object b = stack.pop();
                Object a = stack.pop();
                // if we are doing addition or we are concatening the strings together
                if (a instanceof String || b instanceof String) {
                    stack.push(a.toString() + b.toString());
                } else {
                    stack.push(toDouble(a) + toDouble(b));
                }
                break;

            case SUB:
                double subB = toDouble(stack.pop());
                double subA = toDouble(stack.pop());
                stack.push(subA - subB);
                break;

            case MUL:
                stack.push(toDouble(stack.pop()) * toDouble(stack.pop()));
                break;

            case DIV:
                double divisor = toDouble(stack.pop());
                double dividend = toDouble(stack.pop());
                stack.push(dividend / divisor);
                break;

            case MOD:
                double mB = toDouble(stack.pop());
                double mA = toDouble(stack.pop());
                stack.push(mA % mB);
                break;

            // the comparison will return 1.0 for true and 0.0 for false
            // double value is used to prevent teh mis match in type
            // because we have already used the double for the arithmetic operation
            // to make it consistent across our vm we have used the decimal values
            case EQ:
                stack.push(Objects.equals(stack.pop(), stack.pop()) ? 1.0 : 0.0);
                break;

            case NEQ:
                stack.push(!Objects.equals(stack.pop(), stack.pop()) ? 1.0 : 0.0);
                break;

            case LT:
                double ltRight = toDouble(stack.pop());
                double ltLeft = toDouble(stack.pop());
                stack.push(ltLeft < ltRight ? 1.0 : 0.0);
                break;

            case GT:
                double gtRight = toDouble(stack.pop());
                double gtLeft = toDouble(stack.pop());
                stack.push(gtLeft > gtRight ? 1.0 : 0.0);
                break;

            case LTE:
                double lteRight = toDouble(stack.pop());
                double lteLeft = toDouble(stack.pop());
                stack.push(lteLeft <= lteRight ? 1.0 : 0.0);
                break;

            case GTE:
                double gteRight = toDouble(stack.pop());
                double gteLeft = toDouble(stack.pop());
                stack.push(gteLeft >= gteRight ? 1.0 : 0.0);
                break;

            // logical operator
            case AND:
                stack.push((toDouble(stack.pop()) != 0 && toDouble(stack.pop()) != 0) ? 1.0 : 0.0);
                break;

            case OR:
                stack.push((toDouble(stack.pop()) != 0 || toDouble(stack.pop()) != 0) ? 1.0 : 0.0);
                break;

            case NOT:
                stack.push(toDouble(stack.pop()) == 0 ? 1.0 : 0.0);
                break;

            // controls flow
            case JMP:
                // we have subtract 1 because the while loop will increment it immediately after
                pc = (Integer) inst.getOperand() - 1;
                break;

            case JIF:
                // jump if false only jump if the top of the stack is 0
                double condition = toDouble(stack.pop());
                if (condition == 0) {
                    pc = (Integer) inst.getOperand() - 1;
                }
                break;

            case CALL:
                // save where we are right now
                callStack.push(pc);
                String funcName = (String) inst.getOperand();
                if (functionAddresses.containsKey(funcName)) {
                    // jump to the function
                    pc = functionAddresses.get(funcName);
                } else {
                    throw new RuntimeException("Error: Function '" + funcName + "' is not defined.");
                }
                break;

            case RET:
                if (!callStack.isEmpty()) {
                    // jump back to the caller
                    pc = callStack.pop();
                } else {
                    pc = instructions.size(); // stop the program if returning from global
                }
                break;

            case PRINT:
                // move the value from stack to the output
                output.add(stack.pop().toString());
                break;

            case INPUT:
                // waiting fro user input from the console
                if (scanner.hasNextLine()) {
                    String inputStr = scanner.nextLine();
                    try {
                        stack.push(Double.parseDouble(inputStr));
                    } catch (NumberFormatException e) {
                        stack.push(inputStr);
                    }
                }
                break;

            case HALT:
                // jumping to the end to stop the loop
                pc = instructions.size();
                break;
        }
    }

    // from this toDouble fn we make sure that we treat all numeric types as dobuble
    // for math
    // operations
    private double toDouble(Object obj) {
        if (obj instanceof Double)
            return (Double) obj;
        if (obj instanceof Integer)
            return ((Integer) obj).doubleValue();
        if (obj instanceof String) {
            try {
                return Double.parseDouble((String) obj);
            } catch (NumberFormatException e) {
                return 0.0;
            }
        }
        return 0.0;
    }

    public List<String> getOutput() {
        return output;
    }
}