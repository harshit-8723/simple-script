package server;

public class RunServer {
    public static void main(String[] args) {
        System.out.println("Starting Compiler Server...\n");
        try {
            CompilerServer.start();
        } catch (Exception e) {
            System.err.println("Server error: " + e.getMessage());
        }
    }
}