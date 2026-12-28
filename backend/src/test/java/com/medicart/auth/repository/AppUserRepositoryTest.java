package com.medicart.auth.repository;

import com.medicart.TestContainerConfiguration;
import com.medicart.auth.entity.AppUser;
import com.medicart.auth.entity.Role;
import com.medicart.auth.entity.RoleName;
import com.medicart.auth.entity.UserStatus;
import jakarta.persistence.EntityManager;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.data.jpa.test.autoconfigure.DataJpaTest;
import org.springframework.context.annotation.Import;
import org.springframework.transaction.annotation.Transactional;

import static org.assertj.core.api.Assertions.assertThat;


@DataJpaTest
@Import(TestContainerConfiguration.class)
@Transactional
public class AppUserRepositoryTest {

    @Autowired
    private AppUserRepository appUserRepository;

    @Autowired
    private RoleRepository roleRepository;

    @Autowired
    private EntityManager entityManager;

    @Test
    void saveUserEntityWithRoleAndFindByEmail() {
        Role customer = roleRepository.findRoleByName(RoleName.CUSTOMER).orElseThrow();
        AppUser user = new AppUser(
                "Akshay",
                "test@mail.com",
                "9876543210",
                "test-password-hash"
        );
        user.addRole(customer);

        appUserRepository.saveAndFlush(user);
        entityManager.clear();

        AppUser savedUser = appUserRepository.findByEmailIgnoreCase("test@Mail.com").orElseThrow();

        assertThat(savedUser.getStatus()).isEqualTo(UserStatus.ACTIVE);

        assertThat(savedUser.getCreatedAt()).isNotNull();

        assertThat(savedUser.getRoles())
                .extracting(Role::getName)
                .containsExactly(RoleName.CUSTOMER);
    }
}
