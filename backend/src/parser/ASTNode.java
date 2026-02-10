package parser;

import java.util.*;

public abstract class ASTNode {
    public abstract Map<String, Object> toJSON();
    
    // this is the root of the tree and will store or hold every statement of the source code 
    // this represents the entire file that is put as a input 
    public static class ProgramNode extends ASTNode {
        public List<ASTNode> statements;
        
        public ProgramNode(List<ASTNode> statements) {
            this.statements = statements;
        }
        
        @Override
        public Map<String, Object> toJSON() {
            Map<String, Object> json = new HashMap<>();
            json.put("type", "Program");
            List<Map<String, Object>> stmts = new ArrayList<>();
            for (ASTNode stmt : statements) {
                stmts.add(stmt.toJSON());
            }
            json.put("statements", stmts);
            return json;
        }
    }
    
    // this is going to link the variable name like x to its value what is provided to it in the 
    // source code
    public static class VariableDeclarationNode extends ASTNode {
        public String name;
        public ASTNode value;
        
        public VariableDeclarationNode(String name, ASTNode value) {
            this.name = name;
            this.value = value;
        }
        
        @Override
        public Map<String, Object> toJSON() {
            Map<String, Object> json = new HashMap<>();
            json.put("type", "VariableDeclaration");
            json.put("name", name);
            json.put("value", value.toJSON());
            return json;
        }
    }
    
    // function node represent the function defination provided in the source code 
    // we will store the information of the function like its name, parameters and its body 
    public static class FunctionNode extends ASTNode {
        public String name;
        public List<String> parameters;
        public List<ASTNode> body;
        
        public FunctionNode(String name, List<String> parameters, List<ASTNode> body) {
            this.name = name;
            this.parameters = parameters;
            this.body = body;
        }
        
        @Override
        public Map<String, Object> toJSON() {
            Map<String, Object> json = new HashMap<>();
            json.put("type", "Function");
            json.put("name", name);
            json.put("parameters", parameters);
            List<Map<String, Object>> bodyJSON = new ArrayList<>();
            for (ASTNode stmt : body) {
                bodyJSON.add(stmt.toJSON());
            }
            json.put("body", bodyJSON);
            return json;
        }
    }
    

    // ifnode is a check/otherwise block storage that is created in the language 
    // and this will hold the condition to check and thenBranch(this represennd if code is true)
    // and an optional elseBranch (if the code is false)
    public static class IfNode extends ASTNode {
        public ASTNode condition;
        public List<ASTNode> thenBranch;
        public List<ASTNode> elseBranch;
        
        public IfNode(ASTNode condition, List<ASTNode> thenBranch, List<ASTNode> elseBranch) {
            this.condition = condition;
            this.thenBranch = thenBranch;
            this.elseBranch = elseBranch;
        }
        
        @Override
        public Map<String, Object> toJSON() {
            Map<String, Object> json = new HashMap<>();
            json.put("type", "If");
            json.put("condition", condition.toJSON());
            List<Map<String, Object>> thenJSON = new ArrayList<>();
            for (ASTNode stmt : thenBranch) {
                thenJSON.add(stmt.toJSON());
            }
            json.put("then", thenJSON);
            if (elseBranch != null) {
                List<Map<String, Object>> elseJSON = new ArrayList<>();
                for (ASTNode stmt : elseBranch) {
                    elseJSON.add(stmt.toJSON());
                }
                json.put("else", elseJSON);
            }
            return json;
        }
    }
    

    // this is for reapeat block and the container of the loop , tracks the loop start (intitialization)
    // and until where to go till and what will happen at each step like in loop we increment/ decrement etc.
    public static class LoopNode extends ASTNode {
        public ASTNode init;
        public ASTNode condition;
        public ASTNode increment;
        public List<ASTNode> body;
        
        public LoopNode(ASTNode init, ASTNode condition, ASTNode increment, List<ASTNode> body) {
            this.init = init;
            this.condition = condition;
            this.increment = increment;
            this.body = body;
        }
        
