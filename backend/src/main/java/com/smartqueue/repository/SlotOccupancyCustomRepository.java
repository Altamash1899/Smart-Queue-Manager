package com.smartqueue.repository;

import com.smartqueue.model.SlotOccupancy;

/**
 * Raw-insert support for slot occupancy. Spring Data's save() merges
 * @EmbeddedId entities (id is never null), which silently turns a duplicate
 * claim into an UPDATE. persist() always issues a real INSERT, so the
 * composite primary key can do its job as the race guard.
 */
public interface SlotOccupancyCustomRepository {

    void insertFresh(SlotOccupancy occupancy);
}
