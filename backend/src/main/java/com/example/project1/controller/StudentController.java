package com.example.project1.controller;

import com.example.project1.dto.UserResponse;
import com.example.project1.service.AuthService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/student")
@RequiredArgsConstructor
public class StudentController {

    private final AuthService authService;

    @GetMapping("/dashboard")
    public ResponseEntity<Map<String, Object>> dashboard(
            @RequestHeader(value = "Authorization", required = false) String authorization) {
        UserResponse user = authService.getCurrentUser(authorization);

        Map<String, Object> data = Map.of(
                "student", user,
                "stats", Map.of(
                        "currentGpa", 3.72,
                        "creditsCompleted", 86,
                        "coursesInProgress", 5,
                        "attendance", 94),
                "courses", List.of(
                        course("CS301", "Data Structures & Algorithms", "Dr. Sarah Chen", "8:00 AM", 92, "#4f46e5"),
                        course("CS315", "Database Systems", "Prof. Marcus Lee", "10:30 AM", 84, "#0891b2"),
                        course("MATH240", "Discrete Mathematics", "Dr. Elena Rossi", "1:00 PM", 78, "#7c3aed"),
                        course("ENG220", "Technical Writing", "Prof. James Wilson", "3:30 PM", 88, "#ea580c")),
                "assignments", List.of(
                        Map.of("title", "Binary Search Trees", "course", "CS301", "due", "Today, 11:59 PM", "status", "In progress", "accent", "high"),
                        Map.of("title", "SQL Query Optimization", "course", "CS315", "due", "Tomorrow", "status", "Not started", "accent", "medium"),
                        Map.of("title", "Graph Theory Problems", "course", "MATH240", "due", "Dec 18", "status", "Submitted", "accent", "low"),
                        Map.of("title", "Research Paper Draft", "course", "ENG220", "due", "Dec 21", "status", "In progress", "accent", "high")),
                "grades", List.of(
                        Map.of("course", "CS301", "name", "Data Structures", "grade", "A", "score", 94),
                        Map.of("course", "CS315", "name", "Database Systems", "grade", "A-", "score", 91),
                        Map.of("course", "MATH240", "name", "Discrete Mathematics", "grade", "B+", "score", 88),
                        Map.of("course", "ENG220", "name", "Technical Writing", "grade", "A", "score", 93)),
                "schedule", List.of(
                        Map.of("time", "8:00 AM", "title", "Data Structures", "room", "Science Hall 204", "type", "Lecture", "color", "blue"),
                        Map.of("time", "10:30 AM", "title", "Database Systems", "room", "Technology 112", "type", "Lab", "color", "cyan"),
                        Map.of("time", "1:00 PM", "title", "Discrete Mathematics", "room", "Math Building 301", "type", "Tutorial", "color", "purple"),
                        Map.of("time", "3:30 PM", "title", "Technical Writing", "room", "Arts 205", "type", "Workshop", "color", "orange")),
                "announcements", List.of(
                        Map.of("title", "Final examination schedule published", "time", "2 hours ago", "tag", "Academic"),
                        Map.of("title", "Registration for spring semester opens Monday", "time", "Yesterday", "tag", "Registrar"),
                        Map.of("title", "Computer Science career fair", "time", "Dec 10", "tag", "Event"))
        );

        return ResponseEntity.ok(data);
    }

    private Map<String, Object> course(String code, String name, String instructor, String time, int progress, String color) {
        return Map.of("code", code, "name", name, "instructor", instructor, "time", time,
                "progress", progress, "color", color);
    }
}
