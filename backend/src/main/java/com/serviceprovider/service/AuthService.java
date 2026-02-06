package com.serviceprovider.service;

import com.serviceprovider.dto.AuthResponse;
import com.serviceprovider.dto.LoginRequest;

public interface AuthService {
    AuthResponse login(LoginRequest request);
}
