// this is a parser code 
// where this is implemented using Recursive Descent Parser.

package parser;

import lexer.*;
import java.util.*;

public class Parser {
    // tokens are the full list of tokens and position represent which token we are
    // currently at
    // to get the current value of the token at that positon i have used
    // currentToken.
    private List<Token> tokens;
    private int position;
    private Token currentToken;

    public Parser(List<Token> tokens) {
        this.tokens = tokens;
        this.position = 0;
        this.currentToken = tokens.get(0);
    }

    // moves the poninter forward by one token
    private void advance() {
        position++;
        if (position < tokens.size()) {
            currentToken = tokens.get(position);
        }
    }

    // peek lets us look ahead in future token without moving the current pointer
    // this is the way to distinguish between the expresion x+5 and assignment x =
    // 10
    private Token peek(int distance) {
        int target = position + distance;
        if (target >= tokens.size())
            return tokens.get(tokens.size() - 1);
        return tokens.get(target);
    }

    // it check the current token is what it should be like suppose if there is
    // semicolon mistake
    // it will throw the error Expected semicolon here and tell you what is missing
    // from there
    private void expect(TokenType type) {
        if (currentToken.getTokenType() != type) {
            throw new RuntimeException("Expected " + type + " but got " + currentToken.getTokenType() +
                    " at line " + currentToken.getLine() + ", column " + currentToken.getColumn());
        }
        advance();
    }

    // it will keep asking for the statments until we reach EOF and then wrap every
    // thing into the ProgramNode that was created back in AST that represent the
    // entire code file
    public ASTNode.ProgramNode parse() {
        List<ASTNode> statements = new ArrayList<>();

        while (currentToken.getTokenType() != TokenType.EOF) {
            statements.add(parseStatement());
        }

        return new ASTNode.ProgramNode(statements);
    }

    // this will handle the updating of a existing variable
    // we reuse the variable deceleration node because the bytecode for storing a value is the
    // same whether it is the first time or an update
    private ASTNode parseAssignment() {
        String name = currentToken.getValue();
        expect(TokenType.IDENTIFIER);
        expect(TokenType.ASSIGN);
        ASTNode value = parseExpression();
        // Reuse VariableDeclarationNode for assignment
        return new ASTNode.VariableDeclarationNode(name, value);
    }

    // it will checks the currentToken and the accordingly will decide which rule to
    // follow
    private ASTNode parseStatement() {
        switch (currentToken.getTokenType()) {
            case MAKE:
                return parseVariableDeclaration();
            case DEFINE:
                return parseFunctionDefinition();
            case MAIN:
                return parseMainFunction();
            case CHECK:
                return parseIfStatement();
            case REPEAT:
                return parseLoop();
            case RETURN:
                return parseReturn();
            case WRITE:
                return parseWrite();
            case READ:
                return parseRead();
            default:
                // check if it is an assignment
                if (currentToken.getTokenType() == TokenType.IDENTIFIER &&
                        peek(1).getTokenType() == TokenType.ASSIGN) {
                    return parseAssignment();
                }
                
                ASTNode expr = parseExpression();
                if (!(expr instanceof ASTNode.FunctionCallNode)) {
                    throw new RuntimeException("Not a valid statement at line " + currentToken.getLine() + ", column " + currentToken.getColumn());
                }
                return expr;
        }
    }

    // handles the MAKE keyword , it expects the keyword then a name, then an equal
    // sign, and finally a some value assigned to it
    private ASTNode parseVariableDeclaration() {
        expect(TokenType.MAKE);
        String name = currentToken.getValue();
        expect(TokenType.IDENTIFIER);
        expect(TokenType.ASSIGN);
        ASTNode value = parseExpression();
        return new ASTNode.VariableDeclarationNode(name, value);
    }

    // it will capture the function name , parameters and the body of the function.
    private ASTNode parseFunctionDefinition() {
        expect(TokenType.DEFINE);
        String name = currentToken.getValue();
        expect(TokenType.IDENTIFIER);
        expect(TokenType.LPAREN);

        List<String> parameters = new ArrayList<>();
        if (currentToken.getTokenType() != TokenType.RPAREN) {
            if (currentToken.getTokenType() == TokenType.MAKE) {
                advance();
            }
            parameters.add(currentToken.getValue());
            expect(TokenType.IDENTIFIER);

            while (currentToken.getTokenType() == TokenType.COMMA) {
                advance();
                if (currentToken.getTokenType() == TokenType.MAKE) {
                    advance();
                }
                parameters.add(currentToken.getValue());
                expect(TokenType.IDENTIFIER);
            }
        }
        expect(TokenType.RPAREN);
        expect(TokenType.LBRACE);

        List<ASTNode> body = new ArrayList<>();
        while (currentToken.getTokenType() != TokenType.RBRACE) {
            body.add(parseStatement());
        }
        expect(TokenType.RBRACE);

        return new ASTNode.FunctionNode(name, parameters, body);
    }

