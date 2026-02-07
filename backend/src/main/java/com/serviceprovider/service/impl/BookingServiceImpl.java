package com.serviceprovider.service.impl;

import com.serviceprovider.dto.BookingReport;
import com.serviceprovider.entity.Booking;
import com.serviceprovider.entity.BookingStatus;
import com.serviceprovider.repository.BookingRepository;
import com.serviceprovider.service.BookingService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class BookingServiceImpl implements BookingService {

    @Autowired
    private BookingRepository bookingRepository;

    @Override
    public Booking createBooking(Booking booking) {
        booking.setStatus(BookingStatus.PENDING);
        return bookingRepository.save(booking);
    }

    @Override
    public List<Booking> getAllBookings(LocalDateTime startDate, LocalDateTime endDate) {
        if (startDate != null && endDate != null) {
            return bookingRepository.findByBookingDateBetween(startDate, endDate);
        }
        return bookingRepository.findAll();
    }

    @Override
    public Optional<Booking> getBookingById(Long id) {
        return bookingRepository.findById(id);
    }

    @Override
    public Optional<Booking> updateBookingStatus(Long id, Booking bookingDetails) {
        return bookingRepository.findById(id).map(booking -> {
            if (bookingDetails.getStatus() != null) {
                booking.setStatus(bookingDetails.getStatus());
            }
            if (bookingDetails.getPrice() != null) {
                booking.setPrice(bookingDetails.getPrice());
            }
            return bookingRepository.save(booking);
        });
    }

    @Override
    public boolean deleteBooking(Long id) {
        if (bookingRepository.existsById(id)) {
            bookingRepository.deleteById(id);
            return true;
        }
        return false;
    }

    @Override
    public BookingReport generateReport(Long providerId, LocalDateTime startDate, LocalDateTime endDate) {
        // Get all bookings for this provider in the date range
        List<Booking> allBookings = bookingRepository.findAll();

        List<Booking> providerBookings = allBookings.stream()
                .filter(b -> b.getServiceProvider() != null && b.getServiceProvider().getId().equals(providerId))
                .filter(b -> !b.getBookingDate().isBefore(startDate) && !b.getBookingDate().isAfter(endDate))
                .collect(Collectors.toList());

        // Calculate statistics
        int totalBookings = providerBookings.size();
        // Treat IN_PROGRESS as Pending/Active for reporting purposes given the workflow
        // change
        int pendingBookings = (int) providerBookings.stream()
                .filter(b -> b.getStatus() == BookingStatus.PENDING || b.getStatus() == BookingStatus.IN_PROGRESS)
                .count();
        int confirmedBookings = (int) providerBookings.stream().filter(b -> b.getStatus() == BookingStatus.CONFIRMED)
                .count();
        int completedBookings = (int) providerBookings.stream().filter(b -> b.getStatus() == BookingStatus.COMPLETED)
                .count();
        int cancelledBookings = (int) providerBookings.stream().filter(b -> b.getStatus() == BookingStatus.CANCELLED)
                .count();

        // Calculate revenue (only from confirmed and completed bookings)
        List<Booking> paidBookings = providerBookings.stream()
                .filter(b -> (b.getStatus() == BookingStatus.CONFIRMED || b.getStatus() == BookingStatus.COMPLETED))
                .filter(b -> b.getPrice() != null)
                .collect(Collectors.toList());

        BigDecimal totalRevenue = paidBookings.stream()
                .map(Booking::getPrice)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        BigDecimal confirmedRevenue = providerBookings.stream()
                .filter(b -> b.getStatus() == BookingStatus.CONFIRMED && b.getPrice() != null)
                .map(Booking::getPrice)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        BigDecimal completedRevenue = providerBookings.stream()
                .filter(b -> b.getStatus() == BookingStatus.COMPLETED && b.getPrice() != null)
                .map(Booking::getPrice)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        // Service-wise summary
        Map<String, List<Booking>> serviceBookings = paidBookings.stream()
                .filter(b -> b.getService() != null)
                .collect(Collectors.groupingBy(b -> b.getService().getServiceName()));

        List<BookingReport.BookingSummary> serviceSummaries = serviceBookings.entrySet().stream()
                .map(entry -> {
                    String serviceName = entry.getKey();
                    List<Booking> bookings = entry.getValue();
                    int count = bookings.size();
                    BigDecimal revenue = bookings.stream()
                            .map(Booking::getPrice)
                            .reduce(BigDecimal.ZERO, BigDecimal::add);
                    return new BookingReport.BookingSummary(serviceName, count, revenue);
                })
                .sorted(Comparator.comparing(BookingReport.BookingSummary::getRevenue).reversed())
                .collect(Collectors.toList());

        // Create report
        BookingReport report = new BookingReport();
        report.setStartDate(startDate.format(DateTimeFormatter.ISO_LOCAL_DATE_TIME));
        report.setEndDate(endDate.format(DateTimeFormatter.ISO_LOCAL_DATE_TIME));
        report.setTotalBookings(totalBookings);
        report.setPendingBookings(pendingBookings);
        report.setConfirmedBookings(confirmedBookings);
        report.setCompletedBookings(completedBookings);
        report.setCancelledBookings(cancelledBookings);
        report.setTotalRevenue(totalRevenue);
        report.setConfirmedRevenue(confirmedRevenue);
        report.setCompletedRevenue(completedRevenue);
        report.setBookings(providerBookings);
        report.setServiceSummaries(serviceSummaries);

        return report;
    }
}
