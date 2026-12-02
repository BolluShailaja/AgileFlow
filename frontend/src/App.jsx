
import { useEffect, useState } from "react";
import "./App.css";

const API = "http://localhost:8080/api";

const STATUSES = ["TO_DO", "IN_PROGRESS", "DONE"];

const EMPTY_TASK = {
  title: "",
  description: "",
  status: "TO_DO",
  assignedTo: "",
  dueDate: ""
};

function dateForInput(value) {
  return value ? String(value).slice(0, 10) : "";
}

function formatDate(value) {
  if (!value) return "Not set";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Not set";

  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric"
  });
}

function App() {
  const [projects, setProjects] = useState([]);
  const [stories, setStories] = useState([]);
  const [tasks, setTasks] = useState([]);

  const [analytics, setAnalytics] = useState({
    totalProjects: 0,
    totalStories: 0,
    totalTasks: 0,
    completedTasks: 0
  });

  const [overviewType, setOverviewType] = useState("");
  const [overviewItems, setOverviewItems] = useState([]);

  const [projectId, setProjectId] = useState(null);
  const [storyId, setStoryId] = useState(null);
  const [message, setMessage] = useState("");

  const [activeView, setActiveView] = useState("list");
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [assigneeFilter, setAssigneeFilter] = useState("ALL");

  const [selectedTask, setSelectedTask] = useState(null);
  const [editTaskForm, setEditTaskForm] = useState(EMPTY_TASK);

  const [activity, setActivity] = useState([]);

  const [calendarDate, setCalendarDate] = useState(
      new Date(new Date().getFullYear(), new Date().getMonth(), 1)
  );

  const [projectForm, setProjectForm] = useState({
    name: "",
    description: "",
    status: "ACTIVE"
  });

  const [storyForm, setStoryForm] = useState({
    title: "",
    description: "",
    status: "TO_DO",
    priority: "MEDIUM"
  });

  const [taskForm, setTaskForm] = useState(EMPTY_TASK);

  async function request(url, options = {}) {
    const response = await fetch(API + url, {
      headers: { "Content-Type": "application/json" },
      ...options
    });

    if (!response.ok) {
      throw new Error(`Request failed: ${response.status}`);
    }

    if (response.status === 204) return null;

    return response.json();
  }

  function addActivity(action, taskTitle) {
    setActivity(previous => [
      {
        id: `${Date.now()}-${Math.random()}`,
        action,
        taskTitle,
        time: new Date()
      },
      ...previous
    ]);
  }

  async function loadProjects() {
    try {
      setProjects(await request("/projects"));
    } catch {
      setMessage("Could not load projects. Check that the backend is running.");
    }
  }

  async function loadStories(id) {
    setProjectId(id);
    setStoryId(null);
    setTasks([]);

    try {
      setStories(await request(`/projects/${id}/stories`));
    } catch {
      setMessage("Could not load user stories.");
    }
  }

  async function loadTasks(id) {
    setStoryId(id);

    try {
      setTasks(await request(`/stories/${id}/tasks`));
    } catch {
      setMessage("Could not load tasks.");
    }
  }

  async function loadAnalytics() {
    try {
      const projectData = await request("/projects");

      const storyGroups = await Promise.all(
          projectData.map(project =>
              request(`/projects/${project.id}/stories`)
          )
      );

      const allStories = storyGroups.flat();

      const taskGroups = await Promise.all(
          allStories.map(story =>
              request(`/stories/${story.id}/tasks`)
          )
      );

      const allTaskItems = taskGroups.flat();

      setAnalytics({
        totalProjects: projectData.length,
        totalStories: allStories.length,
        totalTasks: allTaskItems.length,
        completedTasks: allTaskItems.filter(
            task => task.status === "DONE"
        ).length
      });
    } catch (error) {
      console.error("Analytics loading failed:", error);
    }
  }

  async function showOverview(type) {
    try {
      const projectData = await request("/projects");

      const storyGroups = await Promise.all(
          projectData.map(project =>
              request(`/projects/${project.id}/stories`)
          )
      );

      const allStories = storyGroups.flat();

      const taskGroups = await Promise.all(
          allStories.map(story =>
              request(`/stories/${story.id}/tasks`)
          )
      );

      const allTaskItems = taskGroups.flat();

      if (type === "projects") {
        setOverviewItems(projectData);
      } else if (type === "stories") {
        setOverviewItems(allStories);
      } else if (type === "tasks") {
        setOverviewItems(allTaskItems);
      } else if (type === "completed") {
        setOverviewItems(
            allTaskItems.filter(task => task.status === "DONE")
        );
      }

      setOverviewType(type);
    } catch {
      setMessage("Could not load dashboard details.");
    }
  }

  useEffect(() => {
    loadProjects();
    loadAnalytics();
  }, []);

  async function createProject(event) {
    event.preventDefault();

    try {
      await request("/projects", {
        method: "POST",
        body: JSON.stringify(projectForm)
      });

      setProjectForm({
        name: "",
        description: "",
        status: "ACTIVE"
      });

      setMessage("Project created successfully.");
      await loadProjects();
      loadAnalytics();
    } catch {
      setMessage("Could not create project.");
    }
  }

  async function createStory(event) {
    event.preventDefault();

    try {
      await request(`/projects/${projectId}/stories`, {
        method: "POST",
        body: JSON.stringify(storyForm)
      });

      setStoryForm({
        title: "",
        description: "",
        status: "TO_DO",
        priority: "MEDIUM"
      });

      setMessage("User story created successfully.");
      await loadStories(projectId);
      loadAnalytics();
    } catch {
      setMessage("Could not create user story.");
    }
  }

  async function createTask(event) {
    event.preventDefault();

    try {
      const newTask = await request(`/stories/${storyId}/tasks`, {
        method: "POST",
        body: JSON.stringify({
          ...taskForm,
          dueDate: taskForm.dueDate
              ? `${taskForm.dueDate}T00:00:00`
              : null
        })
      });

      setTaskForm(EMPTY_TASK);
      setMessage("Task created successfully.");
      addActivity("created", newTask?.title || taskForm.title);

      await loadTasks(storyId);
      loadAnalytics();
    } catch {
      setMessage("Could not create task.");
    }
  }

  async function editProject(project) {
    const name = window.prompt("Enter project name:", project.name);
    if (name === null || !name.trim()) return;

    const description = window.prompt(
        "Enter project description:",
        project.description || ""
    );

    if (description === null) return;

    try {
      await request(`/projects/${project.id}`, {
        method: "PUT",
        body: JSON.stringify({
          name: name.trim(),
          description,
          status: project.status
        })
      });

      setMessage("Project updated successfully.");
      loadProjects();
    } catch {
      setMessage("Could not update project.");
    }
  }

  async function deleteProject(id) {
    if (!window.confirm("Delete this project?")) return;

    try {
      await request(`/projects/${id}`, { method: "DELETE" });

      if (projectId === id) {
        setProjectId(null);
        setStoryId(null);
        setStories([]);
        setTasks([]);
      }

      setMessage("Project deleted.");
      loadProjects();
      loadAnalytics();
    } catch {
      setMessage("Could not delete project.");
    }
  }

  async function deleteStory(id) {
    if (!window.confirm("Delete this user story?")) return;

    try {
      await request(`/stories/${id}`, { method: "DELETE" });

      if (storyId === id) {
        setStoryId(null);
        setTasks([]);
      }

      setMessage("User story deleted.");
      loadStories(projectId);
      loadAnalytics();
    } catch {
      setMessage("Could not delete user story.");
    }
  }

  async function deleteTask(id) {
    const task = tasks.find(item => item.id === id);

    if (!window.confirm("Delete this task?")) return;

    try {
      await request(`/tasks/${id}`, { method: "DELETE" });

      if (task) addActivity("deleted", task.title);

      setSelectedTask(null);
      setMessage("Task deleted.");

      await loadTasks(storyId);
      loadAnalytics();
    } catch {
      setMessage("Could not delete task.");
    }
  }

  function openTaskDetails(task) {
    setSelectedTask(task);

    setEditTaskForm({
      title: task.title || "",
      description: task.description || "",
      status: task.status || "TO_DO",
      assignedTo: task.assignedTo || "",
      dueDate: dateForInput(task.dueDate)
    });
  }

  async function saveTaskDetails(event) {
    event.preventDefault();

    if (!selectedTask) return;

    try {
      await request(`/tasks/${selectedTask.id}`, {
        method: "PUT",
        body: JSON.stringify({
          title: editTaskForm.title,
          description: editTaskForm.description,
          status: editTaskForm.status,
          assignedTo: editTaskForm.assignedTo,
          dueDate: editTaskForm.dueDate
              ? `${editTaskForm.dueDate}T00:00:00`
              : null
        })
      });

      addActivity("updated", editTaskForm.title);
      setSelectedTask(null);
      setMessage("Task updated successfully.");

      await loadTasks(storyId);
      loadAnalytics();
    } catch {
      setMessage("Could not update task.");
    }
  }

  async function updateTaskStatus(task, newStatus) {
    if (task.status === newStatus) return;

    try {
      await request(`/tasks/${task.id}`, {
        method: "PUT",
        body: JSON.stringify({
          title: task.title,
          description: task.description,
          status: newStatus,
          assignedTo: task.assignedTo || "",
          dueDate: task.dueDate || null
        })
      });

      addActivity(`moved to ${newStatus.replace("_", " ")}`, task.title);
      setMessage(`Task moved to ${newStatus.replace("_", " ")}.`);

      await loadTasks(storyId);
      loadAnalytics();
    } catch {
      setMessage("Could not update task status.");
    }
  }

  const filteredTasks = tasks.filter(task => {
    const search = searchTerm.toLowerCase();

    const matchesSearch =
        (task.title || "").toLowerCase().includes(search) ||
        (task.description || "").toLowerCase().includes(search) ||
        (task.assignedTo || "").toLowerCase().includes(search);

    const matchesStatus =
        statusFilter === "ALL" || task.status === statusFilter;

    const matchesAssignee =
        assigneeFilter === "ALL" ||
        (task.assignedTo || "Unassigned") === assigneeFilter;

    return matchesSearch && matchesStatus && matchesAssignee;
  });

  const assignees = [
    ...new Set(
        tasks.map(task => task.assignedTo || "Unassigned")
    )
  ];

  const tasksForCalendar = filteredTasks.filter(task => task.dueDate);

  const calendarYear = calendarDate.getFullYear();
  const calendarMonth = calendarDate.getMonth();

  const firstDay = new Date(calendarYear, calendarMonth, 1).getDay();
  const daysInMonth = new Date(calendarYear, calendarMonth + 1, 0).getDate();

  const calendarCells = [
    ...Array(firstDay).fill(null),
    ...Array.from({ length: daysInMonth }, (_, index) => index + 1)
  ];

  function tasksOnDay(day) {
    const target = `${calendarYear}-${String(calendarMonth + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;

    return tasksForCalendar.filter(
        task => dateForInput(task.dueDate) === target
    );
  }

  function changeCalendarMonth(amount) {
    setCalendarDate(
        new Date(calendarYear, calendarMonth + amount, 1)
    );
  }

  return (
      <div className="app">
        <header className="topbar">
          <div className="brand">
            <span className="brand-icon">A</span>
            AgileFlow
          </div>
          <span className="top-caption">Team project management</span>
        </header>

        <main className="container">
          <section className="welcome">
            <div>
              <p className="eyebrow">WORKSPACE</p>
              <h1 className="hero-title">
                <span>Plan.</span>{" "}
                <span>Track.</span>{" "}
                <span>Deliver.</span>
              </h1>
              <p>Organize projects, user stories and tasks in one place.</p>
            </div>
            <div className="welcome-mark">AF</div>
          </section>

          <section className="analytics-section">
            <div className="analytics-heading">
              <div>
                <p className="eyebrow">YOUR WORKSPACE</p>
                <h2>Project Overview</h2>
              </div>
              <button className="refresh-button" onClick={loadAnalytics}>
                ↻ Refresh
              </button>
            </div>

            <div className="analytics-grid">
              <button
                  className="stat-card projects-card clickable-stat"
                  onClick={() => showOverview("projects")}
                  type="button"
              >
                <div className="stat-icon">📁</div>
                <p>Total Projects</p>
                <h2>{analytics.totalProjects}</h2>
                <small>Projects in your workspace</small>
              </button>

              <button
                  className="stat-card stories-card clickable-stat"
                  onClick={() => showOverview("stories")}
                  type="button"
              >
                <div className="stat-icon">📖</div>
                <p>User Stories</p>
                <h2>{analytics.totalStories}</h2>
                <small>Stories across all projects</small>
              </button>

              <button
                  className="stat-card tasks-card clickable-stat"
                  onClick={() => showOverview("tasks")}
                  type="button"
              >
                <div className="stat-icon">📋</div>
                <p>Total Tasks</p>
                <h2>{analytics.totalTasks}</h2>
                <small>Tasks across all stories</small>
              </button>

              <button
                  className="stat-card completed-card clickable-stat"
                  onClick={() => showOverview("completed")}
                  type="button"
              >
                <div className="stat-icon">✓</div>
                <p>Completed Tasks</p>
                <h2>{analytics.completedTasks}</h2>
                <small>Successfully completed</small>
              </button>
            </div>

            {overviewType && (
                <section className="all-tasks-panel">
                  <div className="analytics-heading">
                    <h2>
                      {overviewType === "projects" && "All Projects"}
                      {overviewType === "stories" && "All User Stories"}
                      {overviewType === "tasks" && "All Tasks"}
                      {overviewType === "completed" && "Completed Tasks"}
                      {" "}({overviewItems.length})
                    </h2>

                    <button
                        className="refresh-button"
                        onClick={() => setOverviewType("")}
                    >
                      Close ×
                    </button>
                  </div>

                  {overviewItems.length === 0 ? (
                      <p>No records available.</p>
                  ) : (
                      <div className="all-tasks-list">
                        {overviewItems.map(item => (
                            <div className="all-task-item" key={item.id}>
                              <div>
                                <strong>{item.name || item.title}</strong>
                                <small>{item.description || "No description"}</small>
                                <small>Status: {item.status}</small>
                              </div>
                            </div>
                        ))}
                      </div>
                  )}
                </section>
            )}
          </section>

          {message && (
              <div className="message">
                {message}
                <button onClick={() => setMessage("")}>×</button>
              </div>
          )}

          <div className="workspace">
            {/* PROJECTS */}
            <section className="panel">
              <div className="panel-heading">
                <div>
                  <p className="eyebrow">01 / OVERVIEW</p>
                  <h2>Projects</h2>
                </div>
                <span className="count">{projects.length}</span>
              </div>

              <form onSubmit={createProject} className="form">
                <input
                    placeholder="Project name"
                    required
                    value={projectForm.name}
                    onChange={e =>
                        setProjectForm({ ...projectForm, name: e.target.value })
                    }
                />

                <textarea
                    placeholder="Short project description"
                    value={projectForm.description}
                    onChange={e =>
                        setProjectForm({
                          ...projectForm,
                          description: e.target.value
                        })
                    }
                />

                <button className="primary">+ Create project</button>
              </form>

              <div className="items">
                {projects.map(project => (
                    <article
                        key={project.id}
                        className={`item ${projectId === project.id ? "selected" : ""}`}
                    >
                      <button
                          className="item-main"
                          onClick={() => loadStories(project.id)}
                      >
                        <strong>{project.name}</strong>
                        <small>{project.description}</small>
                        <span className="status">{project.status}</span>
                      </button>

                      <div className="project-actions">
                        <button className="edit" onClick={() => editProject(project)}>
                          Edit
                        </button>
                        <button
                            className="delete"
                            onClick={() => deleteProject(project.id)}
                        >
                          ×
                        </button>
                      </div>
                    </article>
                ))}

                {projects.length === 0 && (
                    <p className="empty">No projects yet. Create your first one.</p>
                )}
              </div>
            </section>

            {/* USER STORIES */}
            <section className="panel">
              <div className="panel-heading">
                <div>
                  <p className="eyebrow">02 / PLANNING</p>
                  <h2>User Stories</h2>
                </div>
                <span className="count">{stories.length}</span>
              </div>

              {!projectId ? (
                  <p className="empty">
                    Select a project to view its user stories.
                  </p>
              ) : (
                  <>
                    <form onSubmit={createStory} className="form">
                      <input
                          placeholder="Story title"
                          required
                          value={storyForm.title}
                          onChange={e =>
                              setStoryForm({ ...storyForm, title: e.target.value })
                          }
                      />

                      <textarea
                          placeholder="Story description"
                          value={storyForm.description}
                          onChange={e =>
                              setStoryForm({
                                ...storyForm,
                                description: e.target.value
                              })
                          }
                      />

                      <div className="form-row">
                        <select
                            value={storyForm.priority}
                            onChange={e =>
                                setStoryForm({
                                  ...storyForm,
                                  priority: e.target.value
                                })
                            }
                        >
                          <option>LOW</option>
                          <option>MEDIUM</option>
                          <option>HIGH</option>
                        </select>

                        <select
                            value={storyForm.status}
                            onChange={e =>
                                setStoryForm({
                                  ...storyForm,
                                  status: e.target.value
                                })
                            }
                        >
                          <option>TO_DO</option>
                          <option>IN_PROGRESS</option>
                          <option>DONE</option>
                        </select>
                      </div>

                      <button className="primary">+ Add user story</button>
                    </form>

                    <div className="items">
                      {stories.map(story => (
                          <article
                              key={story.id}
                              className={`item ${storyId === story.id ? "selected" : ""}`}
                          >
                            <button
                                className="item-main"
                                onClick={() => loadTasks(story.id)}
                            >
                              <strong>{story.title}</strong>
                              <small>{story.description}</small>
                              <span className="status">
                          {story.priority} · {story.status}
                        </span>
                            </button>

                            <button
                                className="delete"
                                onClick={() => deleteStory(story.id)}
                            >
                              ×
                            </button>
                          </article>
                      ))}

                      {stories.length === 0 && (
                          <p className="empty">No stories in this project yet.</p>
                      )}
                    </div>
                  </>
              )}
            </section>

            {/* TASKS */}
            <section className="panel">
              <div className="panel-heading">
                <div>
                  <p className="eyebrow">03 / EXECUTION</p>
                  <h2>Tasks</h2>
                </div>
                <span className="count">{tasks.length}</span>
              </div>

              {!storyId ? (
                  <p className="empty">
                    Select a user story to view its tasks.
                  </p>
              ) : (
                  <>
                    <form onSubmit={createTask} className="form">
                      <input
                          placeholder="Task title"
                          required
                          value={taskForm.title}
                          onChange={e =>
                              setTaskForm({ ...taskForm, title: e.target.value })
                          }
                      />

                      <textarea
                          placeholder="Task description"
                          value={taskForm.description}
                          onChange={e =>
                              setTaskForm({
                                ...taskForm,
                                description: e.target.value
                              })
                          }
                      />

                      <input
                          placeholder="Assigned to"
                          value={taskForm.assignedTo}
                          onChange={e =>
                              setTaskForm({
                                ...taskForm,
                                assignedTo: e.target.value
                              })
                          }
                      />

                      <input
                          type="date"
                          value={taskForm.dueDate}
                          onChange={e =>
                              setTaskForm({ ...taskForm, dueDate: e.target.value })
                          }
                      />

                      <select
                          value={taskForm.status}
                          onChange={e =>
                              setTaskForm({ ...taskForm, status: e.target.value })
                          }
                      >
                        <option>TO_DO</option>
                        <option>IN_PROGRESS</option>
                        <option>DONE</option>
                      </select>

                      <button className="primary">+ Create task</button>
                    </form>

                    <div className="items">
                      {tasks.map(task => (
                          <article className="item task-item" key={task.id}>
                            <button
                                className="item-main"
                                onClick={() => openTaskDetails(task)}
                            >
                              <strong>{task.title}</strong>
                              <small>{task.description}</small>
                              <span className="status">{task.status}</span>
                              <small>
                                Assigned to: {task.assignedTo || "Unassigned"}
                              </small>
                              <small>Due: {formatDate(task.dueDate)}</small>
                            </button>

                            {/* VISIBLE TASK EDIT AND DELETE BUTTONS */}
                            <div className="project-actions">
                              <button
                                  type="button"
                                  className="edit"
                                  onClick={() => openTaskDetails(task)}
                              >
                                Edit
                              </button>

                              <button
                                  type="button"
                                  className="delete"
                                  onClick={() => deleteTask(task.id)}
                              >
                                ×
                              </button>
                            </div>
                          </article>
                      ))}

                      {tasks.length === 0 && (
                          <p className="empty">No tasks in this story yet.</p>
                      )}
                    </div>
                  </>
              )}
            </section>
          </div>

          {/* TASK WORKSPACE FEATURES */}
          <section className="features-section">
            <div className="features-heading">
              <div>
                <p className="eyebrow">TASK MANAGEMENT</p>
                <h2>Task Workspace</h2>
                <p className="features-subtitle">
                  Search, organize, schedule and track your tasks.
                </p>
              </div>
            </div>

            <div className="view-tabs">
              <button
                  className={activeView === "list" ? "view-tab active" : "view-tab"}
                  onClick={() => setActiveView("list")}
              >
                ☷ Task List
              </button>
              <button
                  className={activeView === "board" ? "view-tab active" : "view-tab"}
                  onClick={() => setActiveView("board")}
              >
                ▦ Kanban Board
              </button>
              <button
                  className={activeView === "calendar" ? "view-tab active" : "view-tab"}
                  onClick={() => setActiveView("calendar")}
              >
                ▦ Calendar
              </button>
              <button
                  className={activeView === "activity" ? "view-tab active" : "view-tab"}
                  onClick={() => setActiveView("activity")}
              >
                ◷ Activity
              </button>
            </div>

            {!storyId ? (
                <p className="empty feature-empty">
                  Select a user story above to use the task workspace.
                </p>
            ) : (
                <>
                  {activeView !== "activity" && (
                      <div className="task-toolbar">
                        <input
                            className="task-search"
                            placeholder="Search by task, description or assignee..."
                            value={searchTerm}
                            onChange={e => setSearchTerm(e.target.value)}
                        />

                        <select
                            value={statusFilter}
                            onChange={e => setStatusFilter(e.target.value)}
                        >
                          <option value="ALL">All statuses</option>
                          <option value="TO_DO">To Do</option>
                          <option value="IN_PROGRESS">In Progress</option>
                          <option value="DONE">Done</option>
                        </select>

                        <select
                            value={assigneeFilter}
                            onChange={e => setAssigneeFilter(e.target.value)}
                        >
                          <option value="ALL">All assignees</option>
                          {assignees.map(person => (
                              <option key={person} value={person}>{person}</option>
                          ))}
                        </select>
                      </div>
                  )}

                  {activeView === "list" && (
                      <div className="feature-task-list">
                        {filteredTasks.map(task => (
                            <div className="feature-task-card" key={task.id}>
                              <button
                                  type="button"
                                  className="feature-task-content"
                                  onClick={() => openTaskDetails(task)}
                              >
                                <span className={`status-dot ${task.status.toLowerCase()}`} />
                                <span className="feature-task-info">
                          <strong>{task.title}</strong>
                          <small>{task.description || "No description"}</small>
                        </span>
                                <span className="feature-task-assignee">
                          {task.assignedTo || "Unassigned"}
                        </span>
                                <span className="feature-task-date">
                          {formatDate(task.dueDate)}
                        </span>
                                <span className="status">{task.status}</span>
                              </button>

                              <button
                                  type="button"
                                  className="edit"
                                  onClick={() => openTaskDetails(task)}
                              >
                                Edit
                              </button>
                            </div>
                        ))}

                        {filteredTasks.length === 0 && (
                            <p className="empty">No matching tasks found.</p>
                        )}
                      </div>
                  )}

                  {activeView === "board" && (
                      <div className="kanban-board">
                        {STATUSES.map(status => {
                          const columnTasks = filteredTasks.filter(
                              task => task.status === status
                          );

                          return (
                              <div className="kanban-column" key={status}>
                                <div className="kanban-column-heading">
                                  <div>
                                    <span className={`kanban-dot ${status.toLowerCase()}`} />
                                    <h3>
                                      {status === "TO_DO"
                                          ? "To Do"
                                          : status === "IN_PROGRESS"
                                              ? "In Progress"
                                              : "Done"}
                                    </h3>
                                  </div>
                                  <span className="count">{columnTasks.length}</span>
                                </div>

                                <div className="kanban-cards">
                                  {columnTasks.map(task => (
                                      <article className="kanban-card" key={task.id}>
                                        <button
                                            className="kanban-card-content"
                                            onClick={() => openTaskDetails(task)}
                                        >
                                          <strong>{task.title}</strong>
                                          <p>{task.description || "No description"}</p>
                                          <small>
                                            Assigned: {task.assignedTo || "Unassigned"}
                                          </small>
                                          <small>Due: {formatDate(task.dueDate)}</small>
                                        </button>

                                        <select
                                            aria-label={`Change status for ${task.title}`}
                                            value={task.status}
                                            onChange={e =>
                                                updateTaskStatus(task, e.target.value)
                                            }
                                        >
                                          <option value="TO_DO">To Do</option>
                                          <option value="IN_PROGRESS">In Progress</option>
                                          <option value="DONE">Done</option>
                                        </select>

                                        <button
                                            type="button"
                                            className="edit"
                                            onClick={() => openTaskDetails(task)}
                                        >
                                          Edit task
                                        </button>
                                      </article>
                                  ))}

                                  {columnTasks.length === 0 && (
                                      <p className="kanban-empty">No tasks here yet.</p>
                                  )}
                                </div>
                              </div>
                          );
                        })}
                      </div>
                  )}

                  {activeView === "calendar" && (
                      <div className="calendar-panel">
                        <div className="calendar-heading">
                          <button
                              className="calendar-nav"
                              onClick={() => changeCalendarMonth(-1)}
                          >
                            ‹
                          </button>

                          <h3>
                            {calendarDate.toLocaleDateString("en-IN", {
                              month: "long",
                              year: "numeric"
                            })}
                          </h3>

                          <button
                              className="calendar-nav"
                              onClick={() => changeCalendarMonth(1)}
                          >
                            ›
                          </button>
                        </div>

                        <div className="calendar-grid">
                          {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map(day => (
                              <div className="calendar-weekday" key={day}>{day}</div>
                          ))}

                          {calendarCells.map((day, index) => (
                              <div className="calendar-day" key={index}>
                                {day && (
                                    <>
                                      <span className="calendar-date">{day}</span>
                                      <div className="calendar-day-tasks">
                                        {tasksOnDay(day).map(task => (
                                            <button
                                                key={task.id}
                                                className={`calendar-task ${task.status.toLowerCase()}`}
                                                onClick={() => openTaskDetails(task)}
                                                title={task.title}
                                            >
                                              {task.title}
                                            </button>
                                        ))}
                                      </div>
                                    </>
                                )}
                              </div>
                          ))}
                        </div>

                        {tasksForCalendar.length === 0 && (
                            <p className="empty">
                              No matching tasks have due dates in this view.
                            </p>
                        )}
                      </div>
                  )}

                  {activeView === "activity" && (
                      <div className="activity-panel">
                        <div className="activity-heading">
                          <h3>Recent Activity</h3>
                          <span>{activity.length} activities</span>
                        </div>

                        {activity.length === 0 ? (
                            <p className="empty">
                              No activity yet. Create, edit or update a task to see it here.
                            </p>
                        ) : (
                            <div className="activity-list">
                              {activity.map(item => (
                                  <div className="activity-item" key={item.id}>
                                    <span className="activity-marker">✓</span>
                                    <div>
                                      <p>
                                        Task <strong>{item.taskTitle}</strong> was {item.action}.
                                      </p>
                                      <small>
                                        {item.time.toLocaleString("en-IN")}
                                      </small>
                                    </div>
                                  </div>
                              ))}
                            </div>
                        )}
                      </div>
                  )}
                </>
            )}
          </section>

          {/* TASK DETAILS MODAL */}
          {selectedTask && (
              <div
                  className="modal-backdrop"
                  onMouseDown={e => {
                    if (e.target === e.currentTarget) setSelectedTask(null);
                  }}
              >
                <section
                    className="task-modal"
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="task-modal-title"
                >
                  <div className="modal-heading">
                    <div>
                      <p className="eyebrow">TASK DETAILS</p>
                      <h2 id="task-modal-title">Edit Task</h2>
                    </div>
                    <button
                        className="modal-close"
                        onClick={() => setSelectedTask(null)}
                    >
                      ×
                    </button>
                  </div>

                  <form className="form" onSubmit={saveTaskDetails}>
                    <label>Task title</label>
                    <input
                        required
                        value={editTaskForm.title}
                        onChange={e =>
                            setEditTaskForm({
                              ...editTaskForm,
                              title: e.target.value
                            })
                        }
                    />

                    <label>Description</label>
                    <textarea
                        value={editTaskForm.description}
                        onChange={e =>
                            setEditTaskForm({
                              ...editTaskForm,
                              description: e.target.value
                            })
                        }
                    />

                    <label>Assigned to</label>
                    <input
                        value={editTaskForm.assignedTo}
                        onChange={e =>
                            setEditTaskForm({
                              ...editTaskForm,
                              assignedTo: e.target.value
                            })
                        }
                    />

                    <label>Due date</label>
                    <input
                        type="date"
                        value={editTaskForm.dueDate}
                        onChange={e =>
                            setEditTaskForm({
                              ...editTaskForm,
                              dueDate: e.target.value
                            })
                        }
                    />

                    <label>Status</label>
                    <select
                        value={editTaskForm.status}
                        onChange={e =>
                            setEditTaskForm({
                              ...editTaskForm,
                              status: e.target.value
                            })
                        }
                    >
                      <option value="TO_DO">To Do</option>
                      <option value="IN_PROGRESS">In Progress</option>
                      <option value="DONE">Done</option>
                    </select>

                    <div className="modal-actions">
                      <button
                          type="button"
                          className="secondary-button"
                          onClick={() => setSelectedTask(null)}
                      >
                        Cancel
                      </button>
                      <button type="submit" className="primary">
                        Save changes
                      </button>
                    </div>
                  </form>

                  <div className="modal-footer">
                    <span>Created: {formatDate(selectedTask.createdAt)}</span>
                    <button
                        className="delete-modal"
                        onClick={() => deleteTask(selectedTask.id)}
                    >
                      Delete task
                    </button>
                  </div>
                </section>
              </div>
          )}

          <footer>AgileFlow · Built with React, Spring Boot and SQLite</footer>
        </main>
      </div>
  );
}

export default App;
