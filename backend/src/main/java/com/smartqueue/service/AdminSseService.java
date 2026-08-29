package com.smartqueue.service;

import com.smartqueue.dto.AdminBookingResponse;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

import java.io.IOException;
import java.util.List;
import java.util.concurrent.CopyOnWriteArrayList;

@Service
public class AdminSseService {

    private static final Logger log = LoggerFactory.getLogger(AdminSseService.class);
    private final CopyOnWriteArrayList<SseEmitter> emitters = new CopyOnWriteArrayList<>();

    public SseEmitter register() {
        SseEmitter emitter = new SseEmitter(0L);
        emitters.add(emitter);
        emitter.onCompletion(() -> emitters.remove(emitter));
        emitter.onTimeout(() -> emitters.remove(emitter));
        emitter.onError(e -> emitters.remove(emitter));
        return emitter;
    }

    public void broadcastBookingCreated(AdminBookingResponse booking) {
        broadcast("booking-created", booking);
    }

    public void broadcastBookingUpdated(AdminBookingResponse booking) {
        broadcast("booking-updated", booking);
    }

    public void broadcastBookingCancelled(AdminBookingResponse booking) {
        broadcast("booking-cancelled", booking);
    }

    private void broadcast(String eventName, Object data) {
        List<SseEmitter> deadEmitters = new java.util.ArrayList<>();
        for (SseEmitter emitter : emitters) {
            try {
                emitter.send(SseEmitter.event()
                        .name(eventName)
                        .data(data));
            } catch (IOException e) {
                deadEmitters.add(emitter);
                log.debug("SSE emitter send failed, removing: {}", e.getMessage());
            }
        }
        emitters.removeAll(deadEmitters);
    }

    public int getActiveConnections() {
        return emitters.size();
    }
}
