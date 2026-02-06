package com.serviceprovider.service.impl;

import com.serviceprovider.entity.Service;
import com.serviceprovider.repository.ServiceRepository;
import com.serviceprovider.service.ServiceCatalogService;
import org.springframework.beans.factory.annotation.Autowired;

import java.util.List;
import java.util.Optional;

@org.springframework.stereotype.Service
public class ServiceCatalogServiceImpl implements ServiceCatalogService {

    @Autowired
    private ServiceRepository serviceRepository;

    @Override
    public Service createService(Service service) {
        return serviceRepository.save(service);
    }

    @Override
    public List<Service> getAllServices() {
        return serviceRepository.findAll();
    }

    @Override
    public Optional<Service> getServiceById(Long id) {
        return serviceRepository.findById(id);
    }

    @Override
    public Optional<Service> updateService(Long id, Service serviceDetails) {
        return serviceRepository.findById(id).map(service -> {
            service.setServiceName(serviceDetails.getServiceName());
            service.setDescription(serviceDetails.getDescription());
            service.setActive(serviceDetails.getActive());
            return serviceRepository.save(service);
        });
    }

    @Override
    public boolean deleteService(Long id) {
        if (serviceRepository.existsById(id)) {
            serviceRepository.deleteById(id);
            return true;
        }
        return false;
    }
}
