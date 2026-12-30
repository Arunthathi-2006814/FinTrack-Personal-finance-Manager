package com.fintrack.backend.entity;

import jakarta.persistence.*;

@Entity
@Table(name = "savings_goals")
public class SavingsGoal {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String name;

    private Double target;

    private Double saved;

    public SavingsGoal() {
    }

    public SavingsGoal(String name, Double target, Double saved) {
        this.name = name;
        this.target = target;
        this.saved = saved;
    }

    public Long getId() {
        return id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public Double getTarget() {
        return target;
    }

    public void setTarget(Double target) {
        this.target = target;
    }

    public Double getSaved() {
        return saved;
    }

    public void setSaved(Double saved) {
        this.saved = saved;
    }
}