package com.omnaik.resumescreen.dto;

import lombok.*;
import java.time.LocalDateTime;
import java.util.List;

/**
 * Data Transfer Objects
 * Author: Om Naik <omnaik6969@gmail.com>
 */
public class Dto {

    // ── Request DTOs ──────────────────────────────────

    @Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
    public static class CreateJobRequest {
        private String title;
        private String description;
        private String requiredSkills;
    }

    @Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
    public static class SubmitResumeRequest {
        private String candidateName;
        private String candidateEmail;
        private String resumeText;
    }

    // ── Response DTOs ─────────────────────────────────

    @Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
    public static class JobResponse {
        private Long id;
        private String title;
        private String description;
        private String requiredSkills;
        private LocalDateTime createdAt;
        private long resumeCount;
        private Integer topScore;
    }

    @Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
    public static class ResumeResponse {
        private Long id;
        private String candidateName;
        private String candidateEmail;
        private String resumeText;
        private Integer score;
        private String aiFeedback;
        private String scoreMethod;
        private LocalDateTime submittedAt;
        private LocalDateTime scoredAt;
        private Long jobId;
        private String jobTitle;
    }

    @Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
    public static class RankedCandidatesResponse {
        private Long jobId;
        private String jobTitle;
        private int totalCandidates;
        private List<ResumeResponse> candidates;
    }

    @Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
    public static class ScoreResult {
        private int score;
        private String feedback;
        private String method;
    }

    @Getter @Setter @NoArgsConstructor @AllArgsConstructor
    public static class ErrorResponse {
        private String error;
        private String message;
    }
}
