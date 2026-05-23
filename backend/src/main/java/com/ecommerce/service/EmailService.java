package com.ecommerce.service;

import com.ecommerce.entity.Order;
import com.ecommerce.entity.OrderItem;
import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

@Slf4j
@Service
@RequiredArgsConstructor
public class EmailService {

    private final JavaMailSender mailSender;

    @Value("${spring.mail.username}")
    private String fromEmail;

    @Value("${app.frontend-url}")
    private String frontendUrl;

    @Async
    public void sendOrderConfirmation(String to, String firstName, Order order) {
        try {
            String subject = "Order Confirmed! #" + order.getOrderNumber();
            String content = buildOrderConfirmationEmail(firstName, order);
            sendHtmlEmail(to, subject, content);
            log.info("Order confirmation email sent to: {}", to);
        } catch (Exception e) {
            log.error("Failed to send order confirmation to {}: {}", to, e.getMessage());
        }
    }

    @Async
    public void sendWelcomeEmail(String to, String firstName) {
        try {
            String subject = "Welcome to ShopWave! 🎉";
            String content = buildWelcomeEmail(firstName);
            sendHtmlEmail(to, subject, content);
        } catch (Exception e) {
            log.error("Failed to send welcome email to {}: {}", to, e.getMessage());
        }
    }

    @Async
    public void sendPasswordResetEmail(String to, String firstName, String resetToken) {
        try {
            String subject = "Reset Your ShopWave Password";
            String resetUrl = frontendUrl + "/reset-password?token=" + resetToken;
            String content = buildPasswordResetEmail(firstName, resetUrl);
            sendHtmlEmail(to, subject, content);
        } catch (Exception e) {
            log.error("Failed to send password reset email to {}: {}", to, e.getMessage());
        }
    }

    @Async
    public void sendShippingNotification(String to, String firstName, String orderNumber, String trackingNumber) {
        try {
            String subject = "Your Order Has Shipped! 📦 #" + orderNumber;
            String content = buildShippingEmail(firstName, orderNumber, trackingNumber);
            sendHtmlEmail(to, subject, content);
        } catch (Exception e) {
            log.error("Failed to send shipping notification to {}: {}", to, e.getMessage());
        }
    }

    private void sendHtmlEmail(String to, String subject, String htmlContent) throws MessagingException {
        MimeMessage message = mailSender.createMimeMessage();
        MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
        helper.setFrom(fromEmail, "ShopWave");
        helper.setTo(to);
        helper.setSubject(subject);
        helper.setText(htmlContent, true);
        mailSender.send(message);
    }

    private String buildOrderConfirmationEmail(String firstName, Order order) {
        StringBuilder itemsHtml = new StringBuilder();
        for (OrderItem item : order.getItems()) {
            itemsHtml.append("""
                <tr>
                  <td style="padding:12px;border-bottom:1px solid #f0f0f0;">
                    <strong>%s</strong><br><small>Qty: %d</small>
                  </td>
                  <td style="padding:12px;border-bottom:1px solid #f0f0f0;text-align:right;">
                    ₹%.2f
                  </td>
                </tr>
                """.formatted(item.getProductName(), item.getQuantity(), item.getTotalPrice()));
        }

        return """
            <!DOCTYPE html><html><head><meta charset="UTF-8"></head>
            <body style="font-family:Arial,sans-serif;background:#f5f5f5;margin:0;padding:0;">
              <div style="max-width:600px;margin:40px auto;background:#fff;border-radius:12px;overflow:hidden;box-shadow:0 4px 20px rgba(0,0,0,0.1);">
                <div style="background:linear-gradient(135deg,#1a1a2e,#16213e);padding:40px;text-align:center;">
                  <h1 style="color:#e94560;margin:0;font-size:28px;">ShopWave</h1>
                  <p style="color:#a0aec0;margin:8px 0 0;">Order Confirmed ✅</p>
                </div>
                <div style="padding:40px;">
                  <h2 style="color:#1a1a2e;">Hi %s,</h2>
                  <p style="color:#4a5568;">Your order has been confirmed and is being processed.</p>
                  <div style="background:#f7fafc;border-radius:8px;padding:20px;margin:24px 0;">
                    <p style="margin:0;color:#718096;font-size:14px;">Order Number</p>
                    <p style="margin:4px 0 0;font-size:20px;font-weight:bold;color:#1a1a2e;">#%s</p>
                  </div>
                  <table style="width:100%%;border-collapse:collapse;">
                    %s
                    <tr>
                      <td style="padding:12px;font-weight:bold;">Total</td>
                      <td style="padding:12px;text-align:right;font-weight:bold;color:#e94560;font-size:18px;">₹%.2f</td>
                    </tr>
                  </table>
                  <div style="text-align:center;margin:32px 0;">
                    <a href="%s/orders/%s" style="background:#e94560;color:#fff;padding:14px 32px;border-radius:8px;text-decoration:none;font-weight:bold;">Track Order</a>
                  </div>
                </div>
                <div style="background:#f7fafc;padding:24px;text-align:center;">
                  <p style="color:#718096;font-size:12px;">© 2024 ShopWave. All rights reserved.</p>
                </div>
              </div>
            </body></html>
            """.formatted(firstName, order.getOrderNumber(), itemsHtml.toString(),
                order.getTotalAmount(), frontendUrl, order.getOrderNumber());
    }

