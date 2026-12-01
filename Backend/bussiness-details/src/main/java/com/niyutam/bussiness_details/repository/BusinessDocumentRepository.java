package com.niyutam.bussiness_details.repository;

import com.niyutam.bussiness_details.entity.BusinessDocument;
import com.niyutam.bussiness_details.enums.DocumentCategory;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface BusinessDocumentRepository extends JpaRepository<BusinessDocument, Long> {
    List<BusinessDocument> findByApplicationIdOrderByCreatedAtDesc(Long applicationId);
    List<BusinessDocument> findByApplicationIdAndCategoryOrderByCreatedAtDesc(Long applicationId, DocumentCategory category);
    Optional<BusinessDocument> findByIdAndApplicationId(Long id, Long applicationId);
}
