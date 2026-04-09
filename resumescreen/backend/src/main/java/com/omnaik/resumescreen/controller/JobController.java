package com.omnaik.resumescreen.controller;

import com.omnaik.resumescreen.dto.Dto.*;
import com.omnaik.resumescreen.service.JobService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * Job Controller — REST endpoints for job management
 * Author: Om Naik <omnaik6969@gmail.com>
 *
 * POST   /api/jobs          — Create job
 * GET    /api/jobs          — List all jobs
 * GET    /api/jobs/{id}     — Get job details
 * DELETE /api/jobs/{id}     — Delete job
 */
@RestController
@RequestMapping("/api/jobs")
@RequiredArgsConstructor
public class JobController {

    private final JobService jobService;

    @PostMapping
    public ResponseEntity<JobResponse> createJob(@RequestBody CreateJobRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(jobService.createJob(req));
    }

    @GetMapping
    public ResponseEntity<List<JobResponse>> getAllJobs() {
        return ResponseEntity.ok(jobService.getAllJobs());
    }

    @GetMapping("/{id}")
    public ResponseEntity<JobResponse> getJob(@PathVariable Long id) {
        return ResponseEntity.ok(jobService.getJob(id));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteJob(@PathVariable Long id) {
        jobService.deleteJob(id);
        return ResponseEntity.noContent().build();
    }
}
