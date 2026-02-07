package com.serviceprovider.service;

import com.serviceprovider.dto.ReviewRequest;
import com.serviceprovider.entity.Review;

import java.util.List;

public interface ReviewService {
    Review createReview(ReviewRequest request);

    List<Review> getReviewsByProvider(Long providerId);

    List<Review> getReviewsByCustomer(Long customerId);

    Review getReviewByBooking(Long bookingId);
}
