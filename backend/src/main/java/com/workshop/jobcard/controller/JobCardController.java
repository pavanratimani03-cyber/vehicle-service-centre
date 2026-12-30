package com.workshop.jobcard.controller;

import com.workshop.jobcard.dto.DashboardSummaryDto;
import com.workshop.jobcard.dto.JobCardDto;
import com.workshop.jobcard.model.JobStatus;
import com.workshop.jobcard.service.JobCardService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/job-cards")
public class JobCardController {

    private final JobCardService jobCardService;

    public JobCardController(JobCardService jobCardService) {
        this.jobCardService = jobCardService;
    }

    @GetMapping("/dashboard")
    public ResponseEntity<DashboardSummaryDto> getDashboard() {
        return ResponseEntity.ok(jobCardService.getDashboardSummary());
    }

    @GetMapping("/completed")
    public ResponseEntity<List<JobCardDto>> getCompletedReport(@RequestParam(required = false) String search) {
        return ResponseEntity.ok(jobCardService.findCompletedReport(search));
    }

    @GetMapping
    public ResponseEntity<List<JobCardDto>> getAll(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) String status) {
        JobStatus parsedStatus = (status != null && !status.isBlank()) ? JobStatus.fromValue(status) : null;
        return ResponseEntity.ok(jobCardService.findAll(search, parsedStatus));
    }

    @GetMapping("/{id}")
    public ResponseEntity<JobCardDto> getById(@PathVariable Long id) {
        return ResponseEntity.ok(jobCardService.findById(id));
    }

    @PostMapping
    public ResponseEntity<JobCardDto> create(@Valid @RequestBody JobCardDto dto) {
        return ResponseEntity.status(HttpStatus.CREATED).body(jobCardService.create(dto));
    }

    @PutMapping("/{id}")
    public ResponseEntity<JobCardDto> update(@PathVariable Long id, @Valid @RequestBody JobCardDto dto) {
        return ResponseEntity.ok(jobCardService.update(id, dto));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        jobCardService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
