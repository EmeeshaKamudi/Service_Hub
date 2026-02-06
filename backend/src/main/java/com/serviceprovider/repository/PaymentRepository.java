package com.serviceprovider.repository;

import com.serviceprovider.entity.Payment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface PaymentRepository extends JpaRepository<Payment, Long> {
    List<Payment> findByPaymentDateBetween(LocalDateTime start, LocalDateTime end);

    java.util.Optional<Payment> findByBookingId(Long bookingId);
}
