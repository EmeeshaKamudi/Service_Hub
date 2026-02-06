package com.serviceprovider.service;

import com.serviceprovider.dto.BookingReport;
import com.serviceprovider.entity.Booking;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

public interface BookingService {
    Booking createBooking(Booking booking);

    List<Booking> getAllBookings(LocalDateTime startDate, LocalDateTime endDate);

    Optional<Booking> getBookingById(Long id);

    Optional<Booking> updateBookingStatus(Long id, Booking bookingDetails);

    boolean deleteBooking(Long id);

    BookingReport generateReport(Long providerId, LocalDateTime startDate, LocalDateTime endDate);
}
