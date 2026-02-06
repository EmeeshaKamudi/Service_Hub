package com.serviceprovider.service;

import com.serviceprovider.entity.Payment;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

public interface PaymentService {
    Payment createPayment(Payment payment) throws IllegalArgumentException;

    List<Payment> getAllPayments(LocalDateTime startDate, LocalDateTime endDate);

    Optional<Payment> getPaymentById(Long id);
}
