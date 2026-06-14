package com.farmerquery.dto;

public class AuthResponse {
    private String token;
    private String type = "Bearer";
    private Long farmerId;
    private String name;
    private String mobile;
    private String preferredLanguage;
    private String role;

    public AuthResponse() {}

    public AuthResponse(String token, Long farmerId, String name, String mobile, String preferredLanguage, String role) {
        this.token = token;
        this.farmerId = farmerId;
        this.name = name;
        this.mobile = mobile;
        this.preferredLanguage = preferredLanguage;
        this.role = role;
    }

    public String getToken() { return token; }
    public void setToken(String token) { this.token = token; }
    public String getType() { return type; }
    public void setType(String type) { this.type = type; }
    public Long getFarmerId() { return farmerId; }
    public void setFarmerId(Long farmerId) { this.farmerId = farmerId; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getMobile() { return mobile; }
    public void setMobile(String mobile) { this.mobile = mobile; }
    public String getPreferredLanguage() { return preferredLanguage; }
    public void setPreferredLanguage(String preferredLanguage) { this.preferredLanguage = preferredLanguage; }
    public String getRole() { return role; }
    public void setRole(String role) { this.role = role; }
}
