package com.serviceprovider.service.impl;

import com.serviceprovider.entity.Payment;
import com.serviceprovider.entity.BookingStatus;
import com.serviceprovider.repository.BookingRepository;
import com.serviceprovider.repository.PaymentRepository;
import com.serviceprovider.service.PaymentService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
public class PaymentServiceImpl implements PaymentService {

    @Autowired
    private PaymentRepository paymentRepository;

    @Autowired
    private BookingRepository bookingRepository;

    @Override
    public Payment createPayment(Payment payment) throws IllegalArgumentException {
        if (payment.getBooking() != null && payment.getBooking().getId() != null) {
            var bookingOpt = bookingRepository.findById(payment.getBooking().getId());
            if (bookingOpt.isPresent()) {
                var booking = bookingOpt.get();

                // Check if payment already exists for this booking
                var existingPayment = paymentRepository.findByBookingId(booking.getId());
                if (existingPayment.isPresent()) {
                    throw new IllegalArgumentException("Payment already exists for this booking.");
                }

                // Allow payment for PENDING bookings that have a price assigned
                if (booking.getStatus() == BookingStatus.PENDING && booking.getPrice() == null) {
                    throw new IllegalArgumentException("Cannot process payment: Price not yet assigned by provider.");
                }

                // Don't allow payment for cancelled bookings
                if (booking.getStatus() == BookingStatus.CANCELLED) {
                    throw new IllegalArgumentException("Cannot process payment: Booking has been cancelled.");
                }

                payment.setBooking(booking);
            } else {
                throw new IllegalArgumentException("Booking not found.");
            }
        }
        return paymentRepository.save(payment);
    }

    @Override
    public List<Payment> getAllPayments(LocalDateTime startDate, LocalDateTime endDate) {
        if (startDate != null && endDate != null) {
            return paymentRepository.findByPaymentDateBetween(startDate, endDate);
        }
        return paymentRepository.findAll();
    }

    @Override
    public Optional<Payment> getPaymentById(Long id) {
        return paymentRepository.findById(id);
    }
}
