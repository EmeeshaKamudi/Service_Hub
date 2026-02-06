package com.serviceprovider.service;

import com.serviceprovider.entity.Service;
import java.util.List;
import java.util.Optional;

public interface ServiceCatalogService {
    Service createService(Service service);

    List<Service> getAllServices();

    Optional<Service> getServiceById(Long id);

    Optional<Service> updateService(Long id, Service serviceDetails);

    boolean deleteService(Long id);
}
