
package com.agileflow.backend.repository;

import com.agileflow.backend.Task;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface TaskRepository extends JpaRepository<Task, Long> {

    List<Task> findByUserStoryId(Long userStoryId);
}
