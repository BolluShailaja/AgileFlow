&#x20;**AgileFlow – Project Management Application**



**1. Project Overview**



AgileFlow is a web-based project management application designed to help users organize projects, manage user stories, track tasks, and monitor progress through an interactive dashboard.



It provides multiple ways to manage and visualize tasks, including a task list, Kanban board, calendar view, and activity timeline.



**2. Technologies Used**



Frontend

\- React.js

\- JavaScript

\- HTML5

\- CSS3

\- Vite



Backend

\- Java

\- Spring Boot

\- Spring Data JPA

\- REST APIs



Database

\- SQLite



Development Tools

\- IntelliJ IDEA

\- Maven

\- Git

\- GitHub

\- Swagger UI



**3. Features**



\- Project Management: Create and manage projects.

\- User Story Management: Organize project requirements into user stories.

\- Task Management: Create, edit, update, and delete tasks.

\- Dashboard Analytics: Display total projects, user stories, tasks, and completed tasks.

\- Interactive Dashboard: Click analytics cards to view related tasks.

\- Kanban Board: Organize tasks according to their current status.

\- Search Functionality: Search tasks by title, description, or assignee.

\- Filters: Filter tasks based on status and assignee.

\- Calendar View: View tasks according to their due dates.

\- Activity Timeline: Track application actions during the current browser session.

\- Automated Task Reminders: A scheduled backend service checks for incomplete tasks due within the next 24 hours and prints reminder messages in the backend console.



**4. Technology Architecture**



AgileFlow follows a frontend-backend architecture.



1\. The React frontend provides the user interface.

2\. The frontend communicates with the Spring Boot backend through REST APIs.

3\. The backend processes requests and handles application logic.

4\. Spring Data JPA manages database operations.

5\. SQLite stores application data.



**5. Project Structure**





AgileFlow/

│

├── frontend/

│   ├── src/

│   │   ├── App.jsx

│   │   ├── App.css

│   │   └── ...

│   ├── public/

│   ├── index.html

│   ├── package.json

│   └── vite.config.js

│

├── backend/

│   ├── src/

│   │   └── main/

│   │       ├── java/

│   │       └── resources/

│   ├── pom.xml

│   └── agileflow.db

│

└── README.md





**6. Database Design**



AgileFlow uses SQLite as its database.



The main entities include:



\- Project: Stores project-related information.

\- UserStory: Represents requirements or features within a project.

\- Task: Stores individual tasks associated with user stories.



Tasks are linked to user stories to maintain the relationship between project requirements and development activities.



**7. Task Status Management**



Tasks are managed using three statuses:



\- `TO\\\_DO`

\- `IN\\\_PROGRESS`

\- `DONE`



Users can update task statuses as work progresses.



**8. Background Task Reminder**



AgileFlow includes a scheduled Spring Boot service that checks tasks every 60 seconds.



It identifies incomplete tasks with due dates falling within the next 24 hours and prints reminder messages in the backend console.



**9. REST API Endpoints**



The backend provides REST APIs for task management.



| HTTP Method | Endpoint                       | Description                     |

|-------------|--------------------------------|---------------------------------|

| GET         | `/api/stories/{storyId}/tasks` | Retrieve tasks for a user story | 

| POST        | `/api/stories/{storyId}/tasks` | Create a task                   |

| PUT         | `/api/tasks/{id}`              | Update a task                   |

| DELETE      | `/api/tasks/{id}`              | Delete a task                   |



Additional endpoints are available for project and user story management.



**10. Installation and Setup**



Prerequisites



\- Java JDK

\- Maven

\- Node.js and npm

\- IntelliJ IDEA



Backend Setup



1\. Open the 'backend' folder in IntelliJ IDEA.

2\. Load the Maven dependencies.

3\. Run the `BackendApplication.java` class.

4\. Ensure that the Spring Boot application starts successfully on port `8080`.



&#x20;Frontend Setup



1\. Open the `frontend` folder in the terminal.

2\. Install the dependencies:



npm install





3\. Start the Vite development server:

npm run dev





4\. Open the local URL displayed in the terminal, usually:





http://localhost:5173





API Documentation



Swagger UI can be used to explore and test the backend REST APIs when the backend is running.



&#x20;**11. Design Decisions**



\- React.js was selected to build a dynamic and interactive user interface.

\- Spring Boot was used to develop backend services and REST APIs.

\- SQLite provides lightweight data persistence.

\- The Kanban board and calendar provide alternative task visualization methods.

\- Scheduled background processing supports due-date reminders.



**12. Future Enhancements**



\- User authentication and role-based access.

\- Team collaboration features.

\- Email and in-app notifications.

\- Advanced project reports and analytics.

\- Cloud deployment.



**13. AI Assistance**



AI tools were used as development assistance for understanding technical concepts, troubleshooting errors, improving implementation, and preparing documentation.


**Video**
To watch the video please download Clipchamp and then watch
