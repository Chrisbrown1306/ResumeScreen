package com.omnaik.resumescreen.repository;

import com.omnaik.resumescreen.model.Job;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

/**
 * Job Repository
 * Author: Om Naik <omnaik6969@gmail.com>
 */
@Repository
public interface JobRepository extends JpaRepository<Job, Long> {
    List<Job> findAllByOrderByCreatedAtDesc();
}
