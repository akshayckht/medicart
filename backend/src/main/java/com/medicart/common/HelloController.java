package com.medicart.common;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1")
public class HelloController {

    record HelloResponse(String message){}

    @GetMapping("/hello")
    public ResponseEntity<HelloResponse> hello(){

        return ResponseEntity.ok(new HelloResponse("Hello from medicart"));
    }
}
