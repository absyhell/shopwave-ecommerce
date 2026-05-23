package com.ecommerce.controller;

import com.ecommerce.dto.response.ApiResponse;
import com.ecommerce.service.PaymentService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/v1/payments")
@RequiredArgsConstructor
@Tag(name = "Payments", description = "Stripe payment processing")
public class PaymentController {

    private final PaymentService paymentService;

    @PostMapping("/create-intent")
    @SecurityRequirement(name = "bearerAuth")
    @Operation(summary = "Create Stripe PaymentIntent for an order")
    public ResponseEntity<ApiResponse<Map<String, Object>>> createPaymentIntent(
        @RequestParam String orderNumber,
        @RequestParam(defaultValue = "inr") String currency
    ) {
        PaymentService.PaymentIntentResponse result = paymentService.createPaymentIntent(orderNumber, currency);
        return ResponseEntity.ok(ApiResponse.success(Map.of(
            "clientSecret", result.clientSecret(),
            "paymentIntentId", result.paymentIntentId(),
            "amount", result.amount()
        ), "Payment intent created"));
    }

    @PostMapping("/confirm/{paymentIntentId}")
    @SecurityRequirement(name = "bearerAuth")
    @Operation(summary = "Confirm payment was completed successfully")
    public ResponseEntity<ApiResponse<Void>> confirmPayment(@PathVariable String paymentIntentId) {
        paymentService.confirmPayment(paymentIntentId);
        return ResponseEntity.ok(ApiResponse.success("Payment confirmed successfully"));
    }

    @PostMapping("/webhook")
    @Operation(summary = "Stripe webhook endpoint (public, verified by signature)")
    public ResponseEntity<String> handleWebhook(
        @RequestBody String payload,
        @RequestHeader("Stripe-Signature") String sigHeader
    ) {
        paymentService.handleWebhook(payload, sigHeader);
        return ResponseEntity.ok("Webhook received");
    }
}
