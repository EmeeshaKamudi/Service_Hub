package com.serviceprovider.repository;

import com.serviceprovider.entity.ServiceProvider;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface ServiceProviderRepository extends JpaRepository<ServiceProvider, Long> {
    java.util.Optional<ServiceProvider> findByName(String name);

    java.util.Optional<ServiceProvider> findByContactDetails(String contactDetails);
}
