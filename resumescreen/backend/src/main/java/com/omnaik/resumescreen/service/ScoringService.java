package com.omnaik.resumescreen.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.omnaik.resumescreen.dto.Dto.ScoreResult;
import okhttp3.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.concurrent.TimeUnit;
import java.util.regex.*;

/**
 * AI Scoring Service
 * Dual pipeline: OpenAI GPT-3.5 + keyword-based fallback
 * Author: Om Naik <omnaik6969@gmail.com>
 */
@Service
public class ScoringService {

    @Value("${openai.api.key}")
    private String openAiKey;

    @Value("${openai.model:gpt-3.5-turbo}")
    private String model;

    @Value("${openai.max-tokens:500}")
    private int maxTokens;

    private static final String OPENAI_URL = "https://api.openai.com/v1/chat/completions";
    private static final MediaType JSON_MEDIA = MediaType.get("application/json; charset=utf-8");

    private final OkHttpClient httpClient = new OkHttpClient.Builder()
            .connectTimeout(30, TimeUnit.SECONDS)
            .readTimeout(60, TimeUnit.SECONDS)
            .build();

    private final ObjectMapper objectMapper = new ObjectMapper();

    // ── Main Entry: AI first, fallback on failure ──────────────────────────────
    public ScoreResult scoreResume(String resumeText, String jobDescription, String requiredSkills) {
        // Try AI scoring first
        if (openAiKey != null && !openAiKey.isBlank() && !openAiKey.equals("your_openai_api_key_here")) {
            try {
                return scoreWithAI(resumeText, jobDescription, requiredSkills);
            } catch (Exception e) {
                System.err.println("[ScoringService] AI scoring failed, falling back to keyword: " + e.getMessage());
            }
        }
        // Fallback: keyword-based
        return scoreWithKeywords(resumeText, jobDescription, requiredSkills);
    }

    // ── GPT-3.5 Semantic Scoring ───────────────────────────────────────────────
    private ScoreResult scoreWithAI(String resumeText, String jobDescription, String requiredSkills)
            throws Exception {

        String systemPrompt = """
            You are an expert technical recruiter and resume evaluator.
            You will be given a job description, required skills, and a candidate's resume.
            
            Score the candidate's fit from 0 to 100 where:
            - 90-100: Exceptional match, must interview
            - 75-89:  Strong match, highly recommend
            - 60-74:  Good match, worth considering
            - 40-59:  Partial match, missing key skills
            - 20-39:  Weak match, significant gaps
            - 0-19:   Poor match, does not qualify
            
            Respond ONLY with valid JSON in this exact format (no markdown, no extra text):
            {
              "score": <integer 0-100>,
              "feedback": "<2-3 concise sentences with specific strengths, gaps, and hiring recommendation>"
            }
            """;

        String userMessage = String.format("""
            JOB TITLE & DESCRIPTION:
            %s
            
            REQUIRED SKILLS:
            %s
            
            CANDIDATE RESUME:
            %s
            """, jobDescription, requiredSkills != null ? requiredSkills : "Not specified", resumeText);

        // Build OpenAI request body
        String requestBody = objectMapper.writeValueAsString(Map.of(
                "model", model,
                "max_tokens", maxTokens,
                "temperature", 0.3,
                "messages", List.of(
                        Map.of("role", "system", "content", systemPrompt),
                        Map.of("role", "user", "content", userMessage)
                )
        ));

        Request request = new Request.Builder()
                .url(OPENAI_URL)
                .post(RequestBody.create(requestBody, JSON_MEDIA))
                .header("Authorization", "Bearer " + openAiKey)
                .header("Content-Type", "application/json")
                .build();

        try (Response response = httpClient.newCall(request).execute()) {
            if (!response.isSuccessful()) {
                throw new RuntimeException("OpenAI API error: " + response.code());
            }
            String responseBody = response.body().string();
            JsonNode root = objectMapper.readTree(responseBody);
            String content = root.path("choices").get(0).path("message").path("content").asText();

            // Strip markdown fences if present
            content = content.replaceAll("```json", "").replaceAll("```", "").trim();

            JsonNode parsed = objectMapper.readTree(content);
            int score = Math.min(100, Math.max(0, parsed.path("score").asInt(50)));
            String feedback = parsed.path("feedback").asText("Good candidate profile.");

            return new ScoreResult(score, feedback, "AI");
        }
    }

