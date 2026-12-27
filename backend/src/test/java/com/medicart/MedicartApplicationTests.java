package com.medicart;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.context.annotation.Import;
import org.springframework.jdbc.core.simple.JdbcClient;

import static org.assertj.core.api.AssertionsForClassTypes.assertThat;

@SpringBootTest
@Import(TestContainerConfiguration.class)
class MedicartApplicationTests {

    @Autowired
   private JdbcClient jdbcClient;

    @Test
    void contextLoads() {
    }

    @Test
    void migrationsCreateTheThreeRoles() {
        Integer count = jdbcClient.sql("SELECT count(*) FROM role")
                .query(Integer.class)
                .single();

        assertThat(count).isEqualTo(3);


    }
}
