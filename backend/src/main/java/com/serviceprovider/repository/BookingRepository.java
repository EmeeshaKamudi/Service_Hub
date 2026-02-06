package com.serviceprovider.repository;

import com.serviceprovider.entity.Booking;
import com.serviceprovider.entity.ServiceProvider;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface BookingRepository extends JpaRepository<Booking, Long> {
    List<Booking> findByBookingDateBetween(LocalDateTime start, LocalDateTime end);

    List<Booking> findByServiceProvider(ServiceProvider serviceProvider);

    List<Booking> findByCustomerId(Long customerId);
}
