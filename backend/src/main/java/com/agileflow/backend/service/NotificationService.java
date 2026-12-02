
package com.agileflow.backend.service;

import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

@Service
public class NotificationService {

    @Async
    public void sendTaskNotification(String taskTitle, String assignedTo) {

        try {
            System.out.println("Background notification started...");

            Thread.sleep(3000);

            System.out.println("================================");
            System.out.println("TASK NOTIFICATION");
            System.out.println("Task: " + taskTitle);
            System.out.println("Assigned to: " + assignedTo);
            System.out.println("Notification sent successfully!");
            System.out.println("================================");

        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            System.err.println("Notification interrupted: " + e.getMessage());
        }
    }
}
