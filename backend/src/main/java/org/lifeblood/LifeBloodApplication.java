package org.lifeblood;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
public class LifeBloodApplication {
    public static void main(String[] args) {
        SpringApplication.run(LifeBloodApplication.class, args);
    }
}
