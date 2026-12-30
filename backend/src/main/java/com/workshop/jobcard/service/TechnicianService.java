package com.workshop.jobcard.service;

import com.workshop.jobcard.dto.TechnicianDto;
import com.workshop.jobcard.exception.ConflictException;
import com.workshop.jobcard.exception.DuplicateResourceException;
import com.workshop.jobcard.exception.ResourceNotFoundException;
import com.workshop.jobcard.model.JobCard;
import com.workshop.jobcard.model.JobStatus;
import com.workshop.jobcard.model.Technician;
import com.workshop.jobcard.repository.JobCardRepository;
import com.workshop.jobcard.repository.TechnicianRepository;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.EnumSet;
import java.util.List;
import java.util.Set;

@Service
@Transactional
public class TechnicianService {

    private static final Set<JobStatus> ACTIVE_JOB_STATUSES =
            EnumSet.of(JobStatus.OPEN, JobStatus.IN_PROGRESS, JobStatus.ON_HOLD);

    private final TechnicianRepository technicianRepository;
    private final JobCardRepository jobCardRepository;

    public TechnicianService(TechnicianRepository technicianRepository, JobCardRepository jobCardRepository) {
        this.technicianRepository = technicianRepository;
        this.jobCardRepository = jobCardRepository;
    }

    @Transactional(readOnly = true)
    public List<TechnicianDto> findAll(String search) {
        List<Technician> technicians = (search != null && !search.isBlank())
                ? technicianRepository.search(search.trim())
                : technicianRepository.findAll(Sort.by(Sort.Direction.DESC, "technicianId"));
        return technicians.stream().map(this::toDto).toList();
    }

    @Transactional(readOnly = true)
    public TechnicianDto findById(Long id) {
        return toDto(getEntity(id));
    }

    public TechnicianDto create(TechnicianDto dto) {
        String code = dto.getTechnicianCode().trim().toUpperCase();
        if (technicianRepository.existsByTechnicianCodeIgnoreCase(code)) {
            throw new DuplicateResourceException("Technician code already exists: " + code);
        }

        Technician t = new Technician();
        t.setTechnicianCode(code);
        t.setFullName(dto.getFullName().trim());
        t.setSkillArea(dto.getSkillArea().trim());
        t.setPhone(dto.getPhone().trim());
        t.setAvailabilityStatus(dto.getAvailabilityStatus());

        return toDto(technicianRepository.save(t));
    }

    public TechnicianDto update(Long id, TechnicianDto dto) {
        Technician t = getEntity(id);
        String code = dto.getTechnicianCode().trim().toUpperCase();
        if (technicianRepository.existsByTechnicianCodeIgnoreCaseAndTechnicianIdNot(code, id)) {
            throw new DuplicateResourceException("Technician code already exists: " + code);
        }

        t.setTechnicianCode(code);
        t.setFullName(dto.getFullName().trim());
        t.setSkillArea(dto.getSkillArea().trim());
        t.setPhone(dto.getPhone().trim());
        t.setAvailabilityStatus(dto.getAvailabilityStatus());

        return toDto(technicianRepository.save(t));
    }

    public void delete(Long id) {
        Technician t = getEntity(id);
        if (jobCardRepository.existsByTechnicianTechnicianIdAndJobStatusIn(id, ACTIVE_JOB_STATUSES)) {
            throw new ConflictException(
                    "Cannot delete technician '" + t.getFullName() +
                    "' while assigned to active job cards. Reassign active jobs or set status to Inactive.");
        }
        // Unlink completed/delivered historical job cards so deletion obeys ON DELETE SET NULL cleanly
        List<JobCard> assigned = jobCardRepository.findByTechnicianTechnicianId(id);
        for (JobCard jc : assigned) {
            jc.setTechnician(null);
        }
        jobCardRepository.saveAll(assigned);
        technicianRepository.delete(t);
    }

    @Transactional(readOnly = true)
    public Technician getEntity(Long id) {
        return technicianRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Technician not found with ID: " + id));
    }

    private TechnicianDto toDto(Technician t) {
        TechnicianDto dto = new TechnicianDto();
        dto.setTechnicianId(t.getTechnicianId());
        dto.setTechnicianCode(t.getTechnicianCode());
        dto.setFullName(t.getFullName());
        dto.setSkillArea(t.getSkillArea());
        dto.setPhone(t.getPhone());
        dto.setAvailabilityStatus(t.getAvailabilityStatus());
        dto.setActiveJobCount(jobCardRepository.countByTechnicianTechnicianIdAndJobStatusIn(
                t.getTechnicianId(), ACTIVE_JOB_STATUSES));
        return dto;
    }
}
