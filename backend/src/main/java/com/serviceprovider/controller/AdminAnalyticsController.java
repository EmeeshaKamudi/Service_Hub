package com.serviceprovider.controller;

import com.serviceprovider.dto.AdminAnalyticsResponse;
import com.serviceprovider.entity.Customer;
import com.serviceprovider.entity.ServiceProvider;
import com.serviceprovider.repository.CustomerRepository;
import com.serviceprovider.repository.ServiceProviderRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/admin/analytics")
public class AdminAnalyticsController {

    @Autowired
    private CustomerRepository customerRepository;

    @Autowired
    private ServiceProviderRepository serviceProviderRepository;

    @GetMapping
    public ResponseEntity<AdminAnalyticsResponse> getAnalytics() {
        List<Customer> customers = customerRepository.findAll();
        List<ServiceProvider> providers = serviceProviderRepository.findAll();

        // 1. User Growth (Last 30 Days)
        List<AdminAnalyticsResponse.UserGrowthData> userGrowth = new ArrayList<>();
        DateTimeFormatter formatter = DateTimeFormatter.ofPattern("MMM dd"); // e.g. "Feb 07"
        LocalDateTime now = LocalDateTime.now();

        // Initialize last 30 days with 0 counts
        for (int i = 29; i >= 0; i--) {
            String date = now.minusDays(i).format(formatter);
            userGrowth.add(new AdminAnalyticsResponse.UserGrowthData(date, 0, 0));
        }

        // Process Customers
        for (Customer c : customers) {
            String date = c.getCreatedAt().format(formatter);
            userGrowth.stream()
                    .filter(d -> d.getMonth().equals(date))
                    .findFirst()
                    .ifPresent(d -> d.setCustomers(d.getCustomers() + 1));
        }

        // Process Providers
        for (ServiceProvider p : providers) {
            String date = p.getCreatedAt().format(formatter);
            userGrowth.stream()
                    .filter(d -> d.getMonth().equals(date))
                    .findFirst()
                    .ifPresent(d -> d.setProviders(d.getProviders() + 1));
        }

        // 2. Provider Category Distribution
        Map<String, Integer> categoryMap = providers.stream()
                .collect(Collectors.groupingBy(ServiceProvider::getCategory, Collectors.summingInt(e -> 1)));

        List<AdminAnalyticsResponse.CategoryDistribution> categoryDistribution = categoryMap.entrySet().stream()
                .map(e -> new AdminAnalyticsResponse.CategoryDistribution(e.getKey(), e.getValue()))
                .collect(Collectors.toList());

        return ResponseEntity.ok(new AdminAnalyticsResponse(userGrowth, categoryDistribution));
    }
}
