package com.serviceprovider.dto;

import lombok.Data;

@Data
public class LoginRequest {
    private String email;
    private String password;
    private String role; // CUSTOMER, SERVICE_PROVIDER, ADMIN
}
