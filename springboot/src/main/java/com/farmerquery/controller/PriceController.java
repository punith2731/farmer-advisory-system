package com.farmerquery.controller;

import com.farmerquery.service.PythonProxyService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/prices")
public class PriceController {

    private final PythonProxyService pythonProxyService;

    public PriceController(PythonProxyService pythonProxyService) {
        this.pythonProxyService = pythonProxyService;
    }

    @PostMapping
    public ResponseEntity<Map<?, ?>> getPrices(@RequestBody Map<String, Object> request) {
        return ResponseEntity.ok(pythonProxyService.prices(request));
    }
}
