package com.serviceprovider.service.impl;

import com.serviceprovider.entity.ServiceProvider;
import com.serviceprovider.repository.ServiceProviderRepository;
import com.serviceprovider.service.ProviderService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class ProviderServiceImpl implements ProviderService {

    @Autowired
    private ServiceProviderRepository serviceProviderRepository;

    @Autowired
    private org.springframework.security.crypto.password.PasswordEncoder passwordEncoder;

    @Override
    public ServiceProvider createProvider(ServiceProvider provider) {
        provider.setAdminApproved(false);
        if (provider.getPassword() != null) {
            provider.setPassword(passwordEncoder.encode(provider.getPassword()));
        }
        return serviceProviderRepository.save(provider);
    }

    @Override
    public List<ServiceProvider> getAllProviders() {
        return serviceProviderRepository.findAll();
    }

    @Override
    public Optional<ServiceProvider> getProviderById(Long id) {
        return serviceProviderRepository.findById(id);
    }

    @Override
    public Optional<ServiceProvider> updateProvider(Long id, ServiceProvider providerDetails) {
        return serviceProviderRepository.findById(id).map(provider -> {
            if (providerDetails.getAvailabilityStatus() != null)
                provider.setAvailabilityStatus(providerDetails.getAvailabilityStatus());
            if (providerDetails.getContactDetails() != null)
                provider.setContactDetails(providerDetails.getContactDetails());
            if (providerDetails.getName() != null)
                provider.setName(providerDetails.getName());
            if (providerDetails.getCategory() != null)
                provider.setCategory(providerDetails.getCategory());
            if (providerDetails.getExperienceYears() != null)
                provider.setExperienceYears(providerDetails.getExperienceYears());
            if (providerDetails.getAdminApproved() != null)
                provider.setAdminApproved(providerDetails.getAdminApproved());
            return serviceProviderRepository.save(provider);
        });
    }

    @Override
    public boolean deleteProvider(Long id) {
        if (serviceProviderRepository.existsById(id)) {
            serviceProviderRepository.deleteById(id);
            return true;
        }
        return false;
    }
}
