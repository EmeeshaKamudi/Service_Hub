package com.serviceprovider.service.impl;

import com.serviceprovider.dto.AuthResponse;
import com.serviceprovider.dto.LoginRequest;
import com.serviceprovider.entity.Customer;
import com.serviceprovider.entity.Role;
import com.serviceprovider.entity.ServiceProvider;
import com.serviceprovider.repository.CustomerRepository;
import com.serviceprovider.repository.ServiceProviderRepository;
import com.serviceprovider.security.JwtService;
import com.serviceprovider.service.AuthService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.Optional;

@Service
public class AuthServiceImpl implements AuthService {

    @Autowired
    private CustomerRepository customerRepository;

    @Autowired
    private ServiceProviderRepository serviceProviderRepository;

    @Autowired
    private com.serviceprovider.repository.AdminRepository adminRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private JwtService jwtService;

    @Override
    public AuthResponse login(LoginRequest request) {
        // Try Admin
        Optional<com.serviceprovider.entity.Admin> admin = adminRepository.findByEmail(request.getEmail());
        if (admin.isPresent() && passwordEncoder.matches(request.getPassword(), admin.get().getPassword())) {
            String token = jwtService.generateToken(admin.get().getEmail(), Role.ADMIN.name());
            return new AuthResponse(token);
        }

        // Try Customer
        Optional<Customer> customer = customerRepository.findByEmail(request.getEmail());
        if (customer.isPresent() && passwordEncoder.matches(request.getPassword(), customer.get().getPassword())) {
            String token = jwtService.generateToken(customer.get().getEmail(), Role.CUSTOMER.name());
            return new AuthResponse(token);
        }

        // Try ServiceProvider (using email field as contactDetails)
        Optional<ServiceProvider> provider = serviceProviderRepository.findByContactDetails(request.getEmail());
        if (provider.isPresent() && passwordEncoder.matches(request.getPassword(), provider.get().getPassword())) {
            if (Boolean.FALSE.equals(provider.get().getAdminApproved())) {
                throw new IllegalArgumentException("Account pending approval");
            }
            String token = jwtService.generateToken(provider.get().getContactDetails(), Role.SERVICE_PROVIDER.name());
            return new AuthResponse(token);
        }

        throw new IllegalArgumentException("Invalid credentials");
    }
}
