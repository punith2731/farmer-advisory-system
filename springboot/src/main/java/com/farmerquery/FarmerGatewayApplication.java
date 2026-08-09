package com.farmerquery;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
public class FarmerGatewayApplication {
    public static void main(String[] args) {
        SpringApplication.run(FarmerGatewayApplication.class, args);
    }
}
