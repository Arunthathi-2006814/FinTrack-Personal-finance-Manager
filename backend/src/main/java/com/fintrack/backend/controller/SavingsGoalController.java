package com.fintrack.backend.controller;

import com.fintrack.backend.entity.SavingsGoal;
import com.fintrack.backend.repository.SavingsGoalRepository;

import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/savings-goals")
@CrossOrigin(origins = "*")
public class SavingsGoalController {

    private final SavingsGoalRepository savingsGoalRepository;

    public SavingsGoalController(SavingsGoalRepository savingsGoalRepository) {
        this.savingsGoalRepository = savingsGoalRepository;
    }

    @PostMapping
    public SavingsGoal addSavingsGoal(@RequestBody SavingsGoal goal) {
        return savingsGoalRepository.save(goal);
    }

    @GetMapping
    public List<SavingsGoal> getAllSavingsGoals() {
        return savingsGoalRepository.findAll();
    }

    @PutMapping("/{id}")
    public SavingsGoal updateSavingsGoal(
            @PathVariable Long id,
            @RequestBody SavingsGoal updatedGoal) {

        SavingsGoal goal = savingsGoalRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Savings goal not found"));

        goal.setName(updatedGoal.getName());
        goal.setTarget(updatedGoal.getTarget());
        goal.setSaved(updatedGoal.getSaved());

        return savingsGoalRepository.save(goal);
    }

    @DeleteMapping("/{id}")
    public String deleteSavingsGoal(@PathVariable Long id) {
        savingsGoalRepository.deleteById(id);
        return "Savings goal deleted successfully!";
    }
}