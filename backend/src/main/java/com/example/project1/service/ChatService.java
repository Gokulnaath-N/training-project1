package com.example.project1.service;

import com.example.project1.dto.ChatResponse;
import com.example.project1.exception.ApiException;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ArrayNode;
import com.fasterxml.jackson.databind.node.ObjectNode;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;

@Service
public class ChatService {

    private final ObjectMapper objectMapper;
    private final String apiKey;
    private final String model;
    private final HttpClient httpClient;

    private final Map<String, String> knowledgeBase = new LinkedHashMap<>();

    public ChatService(@Value("${gemini.api.key:}") String apiKey,
                       @Value("${gemini.model:gemini-2.0-flash}") String model) {
        this.objectMapper = new ObjectMapper();
        this.apiKey = apiKey;
        this.model = model;
        this.httpClient = HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(15)).build();

        knowledgeBase.put("courses", "Fall 2026 courses: CS301 Data Structures and Algorithms with Dr. Sarah Chen; CS315 Database Systems with Prof. Marcus Lee; MATH240 Discrete Mathematics with Dr. Elena Rossi; ENG220 Technical Writing with Prof. James Wilson.");
        knowledgeBase.put("schedule", "Today's schedule: 8:00 AM Data Structures, Science Hall 204; 10:30 AM Database Systems, Technology 112; 1:00 PM Discrete Mathematics, Math Building 301; 3:30 PM Technical Writing, Arts 205.");
        knowledgeBase.put("assignments", "Binary Search Trees for CS301 is due today at 11:59 PM; SQL Query Optimization for CS315 is due tomorrow; Graph Theory Problems for MATH240 is due December 18; Research Paper Draft for ENG220 is due December 21.");
        knowledgeBase.put("gpa", "Current GPA: 3.72. Credits completed: 86 of 120. Attendance: 94 percent.");
        knowledgeBase.put("registration", "Spring semester registration opens Monday. Meet with an academic advisor and review course prerequisites before registering.");
        knowledgeBase.put("exams", "Final examination details are published in academic announcements. Students should verify rooms and times on the Schedule page.");
        knowledgeBase.put("career", "Career Services offers resume reviews, interview preparation, internships, and career fairs. The Computer Science career fair is scheduled this month.");
    }

    public ChatResponse ask(String message) {
        if (message == null || message.isBlank()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Please enter a message");
        }

        if (apiKey == null || apiKey.isBlank()) {
            return localRagFallback(message);
        }

        try {
            return callGeminiAgent(message);
        } catch (Exception exception) {
            ChatResponse fallback = localRagFallback(message);
            return new ChatResponse(fallback.getAnswer() + " (AI service fallback)", fallback.getSources());
        }
    }

    private ChatResponse callGeminiAgent(String message) throws Exception {
        ObjectNode payload = objectMapper.createObjectNode();

        ObjectNode system = payload.putObject("systemInstruction");
        system.put("role", "system");
        ArrayNode systemParts = system.putArray("parts");
        systemParts.addObject().put("text", "You are Astra, the Nexrole student portal AI agent. Use the available tools for current student information. Never invent grades, courses, deadlines, or schedules. Be concise and helpful. If a tool is not relevant, answer normally.");

        ArrayNode contents = payload.putArray("contents");
        ObjectNode userContent = contents.addObject();
        userContent.put("role", "user");
        ArrayNode userParts = userContent.putArray("parts");
        userParts.addObject().put("text", message);

        payload.set("tools", buildTools());

        List<String> toolSources = new java.util.ArrayList<>();
        for (int turn = 0; turn < 4; turn++) {
            JsonNode response = sendGemini(payload);
            JsonNode parts = response.at("/candidates/0/content/parts");

            if (parts.isArray()) {
                JsonNode functionCall = null;
                String textAnswer = null;

                for (JsonNode part : parts) {
                    if (part.has("functionCall")) {
                        functionCall = part.get("functionCall");
                    }
                    if (part.has("text")) {
                        textAnswer = part.get("text").asText();
                    }
                }

                if (functionCall != null) {
                    String name = functionCall.get("name").asText();
                    JsonNode args = functionCall.has("args") ? functionCall.get("args") : objectMapper.createObjectNode();
                    ToolResult toolResult = executeTool(name, args);
                    toolSources.add(toolResult.source);

                    ObjectNode modelContent = contents.addObject();
                    modelContent.put("role", "model");
                    ArrayNode modelParts = modelContent.putArray("parts");
                    modelParts.add(functionCall.deepCopy().isObject()
                            ? objectMapper.createObjectNode().set("functionCall", functionCall.deepCopy())
                            : objectMapper.createObjectNode());

                    ObjectNode functionContent = contents.addObject();
                    functionContent.put("role", "user");
                    ArrayNode functionParts = functionContent.putArray("parts");
                    ObjectNode functionResponse = functionParts.addObject().putObject("functionResponse");
                    functionResponse.put("name", name);
                    functionResponse.set("response", objectMapper.valueToTree(toolResult.result));
                    continue;
                }

                if (textAnswer != null && !textAnswer.isBlank()) {
                    if (toolSources.isEmpty()) {
                        toolSources.addAll(retrieveSources(message));
                    }
                    return new ChatResponse(textAnswer, toolSources);
                }
            }
            break;
        }

        return localRagFallback(message);
    }

    private JsonNode sendGemini(ObjectNode payload) throws Exception {
        URI uri = URI.create("https://generativelanguage.googleapis.com/v1beta/models/" + model + ":generateContent?key=" + apiKey);
        HttpRequest request = HttpRequest.newBuilder(uri)
                .timeout(Duration.ofSeconds(40))
                .header("Content-Type", "application/json")
                .POST(HttpRequest.BodyPublishers.ofString(objectMapper.writeValueAsString(payload)))
                .build();

        HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());
        if (response.statusCode() < 200 || response.statusCode() >= 300) {
            throw new IllegalStateException("Gemini request failed: " + response.statusCode());
        }
        return objectMapper.readTree(response.body());
    }

    private ArrayNode buildTools() {
        ObjectNode tools = objectMapper.createObjectNode();
        ArrayNode declarations = tools.putArray("functionDeclarations");

        addTool(declarations, "get_courses", "Get the student's current enrolled courses and instructors", null);
        addTool(declarations, "get_schedule", "Get today's class schedule, rooms, and class times", null);
        addTool(declarations, "get_assignments", "Get upcoming assignments and deadlines", null);
        addTool(declarations, "get_academic_summary", "Get GPA, completed credits, and attendance", null);
        addTool(declarations, "get_registration_info", "Get registration and advisor information", null);
        addTool(declarations, "search_portal_knowledge", "Search Nexrole portal knowledge for an answer",
                Map.of("query", Map.of("type", "string", "description", "Search phrase or question")));

        return objectMapper.createArrayNode().add(tools);
    }

    private void addTool(ArrayNode declarations, String name, String description, Map<String, Object> parameters) {
        ObjectNode tool = declarations.addObject();
        tool.put("name", name);
        tool.put("description", description);
        if (parameters != null) {
            ObjectNode schema = tool.putObject("parameters");
            schema.put("type", "object");
            schema.set("properties", objectMapper.valueToTree(parameters));
            schema.set("required", objectMapper.valueToTree(List.of("query")));
        }
    }

    private ToolResult executeTool(String name, JsonNode args) {
        return switch (name) {
            case "get_courses" -> new ToolResult(Map.of("answer", knowledgeBase.get("courses")), "Course Catalog");
            case "get_schedule" -> new ToolResult(Map.of("answer", knowledgeBase.get("schedule")), "Academic Schedule");
            case "get_assignments" -> new ToolResult(Map.of("answer", knowledgeBase.get("assignments")), "Assignment Records");
            case "get_academic_summary" -> new ToolResult(Map.of("answer", knowledgeBase.get("gpa")), "Student Performance");
            case "get_registration_info" -> new ToolResult(Map.of("answer", knowledgeBase.get("registration")), "Registrar Information");
            case "search_portal_knowledge" -> {
                String query = args.has("query") ? args.get("query").asText() : "";
                ChatResponse result = localRagFallback(query);
                yield new ToolResult(Map.of("answer", result.getAnswer(), "sources", result.getSources()), "RAG Knowledge Base");
            }
            default -> new ToolResult(Map.of("answer", "That tool is not available."), "Student Portal");
        };
    }

    private ChatResponse localRagFallback(String message) {
        String query = message.toLowerCase(Locale.ROOT);
        java.util.ArrayList<String> answers = new java.util.ArrayList<>();
        java.util.ArrayList<String> sources = new java.util.ArrayList<>();

        addRagMatch(query, "course|class|professor|instructor", "courses", "Course Catalog", answers, sources);
        addRagMatch(query, "schedule|today|room|time", "schedule", "Academic Schedule", answers, sources);
        addRagMatch(query, "assignment|homework|deadline|due|submit", "assignments", "Assignment Records", answers, sources);
        addRagMatch(query, "gpa|grade|credit|attendance", "gpa", "Student Performance", answers, sources);
        addRagMatch(query, "register|registration|advisor|semester", "registration", "Registrar Information", answers, sources);
        addRagMatch(query, "exam|final|test", "exams", "Examination Notice", answers, sources);
        addRagMatch(query, "career|job|resume|internship|fair", "career", "Career Services", answers, sources);

        if (answers.isEmpty()) {
            answers.add("I can help with courses, today's schedule, assignments, grades and GPA, registration, exams, and student resources.");
            sources.add("Student Portal Guide");
        }
        return new ChatResponse(String.join(" ", answers), sources);
    }

    private void addRagMatch(String query, String pattern, String key, String source,
                             java.util.List<String> answers, java.util.List<String> sources) {
        if (query.matches(".*(" + pattern + ").*")) {
            String answer = knowledgeBase.get(key);
            if (!answers.contains(answer)) {
                answers.add(answer);
                sources.add(source);
            }
        }
    }

    private List<String> retrieveSources(String message) {
        ChatResponse result = localRagFallback(message);
        return result.getSources();
    }

    private record ToolResult(Map<String, Object> result, String source) {}
}
