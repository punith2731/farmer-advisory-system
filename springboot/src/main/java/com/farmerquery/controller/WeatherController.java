package com.farmerquery.controller;

import com.farmerquery.service.PythonProxyService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/weather")
public class WeatherController {

    private final PythonProxyService pythonProxyService;

    public WeatherController(PythonProxyService pythonProxyService) {
        this.pythonProxyService = pythonProxyService;
    }

    @PostMapping
    public ResponseEntity<Map<?, ?>> getWeather(@RequestBody Map<String, Object> request) {
        return ResponseEntity.ok(pythonProxyService.weather(request));
    }
}
