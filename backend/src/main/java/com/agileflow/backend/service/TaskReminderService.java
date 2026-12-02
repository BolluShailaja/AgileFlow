
package com.agileflow.backend.service;

import com.agileflow.backend.Task;
import com.agileflow.backend.repository.TaskRepository;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class TaskReminderService {

    private final TaskRepository taskRepository;

    public TaskReminderService(TaskRepository taskRepository) {
        this.taskRepository = taskRepository;
    }

    @Scheduled(fixedRate = 60000)
    public void checkUpcomingTasks() {

        LocalDateTime now = LocalDateTime.now();
        LocalDateTime nextDay = now.plusDays(1);

        List<Task> tasks = taskRepository.findAll();

        for (Task task : tasks) {
            if (task.getDueDate() != null
                    && !task.getDueDate().isBefore(now)
                    && !task.getDueDate().isAfter(nextDay)
                    && !"DONE".equalsIgnoreCase(task.getStatus())) {

                System.out.println(
                        "TASK REMINDER: " + task.getTitle()
                                + " is due within 24 hours!"
                );
            }
        }
    }
}