    // ── Keyword-Based Fallback Scorer ──────────────────────────────────────────
    ScoreResult scoreWithKeywords(String resumeText, String jobDescription, String requiredSkills) {
        String resumeLower = resumeText.toLowerCase();
        String jobLower = jobDescription.toLowerCase();

        // Extract keywords from job description + required skills
        Set<String> keywords = extractKeywords(jobLower);
        if (requiredSkills != null && !requiredSkills.isBlank()) {
            keywords.addAll(extractKeywords(requiredSkills.toLowerCase()));
        }

        if (keywords.isEmpty()) {
            return new ScoreResult(50, "Unable to extract keywords from job description. Manual review recommended.", "KEYWORD_FALLBACK");
        }

        // Count matches
        long matches = keywords.stream().filter(resumeLower::contains).count();
        double ratio = (double) matches / keywords.size();

        // Weighted score: keyword ratio + experience bonus
        int baseScore = (int) (ratio * 70); // Max 70 from keyword match
        int expBonus = calculateExperienceBonus(resumeLower);
        int educationBonus = calculateEducationBonus(resumeLower);
        int score = Math.min(100, baseScore + expBonus + educationBonus);

        // Build feedback
        List<String> matched = keywords.stream().filter(resumeLower::contains).limit(5).toList();
        List<String> missing = keywords.stream().filter(k -> !resumeLower.contains(k)).limit(5).toList();

        String feedback = buildKeywordFeedback(score, matched, missing);
        return new ScoreResult(score, feedback, "KEYWORD_FALLBACK");
    }

    private Set<String> extractKeywords(String text) {
        Set<String> keywords = new LinkedHashSet<>();
        // Tech skills pattern
        String[] techKeywords = {
            "java", "python", "javascript", "typescript", "react", "angular", "vue",
            "node", "spring", "django", "flask", "express", "fastapi",
            "sql", "mysql", "postgresql", "mongodb", "redis", "elasticsearch",
            "docker", "kubernetes", "aws", "azure", "gcp", "ci/cd", "git",
            "rest", "api", "microservices", "agile", "scrum",
            "machine learning", "deep learning", "tensorflow", "pytorch",
            "html", "css", "sass", "graphql", "kafka", "rabbitmq",
            "linux", "bash", "terraform", "ansible"
        };
        for (String kw : techKeywords) {
            if (text.contains(kw)) keywords.add(kw);
        }
        // Also tokenize raw words from description (3+ chars)
        Pattern wordPattern = Pattern.compile("\\b[a-z]{3,}\\b");
        Matcher m = wordPattern.matcher(text);
        Set<String> stopWords = Set.of("the", "and", "for", "with", "will", "have", "must",
                "should", "this", "that", "are", "our", "you", "your", "able", "work",
                "team", "good", "strong", "role", "need", "skills", "experience");
        while (m.find()) {
            String w = m.group();
            if (!stopWords.contains(w) && w.length() >= 4) keywords.add(w);
        }
        return keywords;
    }

    private int calculateExperienceBonus(String resume) {
        Pattern yearsPattern = Pattern.compile("(\\d+)\\+?\\s*years?");
        Matcher m = yearsPattern.matcher(resume);
        int maxYears = 0;
        while (m.find()) {
            try { maxYears = Math.max(maxYears, Integer.parseInt(m.group(1))); } catch (NumberFormatException ignored) {}
        }
        if (maxYears >= 10) return 15;
        if (maxYears >= 5) return 10;
        if (maxYears >= 2) return 6;
        if (maxYears >= 1) return 3;
        return 0;
    }

    private int calculateEducationBonus(String resume) {
        if (resume.contains("phd") || resume.contains("doctorate")) return 10;
        if (resume.contains("master") || resume.contains("m.s") || resume.contains("m.tech")) return 7;
        if (resume.contains("bachelor") || resume.contains("b.s") || resume.contains("b.tech") || resume.contains("b.e")) return 5;
        return 0;
    }

    private String buildKeywordFeedback(int score, List<String> matched, List<String> missing) {
        StringBuilder sb = new StringBuilder();
        if (!matched.isEmpty()) {
            sb.append("Matched skills: ").append(String.join(", ", matched)).append(". ");
        }
        if (!missing.isEmpty()) {
            sb.append("Missing: ").append(String.join(", ", missing)).append(". ");
        }
        if (score >= 75) sb.append("Strong candidate — recommend for interview.");
        else if (score >= 55) sb.append("Moderate fit — consider for screening call.");
        else if (score >= 35) sb.append("Partial match — significant skill gaps present.");
        else sb.append("Weak match — does not meet minimum requirements.");
        sb.append(" (Scored via keyword analysis — AI scoring unavailable)");
        return sb.toString();
    }
}
