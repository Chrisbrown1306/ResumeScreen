package com.omnaik.resumescreen.service;

import com.omnaik.resumescreen.dto.Dto.*;
import com.omnaik.resumescreen.model.Job;
import com.omnaik.resumescreen.model.Resume;
import com.omnaik.resumescreen.repository.JobRepository;
import com.omnaik.resumescreen.repository.ResumeRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.NoSuchElementException;

/**
 * Job Service
 * Author: Om Naik <omnaik6969@gmail.com>
 */
@Service
@RequiredArgsConstructor
public class JobService {

    private final JobRepository jobRepository;
    private final ResumeRepository resumeRepository;

    public List<JobResponse> getAllJobs() {
        return jobRepository.findAllByOrderByCreatedAtDesc()
                .stream()
                .map(this::toJobResponse)
                .toList();
    }

    public JobResponse getJob(Long id) {
        Job job = jobRepository.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Job not found: " + id));
        return toJobResponse(job);
    }

    @Transactional
    public JobResponse createJob(CreateJobRequest req) {
        if (req.getTitle() == null || req.getTitle().isBlank())
            throw new IllegalArgumentException("Job title is required");
        if (req.getDescription() == null || req.getDescription().isBlank())
            throw new IllegalArgumentException("Job description is required");

        Job job = Job.builder()
                .title(req.getTitle().trim())
                .description(req.getDescription().trim())
                .requiredSkills(req.getRequiredSkills())
                .build();
        Job saved = jobRepository.save(job);
        return toJobResponse(saved);
    }

    @Transactional
    public void deleteJob(Long id) {
        if (!jobRepository.existsById(id))
            throw new NoSuchElementException("Job not found: " + id);
        jobRepository.deleteById(id);
    }

    private JobResponse toJobResponse(Job job) {
        long count = resumeRepository.countByJobId(job.getId());
        Integer topScore = resumeRepository.findByJobIdOrderByScoreDesc(job.getId())
                .stream()
                .map(Resume::getScore)
                .filter(s -> s != null)
                .findFirst()
                .orElse(null);
        return JobResponse.builder()
                .id(job.getId())
                .title(job.getTitle())
                .description(job.getDescription())
                .requiredSkills(job.getRequiredSkills())
                .createdAt(job.getCreatedAt())
                .resumeCount(count)
                .topScore(topScore)
                .build();
    }
}
