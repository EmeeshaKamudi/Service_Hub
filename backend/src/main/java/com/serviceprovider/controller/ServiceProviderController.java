package com.serviceprovider.controller;

import com.serviceprovider.dto.BookingReport;
import com.serviceprovider.entity.ServiceProvider;
import com.serviceprovider.repository.ServiceProviderRepository;
import com.serviceprovider.service.BookingService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;

@RestController
@RequestMapping("/providers")
public class ServiceProviderController {

    @Autowired
    private com.serviceprovider.service.ProviderService providerService;

    @Autowired
    private ServiceProviderRepository serviceProviderRepository;

    @Autowired
    private BookingService bookingService;

    @PostMapping
    public ServiceProvider createProvider(@RequestBody ServiceProvider provider) {
        return providerService.createProvider(provider);
    }

    @GetMapping
    public List<ServiceProvider> getAllProviders() {
        return providerService.getAllProviders();
    }

    @GetMapping("/me")
    public ResponseEntity<ServiceProvider> getCurrentProvider(Authentication authentication) {
        if (authentication == null || authentication.getName() == null) {
            return ResponseEntity.status(401).build();
        }

        String contactDetails = authentication.getName();
        return serviceProviderRepository.findByContactDetails(contactDetails)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/{id}")
    public ResponseEntity<ServiceProvider> getProviderById(@PathVariable Long id) {
        return providerService.getProviderById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PutMapping("/{id}")
    public ResponseEntity<ServiceProvider> updateProvider(@PathVariable Long id,
            @RequestBody ServiceProvider providerDetails) {
        return providerService.updateProvider(id, providerDetails)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteProvider(@PathVariable Long id) {
        if (providerService.deleteProvider(id)) {
            return ResponseEntity.ok().build();
        }
        return ResponseEntity.notFound().build();
    }

    @GetMapping("/report")
    public ResponseEntity<BookingReport> generateReport(
            Authentication authentication,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime startDate,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime endDate) {

        if (authentication == null || authentication.getName() == null) {
            return ResponseEntity.status(401).build();
        }

        String contactDetails = authentication.getName();
        ServiceProvider provider = serviceProviderRepository.findByContactDetails(contactDetails)
                .orElse(null);

        if (provider == null) {
            return ResponseEntity.notFound().build();
        }

        BookingReport report = bookingService.generateReport(provider.getId(), startDate, endDate);
        return ResponseEntity.ok(report);
    }
}
