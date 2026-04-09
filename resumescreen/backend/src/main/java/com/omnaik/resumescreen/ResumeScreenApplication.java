package com.omnaik.resumescreen;

/**
 * ResumeScreen — AI-Powered Resume Screening Tool
 * Author: Om Naik <omnaik6969@gmail.com>
 * GitHub: https://github.com/omnaik6969
 */

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class ResumeScreenApplication {
    public static void main(String[] args) {
        SpringApplication.run(ResumeScreenApplication.class, args);
        System.out.println("""

            ╔══════════════════════════════════════════╗
            ║   ResumeScreen — AI Resume Screener     ║
            ║   Author : Om Naik                      ║
            ║   Email  : omnaik6969@gmail.com         ║
            ║   API    : http://localhost:8080/api    ║
            ╚══════════════════════════════════════════╝
            """);
    }
}
