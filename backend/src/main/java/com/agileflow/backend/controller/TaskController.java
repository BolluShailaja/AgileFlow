
package com.agileflow.backend.controller;

import com.agileflow.backend.Task;
import com.agileflow.backend.UserStory;
import com.agileflow.backend.repository.TaskRepository;
import com.agileflow.backend.repository.UserStoryRepository;
import com.agileflow.backend.service.NotificationService;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "http://localhost:5173")
public class TaskController {

    private final TaskRepository taskRepository;
    private final UserStoryRepository storyRepository;
    private final NotificationService notificationService;

    public TaskController(TaskRepository taskRepository,
                          UserStoryRepository storyRepository,
                          NotificationService notificationService) {
        this.taskRepository = taskRepository;
        this.storyRepository = storyRepository;
        this.notificationService = notificationService;
    }

    @GetMapping("/stories/{storyId}/tasks")
    public List<Task> getTasks(@PathVariable Long storyId) {
        return taskRepository.findByUserStoryId(storyId);
    }

    @PostMapping("/stories/{storyId}/tasks")
    @ResponseStatus(HttpStatus.CREATED)
    public Task createTask(@PathVariable Long storyId,
                           @RequestBody Task task) {

        UserStory story = storyRepository.findById(storyId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "User story not found"));

        task.setUserStory(story);

        Task savedTask = taskRepository.save(task);

        notificationService.sendTaskNotification(
                savedTask.getTitle(),
                savedTask.getAssignedTo()
        );

        return savedTask;
    }

    @PutMapping("/tasks/{id}")
    public Task updateTask(@PathVariable Long id,
                           @RequestBody Task updatedTask) {

        Task task = taskRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Task not found"));

        task.setTitle(updatedTask.getTitle());
        task.setDescription(updatedTask.getDescription());
        task.setStatus(updatedTask.getStatus());
        task.setAssignedTo(updatedTask.getAssignedTo());
        task.setDueDate(updatedTask.getDueDate());

        return taskRepository.save(task);
    }

    @DeleteMapping("/tasks/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteTask(@PathVariable Long id) {

        if (!taskRepository.existsById(id)) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND, "Task not found");
        }

        taskRepository.deleteById(id);
    }
}
