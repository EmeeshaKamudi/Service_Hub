package com.serviceprovider.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;

@Entity
@Data
@NoArgsConstructor
@AllArgsConstructor
@Table(name = "service_providers")
public class ServiceProvider {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String name;

    private String category;

    @Column(name = "contact_details")
    private String contactDetails;

    @Column(name = "experience_years")
    private Integer experienceYears;

    @Column(name = "availability_status")
    private Boolean availabilityStatus;

    @Column(name = "admin_approved")
    private Boolean adminApproved = false;

    private String password;

    @Enumerated(EnumType.STRING)
    private Role role = Role.SERVICE_PROVIDER;

    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;
}
