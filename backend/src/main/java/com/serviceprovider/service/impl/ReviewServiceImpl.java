package com.serviceprovider.service.impl;

import com.serviceprovider.dto.ReviewRequest;
import com.serviceprovider.entity.Booking;
import com.serviceprovider.entity.BookingStatus;
import com.serviceprovider.entity.Review;
import com.serviceprovider.repository.BookingRepository;
import com.serviceprovider.repository.ReviewRepository;
import com.serviceprovider.service.ReviewService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class ReviewServiceImpl implements ReviewService {

    @Autowired
    private ReviewRepository reviewRepository;

    @Autowired
    private BookingRepository bookingRepository;

    @Override
    public Review createReview(ReviewRequest request) {
        Booking booking = bookingRepository.findById(request.getBookingId())
                .orElseThrow(() -> new RuntimeException("Booking not found"));

        if (booking.getStatus() != BookingStatus.COMPLETED) {
            throw new RuntimeException("Only completed bookings can be reviewed");
        }

        if (reviewRepository.findByBookingId(request.getBookingId()).isPresent()) {
            throw new RuntimeException("Review already exists for this booking");
        }

        Review review = new Review();
        review.setBooking(booking);
        review.setCustomer(booking.getCustomer());
        review.setServiceProvider(booking.getServiceProvider());
        review.setRating(request.getRating());
        review.setComment(request.getComment());

        return reviewRepository.save(review);
    }

    @Override
    public List<Review> getReviewsByProvider(Long providerId) {
        return reviewRepository.findByServiceProviderId(providerId);
    }

    @Override
    public List<Review> getReviewsByCustomer(Long customerId) {
        return reviewRepository.findByCustomerId(customerId);
    }

    @Override
    public Review getReviewByBooking(Long bookingId) {
        return reviewRepository.findByBookingId(bookingId).orElse(null);
    }
}
