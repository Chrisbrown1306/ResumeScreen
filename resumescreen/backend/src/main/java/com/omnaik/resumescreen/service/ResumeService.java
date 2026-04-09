package com.omnaik.resumescreen.service;

import com.omnaik.resumescreen.dto.Dto.*;
import com.omnaik.resumescreen.model.Job;
import com.omnaik.resumescreen.model.Resume;
import com.omnaik.resumescreen.repository.JobRepository;
import com.omnaik.resumescreen.repository.ResumeRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.NoSuchElementException;

/**
 * Resume Service
 * Author: Om Naik <omnaik6969@gmail.com>
 */
@Service
@RequiredArgsConstructor
public class ResumeService {

    private final ResumeRepository resumeRepository;
    private final JobRepository jobRepository;
    private final ScoringService scoringService;

    @Transactional
    public ResumeResponse submitResume(Long jobId, SubmitResumeRequest req) {
        if (req.getCandidateName() == null || req.getCandidateName().isBlank())
            throw new IllegalArgumentException("Candidate name is required");
        if (req.getResumeText() == null || req.getResumeText().isBlank())
            throw new IllegalArgumentException("Resume text is required");

        Job job = jobRepository.findById(jobId)
                .orElseThrow(() -> new NoSuchElementException("Job not found: " + jobId));

        // Score the resume
        ScoreResult result = scoringService.scoreResume(
                req.getResumeText(), job.getDescription(), job.getRequiredSkills());

        Resume resume = Resume.builder()
                .candidateName(req.getCandidateName().trim())
                .candidateEmail(req.getCandidateEmail())
                .resumeText(req.getResumeText().trim())
                .score(result.getScore())
                .aiFeedback(result.getFeedback())
                .scoreMethod(result.getMethod())
                .scoredAt(LocalDateTime.now())
                .job(job)
                .build();

        return toDto(resumeRepository.save(resume));
    }

    public RankedCandidatesResponse getRankedCandidates(Long jobId) {
        Job job = jobRepository.findById(jobId)
                .orElseThrow(() -> new NoSuchElementException("Job not found: " + jobId));
        List<ResumeResponse> candidates = resumeRepository
                .findByJobIdOrderByScoreDesc(jobId)
                .stream()
                .map(this::toDto)
                .toList();
        return RankedCandidatesResponse.builder()
                .jobId(jobId)
                .jobTitle(job.getTitle())
                .totalCandidates(candidates.size())
                .candidates(candidates)
                .build();
    }

    public ResumeResponse getResume(Long id) {
        return resumeRepository.findById(id)
                .map(this::toDto)
                .orElseThrow(() -> new NoSuchElementException("Resume not found: " + id));
    }

    @Transactional
    public ResumeResponse rescoreResume(Long id) {
        Resume resume = resumeRepository.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Resume not found: " + id));
        Job job = resume.getJob();
        ScoreResult result = scoringService.scoreResume(
                resume.getResumeText(), job.getDescription(), job.getRequiredSkills());
        resume.setScore(result.getScore());
        resume.setAiFeedback(result.getFeedback());
        resume.setScoreMethod(result.getMethod());
        resume.setScoredAt(LocalDateTime.now());
        return toDto(resumeRepository.save(resume));
    }

    @Transactional
    public void deleteResume(Long id) {
        if (!resumeRepository.existsById(id))
            throw new NoSuchElementException("Resume not found: " + id);
        resumeRepository.deleteById(id);
    }

    private ResumeResponse toDto(Resume r) {
        return ResumeResponse.builder()
                .id(r.getId())
                .candidateName(r.getCandidateName())
                .candidateEmail(r.getCandidateEmail())
                .resumeText(r.getResumeText())
                .score(r.getScore())
                .aiFeedback(r.getAiFeedback())
                .scoreMethod(r.getScoreMethod())
                .submittedAt(r.getSubmittedAt())
                .scoredAt(r.getScoredAt())
                .jobId(r.getJob().getId())
                .jobTitle(r.getJob().getTitle())
                .build();
    }
}
