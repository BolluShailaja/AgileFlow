
package com.agileflow.backend.repository;

import com.agileflow.backend.Project;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ProjectRepository extends JpaRepository<Project, Long> {
}
