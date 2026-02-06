package com.serviceprovider.config;

import com.serviceprovider.entity.Admin;
import com.serviceprovider.entity.Service;
import com.serviceprovider.repository.AdminRepository;
import com.serviceprovider.repository.ServiceRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
public class DataInitializer implements CommandLineRunner {

    @Autowired
    private AdminRepository adminRepository;

    @Autowired
    private ServiceRepository serviceRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) throws Exception {
        // Initialize Admin
        if (adminRepository.count() == 0) {
            Admin admin = new Admin();
            admin.setEmail("admin@example.com");
            admin.setPassword(passwordEncoder.encode("admin123"));
            adminRepository.save(admin);
            System.out.println("Default admin created: admin@example.com / admin123");
        }

        // Initialize Services if empty (for dropdown)
        if (serviceRepository.count() == 0) {
            createService("Electrician", "Electrical wiring, repairs, and installation");
            createService("Plumber", "Pipe repairs, leak fixing, and installation");
            createService("Technician", "Appliance repair and maintenance");
            createService("Carpenter", "Furniture repair and woodworks");
            createService("Cleaner", "Home and office cleaning services");
            System.out.println("Default services initialized");
        }
    }

    private void createService(String name, String desc) {
        Service s = new Service();
        s.setServiceName(name);
        s.setDescription(desc);
        serviceRepository.save(s);
    }
}
