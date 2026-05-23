package com.ecommerce.service;

import com.ecommerce.exception.PaymentException;
import com.ecommerce.exception.ResourceNotFoundException;
import com.ecommerce.repository.OrderRepository;
import com.stripe.Stripe;
import com.stripe.exception.StripeException;
import com.stripe.model.PaymentIntent;
import com.stripe.model.Refund;
import com.stripe.param.PaymentIntentCreateParams;
import com.stripe.param.RefundCreateParams;
import jakarta.annotation.PostConstruct;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.Map;

@Slf4j
@Service
@RequiredArgsConstructor
public class PaymentService {

    private final OrderRepository orderRepository;
    private final OrderService orderService;

    @Value("${stripe.secret-key}")
    private String stripeSecretKey;

    @PostConstruct
    public void init() {
        Stripe.apiKey = stripeSecretKey;
    }

    public record PaymentIntentResponse(String clientSecret, String paymentIntentId, long amount) {}

    public PaymentIntentResponse createPaymentIntent(String orderNumber, String currency) {
        var order = orderRepository.findByOrderNumber(orderNumber)
            .orElseThrow(() -> new ResourceNotFoundException("Order not found: " + orderNumber));

        try {
            long amountInSmallestUnit = order.getTotalAmount()
                .multiply(BigDecimal.valueOf(100)).longValue();

            PaymentIntentCreateParams params = PaymentIntentCreateParams.builder()
                .setAmount(amountInSmallestUnit)
                .setCurrency(currency.toLowerCase())
                .putMetadata("orderNumber", orderNumber)
                .putMetadata("userId", order.getUser().getId().toString())
                .addPaymentMethodType("card")
                .build();

            PaymentIntent intent = PaymentIntent.create(params);
            log.info("PaymentIntent created for order: {}", orderNumber);

            return new PaymentIntentResponse(intent.getClientSecret(), intent.getId(), amountInSmallestUnit);
        } catch (StripeException e) {
            log.error("Stripe payment intent creation failed: {}", e.getMessage());
            throw new PaymentException("Failed to initiate payment: " + e.getMessage(), e);
        }
    }

    public void confirmPayment(String paymentIntentId) {
        try {
            PaymentIntent intent = PaymentIntent.retrieve(paymentIntentId);
            if ("succeeded".equals(intent.getStatus())) {
                String orderNumber = intent.getMetadata().get("orderNumber");
                orderService.markOrderPaid(paymentIntentId, orderNumber);
                log.info("Payment confirmed for order: {}", orderNumber);
            } else {
                throw new PaymentException("Payment not yet completed. Status: " + intent.getStatus());
            }
        } catch (StripeException e) {
            throw new PaymentException("Payment verification failed: " + e.getMessage(), e);
        }
    }

    public String processRefund(String paymentIntentId, BigDecimal amount) {
        try {
            RefundCreateParams.Builder paramsBuilder = RefundCreateParams.builder()
                .setPaymentIntent(paymentIntentId);

            if (amount != null) {
                paramsBuilder.setAmount(amount.multiply(BigDecimal.valueOf(100)).longValue());
            }

            Refund refund = Refund.create(paramsBuilder.build());
            log.info("Refund processed: {}", refund.getId());
            return refund.getId();
        } catch (StripeException e) {
            throw new PaymentException("Refund failed: " + e.getMessage(), e);
        }
    }

    public void handleWebhook(String payload, String sigHeader) {
        // Webhook signature verification and event handling
        log.info("Stripe webhook received");
        // In production: verify signature with stripe.webhookSecret and handle events
    }
}
