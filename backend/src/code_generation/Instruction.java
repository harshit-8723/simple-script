package code_generation;

// this class defines the opcodes and the instruction structure for bytecode generaton
public class Instruction {

    // byte code that will be understood by the VM
    public enum OpCode {
        PUSH, POP, STORE, LOAD, ADD, SUB, MUL, DIV, MOD, EQ, NEQ, LT, GT, LTE, GTE, AND, OR, NOT,
        JMP, JIF, CALL, RET, PRINT, INPUT, HALT
    }
    
    private OpCode opcode;
    private Object operand; // represents the data like PUSH 10
    
    public Instruction(OpCode opcode) {
        this.opcode = opcode;
        this.operand = null;
    }
    
    public Instruction(OpCode opcode, Object operand) {
        this.opcode = opcode;
        this.operand = operand;
    }
    
    public OpCode getOpcode() {
        return opcode;
    }
    
    public Object getOperand() {
        return operand;
    }
    
    @Override
    public String toString() {
        return operand != null ? opcode + " " + operand : opcode.toString();
    }
}