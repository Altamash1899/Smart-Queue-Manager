package com.smartqueue.repository;

import com.smartqueue.model.SlotOccupancy;
import com.smartqueue.model.SlotOccupancyId;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface SlotOccupancyRepository
        extends JpaRepository<SlotOccupancy, SlotOccupancyId>, SlotOccupancyCustomRepository {

    /**
     * Key-based delete that does not fail when the row is already gone.
     * Returns the number of rows removed. Clears the persistence context so
     * the deleted slot's stale entity cannot block a later re-insert with a
     * NonUniqueObjectException.
     */
    @Modifying(flushAutomatically = true, clearAutomatically = true)
    @Query("DELETE FROM SlotOccupancy s WHERE s.id = :key")
    int deleteByKey(@Param("key") SlotOccupancyId key);
}
