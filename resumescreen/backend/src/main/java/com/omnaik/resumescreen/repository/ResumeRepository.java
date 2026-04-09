package com.omnaik.resumescreen.repository;

import com.omnaik.resumescreen.model.Resume;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

/**
 * Resume Repository
 * Author: Om Naik <omnaik6969@gmail.com>
 */
@Repository
public interface ResumeRepository extends JpaRepository<Resume, Long> {

    @Query("SELECT r FROM Resume r WHERE r.job.id = :jobId ORDER BY r.score DESC NULLS LAST")
    List<Resume> findByJobIdOrderByScoreDesc(@Param("jobId") Long jobId);

    @Query("SELECT COUNT(r) FROM Resume r WHERE r.job.id = :jobId")
    long countByJobId(@Param("jobId") Long jobId);
}
