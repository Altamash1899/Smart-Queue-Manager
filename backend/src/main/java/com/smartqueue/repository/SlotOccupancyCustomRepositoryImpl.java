package com.smartqueue.repository;

import com.smartqueue.model.SlotOccupancy;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

@Repository
class SlotOccupancyCustomRepositoryImpl implements SlotOccupancyCustomRepository {

    @PersistenceContext
    private EntityManager entityManager;

    @Override
    @Transactional(propagation = Propagation.MANDATORY)
    public void insertFresh(SlotOccupancy occupancy) {
        entityManager.persist(occupancy);
        entityManager.flush();
    }
}
