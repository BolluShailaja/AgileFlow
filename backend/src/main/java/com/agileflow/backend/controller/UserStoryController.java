
package com.agileflow.backend.controller;

import com.agileflow.backend.Project;
import com.agileflow.backend.UserStory;
import com.agileflow.backend.repository.ProjectRepository;
import com.agileflow.backend.repository.UserStoryRepository;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "http://localhost:5173")
public class UserStoryController {

    private final UserStoryRepository storyRepository;
    private final ProjectRepository projectRepository;

    public UserStoryController(UserStoryRepository storyRepository,
                               ProjectRepository projectRepository) {
        this.storyRepository = storyRepository;
        this.projectRepository = projectRepository;
    }

    // Get all stories for a project
    @GetMapping("/projects/{projectId}/stories")
    public List<UserStory> getStories(@PathVariable Long projectId) {
        return storyRepository.findByProjectId(projectId);
    }

    // Create a story under a project
    @PostMapping("/projects/{projectId}/stories")
    @ResponseStatus(HttpStatus.CREATED)
    public UserStory createStory(@PathVariable Long projectId,
                                 @RequestBody UserStory story) {
        Project project = projectRepository.findById(projectId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "com.agileflow.backend.Project not found"));

        story.setProject(project);
        return storyRepository.save(story);
    }

    // Update a story
    @PutMapping("/stories/{id}")
    public UserStory updateStory(@PathVariable Long id,
                                 @RequestBody UserStory updatedStory) {
        UserStory story = storyRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "User story not found"));

        story.setTitle(updatedStory.getTitle());
        story.setDescription(updatedStory.getDescription());
        story.setStatus(updatedStory.getStatus());
        story.setPriority(updatedStory.getPriority());

        return storyRepository.save(story);
    }

    // Delete a story
    @DeleteMapping("/stories/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteStory(@PathVariable Long id) {
        if (!storyRepository.existsById(id)) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND, "User story not found");
        }
        storyRepository.deleteById(id);
    }
}
