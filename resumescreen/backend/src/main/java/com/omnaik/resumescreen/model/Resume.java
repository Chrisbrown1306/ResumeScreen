package com.omnaik.resumescreen.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import lombok.*;

import java.time.LocalDateTime;

/**
 * Resume Entity
 * Author: Om Naik <omnaik6969@gmail.com>
 */
@Entity
@Table(name = "resumes")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class Resume {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank
    @Column(name = "candidate_name", nullable = false)
    private String candidateName;

    @Column(name = "candidate_email")
    private String candidateEmail;

    @Column(name = "resume_text", columnDefinition = "TEXT", nullable = false)
    @NotBlank
    private String resumeText;

    @Column(name = "score")
    private Integer score;

    @Column(name = "ai_feedback", columnDefinition = "TEXT")
    private String aiFeedback;

    @Column(name = "score_method")
    private String scoreMethod; // "AI" | "KEYWORD_FALLBACK"

    @Column(name = "submitted_at")
    private LocalDateTime submittedAt;

    @Column(name = "scored_at")
    private LocalDateTime scoredAt;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "job_id", nullable = false)
    private Job job;

    @PrePersist
    void prePersist() {
        this.submittedAt = LocalDateTime.now();
    }
}
