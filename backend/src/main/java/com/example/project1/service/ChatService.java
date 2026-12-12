package com.example.project1.service;

import com.example.project1.dto.ChatResponse;
import com.example.project1.exception.ApiException;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;

@Service
public class ChatService {

    private final Map<String, String> knowledgeBase = new LinkedHashMap<>();

    public ChatService() {
        knowledgeBase.put("courses", "Your Fall 2026 courses are CS301 Data Structures and Algorithms with Dr. Sarah Chen, CS315 Database Systems with Prof. Marcus Lee, MATH240 Discrete Mathematics with Dr. Elena Rossi, and ENG220 Technical Writing with Prof. James Wilson.");
        knowledgeBase.put("schedule", "Today's schedule: 8:00 AM Data Structures in Science Hall 204, 10:30 AM Database Systems in Technology 112, 1:00 PM Discrete Mathematics in Math Building 301, and 3:30 PM Technical Writing in Arts 205.");
        knowledgeBase.put("assignments", "Upcoming work: Binary Search Trees for CS301 is due today at 11:59 PM, SQL Query Optimization for CS315 is due tomorrow, Graph Theory Problems for MATH240 is due December 18, and the Research Paper Draft for ENG220 is due December 21.");
        knowledgeBase.put("gpa", "Your current GPA is 3.72. Your cumulative credits completed are 86 of 120, and your attendance is 94 percent.");
        knowledgeBase.put("registration", "Spring semester registration opens Monday. Meet with your academic advisor before registering and review prerequisite requirements for each course.");
        knowledgeBase.put("exam", "Final examination details are published in the academic announcements. Use the Schedule page to review room and time information.");
        knowledgeBase.put("career", "Career Services offers resume reviews, interview preparation, internship resources, and a career fair. The Computer Science career fair is scheduled this month.");
        knowledgeBase.put("help", "I can help with courses, today's schedule, assignments, grades and GPA, registration, exams, and student resources.");
    }

    public ChatResponse ask(String message) {
        if (message == null || message.trim().isEmpty()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Please enter a message");
        }

        String query = message.toLowerCase(Locale.ROOT);
        List<String> matches = new ArrayList<>();

        if (query.matches(".*(course|class|classes|subject|professor|instructor).*")) matches.add("courses");
        if (query.matches(".*(schedule|today|time|room|location|class).*")) matches.add("schedule");
        if (query.matches(".*(assignment|homework|deadline|due|submit|project).*")) matches.add("assignments");
        if (query.matches(".*(gpa|grade|credit|attendance|score|performance).*")) matches.add("gpa");
        if (query.matches(".*(register|registration|semester|advisor|prerequisite).*")) matches.add("registration");
        if (query.matches(".*(exam|final|test|examination).*")) matches.add("exam");
        if (query.matches(".*(career|job|resume|interview|internship|fair).*")) matches.add("career");

        if (matches.isEmpty()) matches.add("help");

        List<String> sources = new ArrayList<>();
        List<String> answers = new ArrayList<>();
        for (String key : matches) {
            if (!answers.contains(knowledgeBase.get(key))) {
                answers.add(knowledgeBase.get(key));
                sources.add(switch (key) {
                    case "courses" -> "Course Catalog";
                    case "schedule" -> "Academic Schedule";
                    case "assignments" -> "Assignment Records";
                    case "gpa" -> "Student Performance";
                    case "registration" -> "Registrar Announcement";
                    case "exam" -> "Examination Notice";
                    case "career" -> "Career Services";
                    default -> "Student Portal Guide";
                });
            }
        }

        String answer = String.join(" ", answers);
        return new ChatResponse(answer, sources);
    }
}
