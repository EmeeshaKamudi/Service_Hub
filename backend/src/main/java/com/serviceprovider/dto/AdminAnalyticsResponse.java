package com.serviceprovider.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class AdminAnalyticsResponse {
    private List<UserGrowthData> userGrowth;
    private List<CategoryDistribution> categoryDistribution;

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class UserGrowthData {
        private String month;
        private int customers;
        private int providers;
    }

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class CategoryDistribution {
        private String category;
        private int count;
    }
}