    private String buildWelcomeEmail(String firstName) {
        return """
            <!DOCTYPE html><html><body style="font-family:Arial,sans-serif;background:#f5f5f5;margin:0;">
              <div style="max-width:600px;margin:40px auto;background:#fff;border-radius:12px;overflow:hidden;">
                <div style="background:linear-gradient(135deg,#1a1a2e,#16213e);padding:40px;text-align:center;">
                  <h1 style="color:#e94560;margin:0;">ShopWave</h1>
                </div>
                <div style="padding:40px;">
                  <h2>Welcome, %s! 🎉</h2>
                  <p>Your account has been created successfully. Start exploring thousands of products.</p>
                  <div style="text-align:center;margin:32px 0;">
                    <a href="%s" style="background:#e94560;color:#fff;padding:14px 32px;border-radius:8px;text-decoration:none;font-weight:bold;">Start Shopping</a>
                  </div>
                </div>
              </div>
            </body></html>
            """.formatted(firstName, frontendUrl);
    }

    private String buildPasswordResetEmail(String firstName, String resetUrl) {
        return """
            <!DOCTYPE html><html><body style="font-family:Arial,sans-serif;background:#f5f5f5;margin:0;">
              <div style="max-width:600px;margin:40px auto;background:#fff;border-radius:12px;overflow:hidden;">
                <div style="background:linear-gradient(135deg,#1a1a2e,#16213e);padding:40px;text-align:center;">
                  <h1 style="color:#e94560;margin:0;">ShopWave</h1>
                </div>
                <div style="padding:40px;">
                  <h2>Reset Password</h2>
                  <p>Hi %s, click the button below to reset your password. This link expires in 1 hour.</p>
                  <div style="text-align:center;margin:32px 0;">
                    <a href="%s" style="background:#e94560;color:#fff;padding:14px 32px;border-radius:8px;text-decoration:none;font-weight:bold;">Reset Password</a>
                  </div>
                  <p style="color:#718096;font-size:13px;">If you didn't request this, please ignore this email.</p>
                </div>
              </div>
            </body></html>
            """.formatted(firstName, resetUrl);
    }

    private String buildShippingEmail(String firstName, String orderNumber, String trackingNumber) {
        return """
            <!DOCTYPE html><html><body style="font-family:Arial,sans-serif;background:#f5f5f5;margin:0;">
              <div style="max-width:600px;margin:40px auto;background:#fff;border-radius:12px;overflow:hidden;">
                <div style="background:linear-gradient(135deg,#1a1a2e,#16213e);padding:40px;text-align:center;">
                  <h1 style="color:#e94560;margin:0;">ShopWave</h1>
                  <p style="color:#a0aec0;">Your order is on the way! 📦</p>
                </div>
                <div style="padding:40px;">
                  <h2>Hi %s,</h2>
                  <p>Order <strong>#%s</strong> has been shipped.</p>
                  <div style="background:#f7fafc;border-radius:8px;padding:20px;margin:24px 0;">
                    <p style="margin:0;color:#718096;">Tracking Number</p>
                    <p style="margin:4px 0 0;font-size:18px;font-weight:bold;color:#1a1a2e;">%s</p>
                  </div>
                  <div style="text-align:center;margin:32px 0;">
                    <a href="%s/orders/%s" style="background:#e94560;color:#fff;padding:14px 32px;border-radius:8px;text-decoration:none;font-weight:bold;">Track Package</a>
                  </div>
                </div>
              </div>
            </body></html>
            """.formatted(firstName, orderNumber, trackingNumber, frontendUrl, orderNumber);
    }
}