    // this will handles the main block of our programming language
    private ASTNode parseMainFunction() {
        expect(TokenType.MAIN);
        expect(TokenType.LPAREN);
        expect(TokenType.RPAREN);
        expect(TokenType.LBRACE);

        List<ASTNode> body = new ArrayList<>();
        while (currentToken.getTokenType() != TokenType.RBRACE) {
            body.add(parseStatement());
        }
        expect(TokenType.RBRACE);

        return new ASTNode.FunctionNode("main", new ArrayList<>(), body);
    }

    // check and otherwise keywords captures their block of code withing them
    // the true block and for the false block
    private ASTNode parseIfStatement() {
        expect(TokenType.CHECK);
        expect(TokenType.LPAREN);
        ASTNode condition = parseExpression();
        expect(TokenType.RPAREN);
        expect(TokenType.LBRACE);

        List<ASTNode> thenBranch = new ArrayList<>();
        while (currentToken.getTokenType() != TokenType.RBRACE) {
            thenBranch.add(parseStatement());
        }
        expect(TokenType.RBRACE);

        List<ASTNode> elseBranch = null;
        if (currentToken.getTokenType() == TokenType.OTHERWISE) {
            expect(TokenType.OTHERWISE);
            expect(TokenType.LBRACE);
            elseBranch = new ArrayList<>();
            while (currentToken.getTokenType() != TokenType.RBRACE) {
                elseBranch.add(parseStatement());
            }
            expect(TokenType.RBRACE);
        }

        return new ASTNode.IfNode(condition, thenBranch, elseBranch);
    }

    // it will look for three conditions inside the repeat logic this repeat is same
    // as for loop
    // in other programming language
    private ASTNode parseLoop() {
        expect(TokenType.REPEAT);
        expect(TokenType.LPAREN);

        if (currentToken.getTokenType() == TokenType.MAKE) {
            advance();
        }

        String varName = currentToken.getValue();
        expect(TokenType.IDENTIFIER);
        expect(TokenType.ASSIGN);
        ASTNode initValue = parseExpression();
        ASTNode init = new ASTNode.VariableDeclarationNode(varName, initValue);

        expect(TokenType.COMMA);

        ASTNode condition = parseExpression();

        expect(TokenType.COMMA);

        if (currentToken.getTokenType() == TokenType.MAKE) {
            advance();
        }

        String incVar = currentToken.getValue();
        expect(TokenType.IDENTIFIER);
        expect(TokenType.ASSIGN);
        ASTNode incValue = parseExpression();
        ASTNode increment = new ASTNode.VariableDeclarationNode(incVar, incValue);

        expect(TokenType.RPAREN);
        expect(TokenType.LBRACE);

        List<ASTNode> body = new ArrayList<>();
        while (currentToken.getTokenType() != TokenType.RBRACE) {
            body.add(parseStatement());
        }
        expect(TokenType.RBRACE);

        return new ASTNode.LoopNode(init, condition, increment, body);
    }

    private ASTNode parseReturn() {
        expect(TokenType.RETURN);
        ASTNode value = null;
        if (currentToken.getTokenType() != TokenType.RBRACE && currentToken.getTokenType() != TokenType.EOF) {
            value = parseExpression();
        }
        return new ASTNode.ReturnNode(value);
    }

    // write and read functions collect arguments to interact with the console and
    // then
    // they look for a left parenthesis collect a list of expression separated by
    // commas
    // and then expect a closing paranthesis
    private ASTNode parseWrite() {
        expect(TokenType.WRITE);
        expect(TokenType.LPAREN);

        List<ASTNode> arguments = new ArrayList<>();
        arguments.add(parseExpression());

        // collect argument till the time we see comma operator
        while (currentToken.getTokenType() == TokenType.COMMA) {
            advance();
            arguments.add(parseExpression());
        }

        expect(TokenType.RPAREN);
        // write is a standard function call in the tree as well
        return new ASTNode.FunctionCallNode("write", arguments);
    }

    private ASTNode parseRead() {
        expect(TokenType.READ);
        expect(TokenType.LPAREN);

        List<ASTNode> arguments = new ArrayList<>();
        arguments.add(parseExpression());

        while (currentToken.getTokenType() == TokenType.COMMA) {
            advance();
            arguments.add(parseExpression());
        }

        expect(TokenType.RPAREN);
        return new ASTNode.FunctionCallNode("read", arguments);
    }

    // the logic for maths
    // starts with the lowest precedence (OR) and then go to the other operator
    private ASTNode parseExpression() {
        return parseLogicalOr();
    }

    // logical OR have the lowest priority.
    private ASTNode parseLogicalOr() {
        ASTNode left = parseLogicalAnd();

        while (currentToken.getTokenType() == TokenType.OR) {
            String op = currentToken.getValue();
            advance();
            // now we move to the next precedence that is the Logical And
            ASTNode right = parseLogicalAnd();
            left = new ASTNode.BinaryOpNode(left, op, right);
        }

        return left;
    }

    // this is for logical AND and same goes ahead this also then moves to the next
    // precedence
    private ASTNode parseLogicalAnd() {
        ASTNode left = parseEquality();

        while (currentToken.getTokenType() == TokenType.AND) {
            String op = currentToken.getValue();
            advance();
            ASTNode right = parseEquality();
            left = new ASTNode.BinaryOpNode(left, op, right);
        }

        return left;
    }

