package com.omnaik.resumescreen.controller;

import com.omnaik.resumescreen.dto.Dto.*;
import com.omnaik.resumescreen.service.ResumeService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

/**
 * Resume Controller — REST endpoints for resume management
 * Author: Om Naik <omnaik6969@gmail.com>
 *
 * POST  /api/jobs/{id}/resumes   — Submit resume
 * GET   /api/jobs/{id}/resumes   — Get ranked candidates
 * GET   /api/resumes/{id}        — Get single resume
 * POST  /api/resumes/{id}/score  — Re-score resume
 * DELETE /api/resumes/{id}       — Delete resume
 */
@RestController
@RequiredArgsConstructor
public class ResumeController {

    private final ResumeService resumeService;

    @PostMapping("/api/jobs/{jobId}/resumes")
    public ResponseEntity<ResumeResponse> submitResume(
            @PathVariable Long jobId,
            @RequestBody SubmitResumeRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(resumeService.submitResume(jobId, req));
    }

    @GetMapping("/api/jobs/{jobId}/resumes")
    public ResponseEntity<RankedCandidatesResponse> getRankedCandidates(@PathVariable Long jobId) {
        return ResponseEntity.ok(resumeService.getRankedCandidates(jobId));
    }

    @GetMapping("/api/resumes/{id}")
    public ResponseEntity<ResumeResponse> getResume(@PathVariable Long id) {
        return ResponseEntity.ok(resumeService.getResume(id));
    }

    @PostMapping("/api/resumes/{id}/score")
    public ResponseEntity<ResumeResponse> rescoreResume(@PathVariable Long id) {
        return ResponseEntity.ok(resumeService.rescoreResume(id));
    }

    @DeleteMapping("/api/resumes/{id}")
    public ResponseEntity<Void> deleteResume(@PathVariable Long id) {
        resumeService.deleteResume(id);
        return ResponseEntity.noContent().build();
    }
}
