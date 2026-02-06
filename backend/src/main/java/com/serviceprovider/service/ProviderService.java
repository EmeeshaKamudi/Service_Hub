package com.serviceprovider.service;

import com.serviceprovider.entity.ServiceProvider;
import java.util.List;
import java.util.Optional;

public interface ProviderService {
    ServiceProvider createProvider(ServiceProvider provider);

    List<ServiceProvider> getAllProviders();

    Optional<ServiceProvider> getProviderById(Long id);

    Optional<ServiceProvider> updateProvider(Long id, ServiceProvider providerDetails);

    boolean deleteProvider(Long id);
}
