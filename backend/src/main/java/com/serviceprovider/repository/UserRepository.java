package com.serviceprovider.repository;

import java.util.Optional;

public interface UserRepository {
    Optional<Object> findByEmail(String email);
}
