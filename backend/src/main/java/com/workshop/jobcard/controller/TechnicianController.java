package com.workshop.jobcard.controller;

import com.workshop.jobcard.dto.TechnicianDto;
import com.workshop.jobcard.service.TechnicianService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/technicians")
public class TechnicianController {

    private final TechnicianService technicianService;

    public TechnicianController(TechnicianService technicianService) {
        this.technicianService = technicianService;
    }

    @GetMapping
    public ResponseEntity<List<TechnicianDto>> getAll(@RequestParam(required = false) String search) {
        return ResponseEntity.ok(technicianService.findAll(search));
    }

    @GetMapping("/{id}")
    public ResponseEntity<TechnicianDto> getById(@PathVariable Long id) {
        return ResponseEntity.ok(technicianService.findById(id));
    }

    @PostMapping
    public ResponseEntity<TechnicianDto> create(@Valid @RequestBody TechnicianDto dto) {
        return ResponseEntity.status(HttpStatus.CREATED).body(technicianService.create(dto));
    }

    @PutMapping("/{id}")
    public ResponseEntity<TechnicianDto> update(@PathVariable Long id, @Valid @RequestBody TechnicianDto dto) {
        return ResponseEntity.ok(technicianService.update(id, dto));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        technicianService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
