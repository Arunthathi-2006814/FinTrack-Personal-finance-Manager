package com.fintrack.backend.controller;

import com.fintrack.backend.entity.Subscription;
import com.fintrack.backend.repository.SubscriptionRepository;

import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/subscriptions")
@CrossOrigin(origins = "*")
public class SubscriptionController {

    private final SubscriptionRepository subscriptionRepository;

    public SubscriptionController(SubscriptionRepository subscriptionRepository) {
        this.subscriptionRepository = subscriptionRepository;
    }

    @PostMapping
    public Subscription addSubscription(@RequestBody Subscription subscription) {
        return subscriptionRepository.save(subscription);
    }

    @GetMapping
    public List<Subscription> getAllSubscriptions() {
        return subscriptionRepository.findAll();
    }

    @PutMapping("/{id}")
    public Subscription updateSubscription(
            @PathVariable Long id,
            @RequestBody Subscription updatedSubscription) {

        Subscription subscription = subscriptionRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Subscription not found"));

        subscription.setName(updatedSubscription.getName());
        subscription.setAmount(updatedSubscription.getAmount());
        subscription.setCycle(updatedSubscription.getCycle());
        subscription.setDate(updatedSubscription.getDate());

        return subscriptionRepository.save(subscription);
    }

    @DeleteMapping("/{id}")
    public String deleteSubscription(@PathVariable Long id) {
        subscriptionRepository.deleteById(id);
        return "Subscription deleted successfully!";
    }
}