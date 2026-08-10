package com.farmerquery.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.util.Map;

/** Sends a one-time code through an EmailJS transactional email template. */
@Service
public class EmailJsService {

    private static final String EMAILJS_SEND_URL =
            "https://api.emailjs.com/api/v1.0/email/send";

    private final RestTemplate restTemplate;
    private final String serviceId;
    private final String templateId;
    private final String publicKey;
    private final String privateKey;

    public EmailJsService(
            RestTemplate restTemplate,
            @Value("${emailjs.service-id:}") String serviceId,
            @Value("${emailjs.template-id:}") String templateId,
            @Value("${emailjs.public-key:}") String publicKey,
            @Value("${emailjs.private-key:}") String privateKey) {

        this.restTemplate = restTemplate;
        this.serviceId = serviceId;
        this.templateId = templateId;
        this.publicKey = publicKey;
        this.privateKey = privateKey;
    }

    public void sendVerificationCode(
            String email,
            String code,
            int expiryMinutes) {

        if (serviceId.isBlank()
                || templateId.isBlank()
                || publicKey.isBlank()
                || privateKey.isBlank()) {

            throw new IllegalArgumentException(
                    "Email verification is not configured. Set " +
                    "EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, " +
                    "EMAILJS_PUBLIC_KEY, and EMAILJS_PRIVATE_KEY."
            );
        }

        Map<String, Object> payload = Map.of(
                "service_id", serviceId,
                "template_id", templateId,
                "user_id", publicKey,
                "accessToken", privateKey,
                "template_params", Map.of(
                        "to_email", email,
                        "otp", code,
                        "otp_expiry_minutes", expiryMinutes,
                        "app_name", "KisanAI"
                )
        );

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);

        restTemplate.postForEntity(
                EMAILJS_SEND_URL,
                new HttpEntity<>(payload, headers),
                String.class
        );
    }
}