        @Override
        public Map<String, Object> toJSON() {
            Map<String, Object> json = new HashMap<>();
            json.put("type", "Loop");
            json.put("init", init != null ? init.toJSON() : null);
            json.put("condition", condition.toJSON());
            json.put("increment", increment != null ? increment.toJSON() : null);
            List<Map<String, Object>> bodyJSON = new ArrayList<>();
            for (ASTNode stmt : body) {
                bodyJSON.add(stmt.toJSON());
            }
            json.put("body", bodyJSON);
            return json;
        }
    }
    

    // this class is going to handle the math or comparison like +,-,*,== etc
    public static class BinaryOpNode extends ASTNode {
        public ASTNode left;
        public String operator;
        public ASTNode right;
        
        public BinaryOpNode(ASTNode left, String operator, ASTNode right) {
            this.left = left;
            this.operator = operator;
            this.right = right;
        }
        
        @Override
        public Map<String, Object> toJSON() {
            Map<String, Object> json = new HashMap<>();
            json.put("type", "BinaryOp");
            json.put("operator", operator);
            json.put("left", left.toJSON());
            json.put("right", right.toJSON());
            return json;
        }
    }
    
    // this stores the decimal or integer value
    public static class NumberNode extends ASTNode {
        public double value;
        
        public NumberNode(double value) {
            this.value = value;
        }
        
        @Override
        public Map<String, Object> toJSON() {
            Map<String, Object> json = new HashMap<>();
            json.put("type", "Number");
            json.put("value", value);
            return json;
        }
    }
    

    // string value is stored in this node
    public static class StringNode extends ASTNode {
        public String value;
        
        public StringNode(String value) {
            this.value = value;
        }
        
        @Override
        public Map<String, Object> toJSON() {
            Map<String, Object> json = new HashMap<>();
            json.put("type", "String");
            json.put("value", value);
            return json;
        }
    }
    
    // this stores the identifier or function name that already exists in the code.
    public static class IdentifierNode extends ASTNode {
        public String name;
        
        public IdentifierNode(String name) {
            this.name = name;
        }
        
        @Override
        public Map<String, Object> toJSON() {
            Map<String, Object> json = new HashMap<>();
            json.put("type", "Identifier");
            json.put("name", name);
            return json;
        }
    }
    
    // the purpose of this node is when when we call or run a function then it keeps track of which
    // function we are calling by its name and what argument are passed to that function before we run
    // that function
    public static class FunctionCallNode extends ASTNode {
        public String name;
        public List<ASTNode> arguments;
        
        public FunctionCallNode(String name, List<ASTNode> arguments) {
            this.name = name;
            this.arguments = arguments;
        }
        
        @Override
        public Map<String, Object> toJSON() {
            Map<String, Object> json = new HashMap<>();
            json.put("type", "FunctionCall");
            json.put("name", name);
            List<Map<String, Object>> argsJSON = new ArrayList<>();
            for (ASTNode arg : arguments) {
                argsJSON.add(arg.toJSON());
            }
            json.put("arguments", argsJSON);
            return json;
        }
    }
    

    // will be used for return keyword it just wraps the value send back from a function.
    public static class ReturnNode extends ASTNode {
        public ASTNode value;
        
        public ReturnNode(ASTNode value) {
            this.value = value;
        }
        
        @Override
        public Map<String, Object> toJSON() {
            Map<String, Object> json = new HashMap<>();
            json.put("type", "Return");
            json.put("value", value != null ? value.toJSON() : null);
            return json;
        }
    }
    
    // stores the list of other nodes inside the brackets like: [1,2,4]
    public static class ArrayNode extends ASTNode {
        public List<ASTNode> elements;
        
        public ArrayNode(List<ASTNode> elements) {
            this.elements = elements;
        }
        
        @Override
        public Map<String, Object> toJSON() {
            Map<String, Object> json = new HashMap<>();
            json.put("type", "Array");
            List<Map<String, Object>> elementsJSON = new ArrayList<>();
            for (ASTNode elem : elements) {
                elementsJSON.add(elem.toJSON());
            }
            json.put("elements", elementsJSON);
            return json;
        }
    }
}