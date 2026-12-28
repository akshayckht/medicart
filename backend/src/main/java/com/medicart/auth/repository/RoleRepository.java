package com.medicart.auth.repository;

import com.medicart.auth.entity.Role;
import com.medicart.auth.entity.RoleName;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface RoleRepository extends JpaRepository<Role, Short> {
    Optional<Role> findRoleByName(RoleName name);
}
