package com.workshop.jobcard.model.converter;

import com.workshop.jobcard.model.AvailabilityStatus;
import jakarta.persistence.AttributeConverter;
import jakarta.persistence.Converter;

@Converter(autoApply = false)
public class AvailabilityStatusConverter implements AttributeConverter<AvailabilityStatus, String> {
    @Override
    public String convertToDatabaseColumn(AvailabilityStatus attribute) {
        return attribute == null ? null : attribute.getLabel();
    }

    @Override
    public AvailabilityStatus convertToEntityAttribute(String dbData) {
        return dbData == null ? null : AvailabilityStatus.fromValue(dbData);
    }
}
