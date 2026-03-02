package server;

import com.sun.net.httpserver.*;
import lexer.*;
import parser.*;
import code_generation.*;
import vm.*;
import com.google.gson.Gson;

import java.io.*;
import java.net.InetSocketAddress;
import java.nio.charset.StandardCharsets;
import java.util.*;

public class CompilerServer {
    private static final int PORT = 8080;
    private static final Gson gson = new Gson();

    public static void main(String[] args) {
        try {
            start();
        } catch (IOException e) {
            System.err.println("Failed to start server: " + e.getMessage());
        }
    }

    public static void start() throws IOException {
        HttpServer server = HttpServer.create(new InetSocketAddress(PORT), 0);

        // Setup endpoints
        server.createContext("/compile", new CompileHandler());
        server.createContext("/health", (exchange) -> {
            setCorsHeaders(exchange);
            sendResponse(exchange, 200, "{\"status\": \"ready\"}");
        });

        server.setExecutor(null);
        server.start();
        System.out.println("SimpleScript API is live on port " + PORT);
    }

    static class CompileHandler implements HttpHandler {
        @Override
        public void handle(HttpExchange exchange) throws IOException {
            setCorsHeaders(exchange);

            // Handle pre-flight requests from browsers
            if (exchange.getRequestMethod().equalsIgnoreCase("OPTIONS")) {
                exchange.sendResponseHeaders(204, -1);
                return;
            }

            if (!exchange.getRequestMethod().equalsIgnoreCase("POST")) {
                sendResponse(exchange, 405, "{\"error\": \"Only POST allowed\"}");
                return;
            }

            try {
                // Get the code from the request body
                String body = new String(exchange.getRequestBody().readAllBytes(), StandardCharsets.UTF_8);
                Map<String, String> data = gson.fromJson(body, Map.class);
                String sourceCode = data.get("code");

                if (sourceCode == null || sourceCode.isEmpty()) {
                    sendResponse(exchange, 400, "{\"error\": \"No code provided\"}");
                    return;
                }

                // Run the compiler pipeline
                Map<String, Object> result = processCompilation(sourceCode);
                sendResponse(exchange, 200, gson.toJson(result));

            } catch (Exception e) {
                sendResponse(exchange, 500, "{\"success\": false, \"error\": \"" + e.getMessage() + "\"}");
            }
        }

        private Map<String, Object> processCompilation(String code) {
            Map<String, Object> response = new HashMap<>();
            try {
                // Lexer
                Lexer lexer = new Lexer(code);
                List<Token> tokens = lexer.tokenize();

                // Convert tokens to JSON
                List<Map<String, Object>> tokenList = new ArrayList<>();
                for (Token t : tokens) {
                    Map<String, Object> tokenData = new HashMap<>();
                    tokenData.put("type", t.getTokenType().toString());
                    tokenData.put("value", t.getValue());
                    tokenData.put("line", t.getLine());
                    tokenData.put("column", t.getColumn());
                    tokenList.add(tokenData);
                }

                // Parser
                Parser parser = new Parser(tokens);
                ASTNode.ProgramNode ast = parser.parse();

                // Generator
                BytecodeGenerator gen = new BytecodeGenerator();
                List<Instruction> bytecode = gen.generate(ast);

                // Convert bytecode to strings
                List<String> bytecodeStr = new ArrayList<>();
                for (Instruction inst : bytecode) {
                    bytecodeStr.add(inst.toString());
                }

                // VM Execution
                VirtualMachine vm = new VirtualMachine(bytecode);
                List<String> output = vm.execute();

                // Return ALL phases
                response.put("success", true);
                response.put("tokens", tokenList);
                response.put("ast", ast.toJSON());
                response.put("bytecode", bytecodeStr);
                response.put("output", output);

            } catch (Exception e) {
                response.put("success", false);
                response.put("error", e.getMessage());
            }
            return response;
        }
    }

    private static void setCorsHeaders(HttpExchange exchange) {
        exchange.getResponseHeaders().add("Access-Control-Allow-Origin", "*");
        exchange.getResponseHeaders().add("Access-Control-Allow-Methods", "POST, GET, OPTIONS");
        exchange.getResponseHeaders().add("Access-Control-Allow-Headers", "Content-Type");
    }

    private static void sendResponse(HttpExchange exchange, int code, String resp) throws IOException {
        exchange.getResponseHeaders().set("Content-Type", "application/json");
        byte[] bytes = resp.getBytes(StandardCharsets.UTF_8);
        exchange.sendResponseHeaders(code, bytes.length);
        try (OutputStream os = exchange.getResponseBody()) {
            os.write(bytes);
        }
    }
}