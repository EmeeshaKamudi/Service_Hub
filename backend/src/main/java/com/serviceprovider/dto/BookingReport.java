package com.serviceprovider.dto;

import com.serviceprovider.entity.Booking;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class BookingReport {
    private String startDate;
    private String endDate;
    private Integer totalBookings;
    private Integer pendingBookings;
    private Integer confirmedBookings;
    private Integer completedBookings;
    private Integer cancelledBookings;
    private BigDecimal totalRevenue;
    private BigDecimal confirmedRevenue;
    private BigDecimal completedRevenue;
    private List<Booking> bookings;

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class BookingSummary {
        private String serviceName;
        private Integer count;
        private BigDecimal revenue;
    }

    private List<BookingSummary> serviceSummaries;
}