    // checks for == or !=
    private ASTNode parseEquality() {
        ASTNode left = parseComparison();

        while (currentToken.getTokenType() == TokenType.EQUAL || currentToken.getTokenType() == TokenType.NOT_EQUAL) {
            String op = currentToken.getValue();
            advance();
            ASTNode right = parseComparison();
            left = new ASTNode.BinaryOpNode(left, op, right);
        }

        return left;
    }

    // handels the comparison operator greater than, less than etc
    private ASTNode parseComparison() {
        ASTNode left = parseTerm();

        while (currentToken.getTokenType() == TokenType.LESS || currentToken.getTokenType() == TokenType.GREATER ||
                currentToken.getTokenType() == TokenType.LESS_EQUAL
                || currentToken.getTokenType() == TokenType.GREATER_EQUAL) {
            String op = currentToken.getValue();
            advance();
            ASTNode right = parseTerm();
            left = new ASTNode.BinaryOpNode(left, op, right);
        }

        return left;
    }

    // this will handle addition and subtractions
    // it will call parseFactor first so that multiplication is done before addition
    private ASTNode parseTerm() {
        // calling the parseFactor that handles the multiplication and divison
        ASTNode left = parseFactor();

        while (currentToken.getTokenType() == TokenType.PLUS || currentToken.getTokenType() == TokenType.MINUS) {
            String op = currentToken.getValue();
            advance();
            ASTNode right = parseFactor();
            left = new ASTNode.BinaryOpNode(left, op, right);
        }

        return left;
    }

    // parseFactor handles high priority operator like : mul, div, modulo
    private ASTNode parseFactor() {
        ASTNode left = parsePrimary();

        while (currentToken.getTokenType() == TokenType.MULTIPLY || currentToken.getTokenType() == TokenType.DIVIDE ||
                currentToken.getTokenType() == TokenType.MODULO) {
            String op = currentToken.getValue();
            advance();
            ASTNode right = parsePrimary();
            left = new ASTNode.BinaryOpNode(left, op, right);
        }

        return left;
    }

    // important level to handles basic values number and strings
    // and complex things like function calls or nested parentheses
    private ASTNode parsePrimary() {
        // If we see a number, turn it into a NumberNode
        if (currentToken.getTokenType() == TokenType.NUMBER) {
            double value = Double.parseDouble(currentToken.getValue());
            advance();
            return new ASTNode.NumberNode(value);
        }

        // text strings
        if (currentToken.getTokenType() == TokenType.STRING) {
            String value = currentToken.getValue();
            advance();
            return new ASTNode.StringNode(value);
        }

        // convert true/false to 1/0
        if (currentToken.getTokenType() == TokenType.TRUE) {
            advance();
            return new ASTNode.NumberNode(1);
        }

        if (currentToken.getTokenType() == TokenType.FALSE) {
            advance();
            return new ASTNode.NumberNode(0);
        }

        // variable names OR function calls
        if (currentToken.getTokenType() == TokenType.IDENTIFIER) {
            String name = currentToken.getValue();
            advance();

            // to know that a function call is there we see that if a identifer is followe
            // by opening paranthesis "(" the it is a function call that is written in the
            // source code.
            if (currentToken.getTokenType() == TokenType.LPAREN) {
                advance();
                List<ASTNode> arguments = new ArrayList<>();

                if (currentToken.getTokenType() != TokenType.RPAREN) {
                    arguments.add(parseExpression());
                    while (currentToken.getTokenType() == TokenType.COMMA) {
                        advance();
                        arguments.add(parseExpression());
                    }
                }

                expect(TokenType.RPAREN);
                return new ASTNode.FunctionCallNode(name, arguments);
            }

            // other wise its just a variable if its not a function call
            return new ASTNode.IdentifierNode(name);
        }

        // array creation [1, 2, 3]
        if (currentToken.getTokenType() == TokenType.LBRACKET) {
            advance();
            List<ASTNode> elements = new ArrayList<>();

            if (currentToken.getTokenType() != TokenType.RBRACKET) {
                elements.add(parseExpression());
                while (currentToken.getTokenType() == TokenType.COMMA) {
                    advance();
                    elements.add(parseExpression());
                }
            }

            expect(TokenType.RBRACKET);
            return new ASTNode.ArrayNode(elements);
        }

        // '(' also means we have a nested expression that is there in the source code
        // we can resolve this expression by parseExpression so we will go back to the
        // parseExpression
        if (currentToken.getTokenType() == TokenType.LPAREN) {
            advance();
            ASTNode expr = parseExpression();
            expect(TokenType.RPAREN);
            return expr;
        }

        // if nothing matched means the user have written some thing wrong in the source
        // code
        // that is not the syntax or our programming language so the compiler does not
        // understand it and we need to return an error.
        throw new RuntimeException("Unexpected token: " + currentToken.getTokenType() + " ('" + currentToken.getValue() + "') at line " + currentToken.getLine() + ", column " + currentToken.getColumn());
    }
}