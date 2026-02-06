package com.serviceprovider.service.impl;

import com.serviceprovider.entity.Customer;
import com.serviceprovider.repository.CustomerRepository;
import com.serviceprovider.service.CustomerService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class CustomerServiceImpl implements CustomerService {

    @Autowired
    private CustomerRepository customerRepository;

    @Autowired
    private org.springframework.security.crypto.password.PasswordEncoder passwordEncoder;

    @Override
    public Customer createCustomer(Customer customer) {
        if (customer.getPassword() != null) {
            customer.setPassword(passwordEncoder.encode(customer.getPassword()));
        }
        return customerRepository.save(customer);
    }

    @Override
    public List<Customer> getAllCustomers() {
        return customerRepository.findAll();
    }

    @Override
    public Optional<Customer> getCustomerById(Long id) {
        return customerRepository.findById(id);
    }

    @Override
    public Optional<Customer> updateCustomer(Long id, Customer customerDetails) {
        return customerRepository.findById(id).map(customer -> {
            if (customerDetails.getName() != null)
                customer.setName(customerDetails.getName());
            if (customerDetails.getEmail() != null)
                customer.setEmail(customerDetails.getEmail());
            if (customerDetails.getContactNumber() != null)
                customer.setContactNumber(customerDetails.getContactNumber());
            if (customerDetails.getAddress() != null)
                customer.setAddress(customerDetails.getAddress());
            return customerRepository.save(customer);
        });
    }

    @Override
    public boolean deleteCustomer(Long id) {
        if (customerRepository.existsById(id)) {
            customerRepository.deleteById(id);
            return true;
        }
        return false;
    }
}
