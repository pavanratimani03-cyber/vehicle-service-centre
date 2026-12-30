package com.workshop.jobcard.model.converter;

import com.workshop.jobcard.model.FuelType;
import jakarta.persistence.AttributeConverter;
import jakarta.persistence.Converter;

@Converter(autoApply = false)
public class FuelTypeConverter implements AttributeConverter<FuelType, String> {
    @Override
    public String convertToDatabaseColumn(FuelType attribute) {
        return attribute == null ? null : attribute.getLabel();
    }

    @Override
    public FuelType convertToEntityAttribute(String dbData) {
        return dbData == null ? null : FuelType.fromValue(dbData);
    }
}
