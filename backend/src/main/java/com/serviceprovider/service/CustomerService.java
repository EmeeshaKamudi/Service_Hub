package com.serviceprovider.service;

import com.serviceprovider.entity.Customer;
import java.util.List;
import java.util.Optional;

public interface CustomerService {
    Customer createCustomer(Customer customer);

    List<Customer> getAllCustomers();

    Optional<Customer> getCustomerById(Long id);

    Optional<Customer> updateCustomer(Long id, Customer customerDetails);

    boolean deleteCustomer(Long id);
}
