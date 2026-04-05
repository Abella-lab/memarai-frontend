# Requirements Document

## Introduction

MemarAI is an AI-powered learning platform designed for Ethiopian students (Grades 7-12 and University Prep), teachers, and self-learners. The platform transforms traditional textbook learning into interactive, personalized knowledge experiences through AI-driven concept extraction, interactive knowledge graphs, flexible multi-modal learning journeys, and real-time analytics. The system uses a workspace-based modular architecture where each subject operates as an isolated workspace with its own knowledge graph (15-20 nodes) and learning content. For the hackathon demo, the platform focuses on a single Physics workspace (Motion & Forces) with 10-15 concepts, demonstrating the core learning modes with flexible user selection.

## Glossary

- **MemarAI_Platform**: The complete full-stack learning system including backend API, frontend web application, and AI services
- **User**: Any authenticated person using the platform (Student, Teacher, or Self-Learner)
- **Student**: A learner in Grades 7-12 or University Prep who uses the platform for interactive study
- **Teacher**: An educator who monitors student progress and customizes workspaces
- **Self_Learner**: An independent learner who uses the platform for personal knowledge acquisition
- **Workspace**: An isolated subject-specific learning environment (e.g., Physics) with its own knowledge graph (15-20 nodes) and content stored as JSON files
- **Knowledge_Graph**: A NetworkX-based graph structure representing concepts and relationships, exported to JSON for frontend visualization
- **Concept**: A discrete learning unit or topic extracted from educational content
- **Node**: A visual representation of a concept in the knowledge graph
- **Edge**: A relationship connection between two concepts in the knowledge graph
- **Learning_Journey**: A flexible, mode-based learning experience where users select which modes to engage with for a specific concept
- **Learning_Mode**: One of four optional learning approaches: Story, Socratic, Challenge, or Real-World Scenario
- **Story_Mode**: A narrative-based learning mode that introduces concepts through storytelling
- **Socratic_Mode**: An interactive questioning mode that uses AI-generated questions to deepen understanding
- **Challenge_Mode**: An assessment mode that tests mastery of a concept
- **Real_World_Scenario_Mode**: A practical application mode demonstrating real-world use cases of the concept
- **Mode_Selection**: User choice of which learning modes to engage with (full journey, partial selection, or single mode)
- **Mastery_Level**: A percentage indicating how well a user has learned a concept or workspace
- **Session**: An authenticated user's active connection to the platform
- **Dashboard**: The main interface showing global analytics across all workspaces
- **Journey_Panel**: The central interface panel displaying the current learning mode content
- **Graph_Panel**: The interface panel displaying the interactive knowledge graph visualization
- **Sidebar_Tree**: The interface panel showing hierarchical concept navigation
- **Concept_Extractor**: The AI service that processes textbooks/PDFs to identify concepts and relationships using LlamaIndex
- **AI_Agent**: An agent-based AI service that maintains context across the learning journey using LangChain/LlamaIndex
- **Context_Store**: Session-based JSON storage preserving AI context per user, workspace, and concept
- **Socratic_Engine**: The AI service that generates adaptive questions and feedback via direct API calls to Gemini or Groq (Llama-3.3-70B)
- **Vector_Database**: Chroma database storing concept embeddings for semantic search
- **Groq_API**: Alternative AI provider using Llama-3.3-70B-versatile model for fast inference
- **Gemini_API**: Google's AI API for content generation and embeddings
- **Analytics_Engine**: The system component that calculates and tracks learning metrics
- **Progress_Record**: A stored data point tracking user interaction with a concept
- **API**: The FastAPI backend service
- **Web_App**: The React frontend application with React Flow for graph visualization
- **NetworkX**: Python library for graph structure and manipulation
- **Graph_JSON**: JSON export format for knowledge graphs consumed by the frontend
- **Textbook_Content**: Educational material in PDF or text format used as source material
- **Demo_Data**: Pre-seeded Physics workspace (Motion & Forces) with 10-15 concepts for demonstration
- **Demo_User**: Mock authenticated user for hackathon demonstration (simplified authentication)

## Requirements

### Requirement 1: User Authentication and Session Management

**User Story:** As a User, I want to authenticate and maintain my session, so that my learning progress is tracked.

#### Acceptance Criteria

1. WHEN a Demo_User accesses the platform, THE API SHALL create an authenticated session
2. THE API SHALL validate session tokens on every protected endpoint request
3. WHEN a session token expires, THE API SHALL return an unauthorized error
4. WHEN a User logs out, THE API SHALL invalidate the session token
5. THE API SHALL support mock authentication for hackathon demonstration with a single Demo_User
6. FOR ALL authentication operations, THE API SHALL log security events without exposing sensitive data

**Note:** Full role-based access control (Student, Teacher, Self_Learner) and password hashing are mentioned as future enhancements beyond the hackathon scope.

### Requirement 2: User Dashboard and Global Analytics

**User Story:** As a User, I want to view my overall learning progress across all workspaces, so that I can track my achievements and identify areas needing attention.

#### Acceptance Criteria

1. WHEN a User accesses the Dashboard, THE Web_App SHALL display total learning time across all workspaces
2. WHEN a User accesses the Dashboard, THE Web_App SHALL display overall mastery percentage calculated from all workspaces
3. WHEN a User accesses the Dashboard, THE Web_App SHALL display progress metrics for each workspace
4. THE Analytics_Engine SHALL recalculate global metrics within 5 seconds of any progress update
5. WHEN a User has no progress data, THE Dashboard SHALL display zero values with onboarding guidance
6. THE Dashboard SHALL refresh analytics data every 30 seconds while active
7. WHERE a User is a Teacher, THE Dashboard SHALL display aggregated student progress metrics

### Requirement 3: Workspace Management

**User Story:** As a User, I want to access the Physics workspace, so that I can learn Motion & Forces concepts.

#### Acceptance Criteria

1. WHEN a User accesses the platform, THE API SHALL provide access to the demo Physics workspace
2. THE API SHALL isolate the workspace's knowledge graph and content
3. THE API SHALL initialize the workspace with a NetworkX graph structure limited to 15-20 nodes
4. THE API SHALL export the knowledge graph to Graph_JSON format for frontend consumption
5. THE Web_App SHALL display the workspace with name, subject icon, and progress summary
6. THE API SHALL store graph data in JSON files for simple file-based persistence

**Note:** Multi-workspace support and workspace creation/deletion are mentioned as future enhancements beyond the hackathon scope.

### Requirement 4: Concept Extraction from Educational Content

**User Story:** As a Developer, I want to extract concepts from Physics textbooks, so that I can build the demo knowledge graph.

#### Acceptance Criteria

1. WHEN Physics content is processed, THE Concept_Extractor SHALL parse the document within 60 seconds per 100 pages
2. THE Concept_Extractor SHALL identify 10-15 discrete concepts using LlamaIndex and Gemini API or Groq API
3. THE Concept_Extractor SHALL extract relationships between concepts with confidence scores
4. WHEN extraction completes, THE API SHALL store concepts in the workspace database
5. WHEN extraction completes, THE API SHALL store concept embeddings in the Vector_Database
6. IF extraction fails, THEN THE API SHALL return a descriptive error message and preserve the uploaded file
7. THE Concept_Extractor SHALL support PDF and plain text file formats
8. THE Concept_Extractor SHALL extract concept metadata including title, description, and prerequisite relationships
9. FOR ALL extracted concepts, THE API SHALL assign unique identifiers within the workspace scope
10. THE Concept_Extractor SHALL limit extraction to 15-20 concepts maximum per workspace for hackathon scope

**Note:** Teacher upload functionality is mentioned as a future enhancement; demo uses pre-extracted concepts.

### Requirement 5: Interactive Knowledge Graph Visualization

**User Story:** As a User, I want to visualize concepts as an interactive graph, so that I can understand how topics relate to each other.

#### Acceptance Criteria

1. WHEN a User opens the Physics workspace, THE Web_App SHALL render the knowledge graph using React Flow
2. THE Graph_Panel SHALL display 15-20 concept nodes with visual indicators for mastery level
3. THE Graph_Panel SHALL display relationships as directed edges between nodes
4. WHEN a User clicks a node, THE Web_App SHALL highlight connected nodes and edges
5. WHEN a User clicks a node, THE Web_App SHALL display the Mode_Selection interface for that concept
6. THE Graph_Panel SHALL support pan and zoom interactions
7. WHEN a concept's mastery level changes, THE Graph_Panel SHALL update the node's visual appearance within 2 seconds
8. THE Web_App SHALL layout nodes using a hierarchical or force-directed algorithm optimized for 15-20 nodes
9. WHEN a User hovers over an edge, THE Web_App SHALL display the relationship type
10. THE API SHALL provide the graph structure as Graph_JSON exported from NetworkX

### Requirement 6: Flexible Learning Mode Selection

**User Story:** As a Student, I want to choose which learning modes to engage with, so that I can customize my learning experience based on my needs.

#### Acceptance Criteria

1. WHEN a User clicks a concept node, THE Web_App SHALL display a Mode_Selection interface with clear visual options
2. THE Mode_Selection interface SHALL offer five selection patterns:
   - Full Guided Journey (Story → Socratic → Challenge → Real-World Scenario)
   - Exercise/Notes Only (Challenge mode only, skip narrative)
   - Real-World Scenario Only (practical application focus)
   - Socratic Questions Only (deep questioning for known concepts)
   - Partial Selection (user selects any combination of modes)
3. WHEN a User selects modes, THE Web_App SHALL activate only the chosen modes in logical order
4. THE Journey_Panel SHALL display bold, clear indicators of the current active mode and selected concept
5. THE Web_App SHALL allow Users to navigate between selected modes freely
6. WHEN a User completes selected modes, THE API SHALL update the Progress_Record for that concept
7. WHEN a User exits a Learning_Journey, THE API SHALL save the current mode state and selections
8. WHEN a User resumes a Learning_Journey, THE Web_App SHALL restore the saved mode selections and state
9. THE Journey_Panel SHALL display mode-specific content and controls for each active mode
10. FOR ALL mode transitions, THE Web_App SHALL preserve user responses and interaction history in the Context_Store

### Requirement 7: AI-Powered Story Mode

**User Story:** As a Student, I want to learn concepts through engaging narratives, so that I can understand topics in a memorable context.

#### Acceptance Criteria

1. WHEN Story_Mode activates, THE AI_Agent SHALL generate a narrative using Gemini API or Groq API based on the concept
2. THE AI_Agent SHALL use context from the Context_Store to maintain consistency across the learning journey
3. THE AI_Agent SHALL generate stories within 10 seconds of mode activation
4. THE Journey_Panel SHALL display the generated story with formatted text and optional images
5. THE AI_Agent SHALL tailor story complexity to the User's grade level
6. WHEN story generation fails, THE Web_App SHALL display cached fallback content
7. THE API SHALL store generated stories for reuse by other users learning the same concept
8. THE Journey_Panel SHALL provide navigation controls to advance to other selected modes
9. THE AI_Agent SHALL preserve story context in the Context_Store as JSON per user, workspace, and concept

### Requirement 8: AI-Powered Socratic Questioning

**User Story:** As a Student, I want to answer adaptive questions about concepts, so that I can deepen my understanding through guided inquiry.

#### Acceptance Criteria

1. WHEN Socratic_Mode activates, THE Socratic_Engine SHALL generate an initial question using Gemini API or Groq API (Llama-3.3-70B-versatile)
2. THE Socratic_Engine SHALL use context from the Context_Store to generate contextually relevant questions
3. WHEN a User submits an answer, THE Socratic_Engine SHALL evaluate the response and generate adaptive feedback
4. THE Socratic_Engine SHALL generate follow-up questions based on the User's previous answers and stored context
5. THE Socratic_Engine SHALL generate questions within 5 seconds of each user response
6. THE Journey_Panel SHALL display the current question, answer input field, and feedback
7. THE Socratic_Engine SHALL ask between 3 and 7 questions before completing the mode
8. WHEN a User demonstrates mastery through correct answers, THE Socratic_Engine SHALL indicate readiness for Challenge_Mode
9. THE API SHALL store question-answer pairs in the Progress_Record and Context_Store
10. THE AI_Agent SHALL preserve conversation context across questions using LangChain/LlamaIndex integration
11. FOR ALL generated questions, THE Socratic_Engine SHALL align with Ethiopian curriculum standards

### Requirement 9: Challenge Mode Assessment

**User Story:** As a Student, I want to test my knowledge through challenges, so that I can verify my mastery of concepts.

#### Acceptance Criteria

1. WHEN Challenge_Mode activates, THE API SHALL generate assessment questions for the concept using Gemini API or Groq API
2. THE API SHALL present multiple-choice, true/false, or short-answer questions
3. WHEN a User submits answers, THE API SHALL evaluate correctness and calculate a score
4. THE API SHALL calculate mastery percentage based on challenge performance
5. WHEN challenge completes, THE API SHALL update the concept's Mastery_Level in the Progress_Record
6. THE Journey_Panel SHALL display immediate feedback for each answer
7. THE Journey_Panel SHALL display final score and mastery level upon completion
8. WHERE mastery level is below 70%, THE Web_App SHALL suggest reviewing Story_Mode or Socratic_Mode
9. THE API SHALL generate challenges within 8 seconds of mode activation
10. THE AI_Agent SHALL use context from previous modes to tailor challenge difficulty

### Requirement 9A: Real-World Scenario Mode

**User Story:** As a Student, I want to see practical applications of concepts, so that I can understand how they apply in real life.

#### Acceptance Criteria

1. WHEN Real_World_Scenario_Mode activates, THE AI_Agent SHALL generate a practical application scenario using Gemini API or Groq API
2. THE AI_Agent SHALL create scenarios relevant to Ethiopian context and student experiences
3. THE Journey_Panel SHALL display the scenario with interactive elements or questions
4. THE AI_Agent SHALL generate scenarios within 10 seconds of mode activation
5. THE AI_Agent SHALL use context from the Context_Store to connect scenarios to previously learned material
6. THE Journey_Panel SHALL provide navigation controls to other selected modes
7. THE API SHALL store generated scenarios for reuse by other users learning the same concept

### Requirement 9B: AI Context Preservation and Management

**User Story:** As a Student, I want the AI to remember my learning journey, so that questions and content build on what I've already learned.

#### Acceptance Criteria

1. WHEN a User begins a Learning_Journey, THE API SHALL create a Context_Store entry as JSON for that user, workspace, and concept combination
2. THE AI_Agent SHALL use LangChain or LlamaIndex to maintain conversation context across all modes
3. WHEN a User completes any mode, THE API SHALL update the Context_Store with interaction history and key learnings
4. THE Context_Store SHALL persist context data as JSON files in the file system
5. WHEN a User resumes a Learning_Journey, THE AI_Agent SHALL load context from the Context_Store
6. THE AI_Agent SHALL make direct API calls to Gemini API or Groq API (Llama-3.3-70B-versatile) for content generation
7. THE API SHALL implement retry logic with exponential backoff for AI API failures
8. THE Context_Store SHALL include user responses, mastery indicators, and mode completion status
9. FOR ALL AI-generated content, THE AI_Agent SHALL use stored context to maintain consistency and relevance

### Requirement 10: Progress Tracking and Analytics

**User Story:** As a User, I want detailed tracking of my learning progress, so that I can measure improvement over time.

#### Acceptance Criteria

1. WHEN a User completes any learning activity, THE API SHALL create or update a Progress_Record
2. THE Analytics_Engine SHALL calculate learning time per concept and per workspace
3. THE Analytics_Engine SHALL calculate mastery percentage per concept and per workspace
4. THE API SHALL store timestamps for all learning interactions
5. WHERE a User is a Teacher, THE API SHALL provide aggregated analytics for all students
6. THE API SHALL calculate streak data showing consecutive days of learning activity
7. THE Dashboard SHALL visualize progress trends using charts and graphs
8. THE API SHALL support querying progress data by date range, workspace, and concept
9. FOR ALL progress calculations, THE Analytics_Engine SHALL use the most recent interaction data

### Requirement 11: Teacher Monitoring and Basic View

**User Story:** As a Teacher, I want to view student progress, so that I can understand how students are performing.

#### Acceptance Criteria

1. WHERE a User is a Teacher, THE API SHALL provide read-only access to student progress data within the Physics workspace
2. THE Web_App SHALL display student lists with mastery levels and recent activity
3. WHEN a Teacher views a student profile, THE Web_App SHALL display concept-level progress details
4. WHERE a Teacher requests analytics, THE API SHALL return aggregated data within 3 seconds

**Note:** Advanced teacher features (workspace customization, detailed analytics, struggling student identification) are mentioned as future enhancements beyond the hackathon scope.

### Requirement 12: Three-Panel Workspace Layout

**User Story:** As a User, I want an organized interface with sidebar navigation, learning content, and graph visualization, so that I can efficiently navigate and learn.

#### Acceptance Criteria

1. THE Web_App SHALL display three panels: Sidebar_Tree, Journey_Panel, and Graph_Panel
2. THE Sidebar_Tree SHALL display hierarchical concept navigation with expand/collapse functionality
3. THE Journey_Panel SHALL occupy the center area and display learning mode content
4. THE Graph_Panel SHALL occupy the right area and display the interactive knowledge graph
5. THE Web_App SHALL allow Users to resize panels by dragging dividers
6. THE Web_App SHALL persist panel size preferences in browser local storage
7. WHEN a User selects a concept in Sidebar_Tree, THE Graph_Panel SHALL highlight the corresponding node
8. WHEN a User clicks a node in Graph_Panel, THE Journey_Panel SHALL load that concept's learning journey
9. THE Web_App SHALL support collapsing panels to maximize workspace area

### Requirement 13: Concept Search and Navigation

**User Story:** As a User, I want to search for concepts across workspaces, so that I can quickly find topics I want to learn.

#### Acceptance Criteria

1. WHEN a User enters a search query, THE API SHALL perform semantic search using the Vector_Database
2. THE API SHALL return search results ranked by relevance within 2 seconds
3. THE Web_App SHALL display search results with concept name, workspace, and mastery level
4. WHEN a User clicks a search result, THE Web_App SHALL navigate to that concept's workspace and initiate the Learning_Journey
5. THE API SHALL support fuzzy matching for misspelled queries
6. THE Web_App SHALL highlight search terms in result descriptions
7. THE API SHALL search across all workspaces accessible to the User

### Requirement 14: Content Parsing and Pretty Printing

**User Story:** As a Developer, I want to parse and format educational content reliably, so that concept extraction produces consistent results.

#### Acceptance Criteria

1. WHEN the Concept_Extractor parses Textbook_Content, THE API SHALL convert it to a structured format
2. THE API SHALL provide a pretty printer that formats structured content back to readable text
3. FOR ALL valid structured content, parsing then printing then parsing SHALL produce equivalent data (round-trip property)
4. THE API SHALL validate parsed content against a defined schema
5. IF parsing fails, THEN THE API SHALL return detailed error messages indicating the failure location
6. THE API SHALL preserve formatting metadata including headings, lists, and emphasis

### Requirement 15: Demo Data Seeding

**User Story:** As a Developer, I want to seed the database with demo data, so that I can test and demonstrate the platform without manual setup.

#### Acceptance Criteria

1. THE API SHALL provide a seeding script that populates Demo_Data
2. WHEN the seeding script runs, THE API SHALL create the Physics workspace (Motion & Forces)
3. WHEN the seeding script runs, THE API SHALL create 10-15 concepts for the Physics workspace
4. WHEN the seeding script runs, THE API SHALL create a Demo_User with sample progress
5. WHEN the seeding script runs, THE API SHALL create sample Progress_Records showing varied mastery levels
6. WHEN the seeding script runs, THE API SHALL generate a NetworkX graph with 15-20 nodes and export to Graph_JSON
7. THE seeding script SHALL complete within 30 seconds
8. THE API SHALL provide a reset script that clears all data and re-seeds Demo_Data
9. THE seeding script SHALL be idempotent (running multiple times produces the same result)
10. THE seeding script SHALL create sample Context_Store entries demonstrating AI context preservation

### Requirement 16: Developer Environment Setup

**User Story:** As a Developer, I want automated setup scripts, so that I can quickly configure my development environment.

#### Acceptance Criteria

1. THE MemarAI_Platform SHALL provide a setup script that installs all dependencies
2. THE setup script SHALL configure environment variables for API keys and database connections
3. THE setup script SHALL initialize the SQLite database with required schema
4. THE setup script SHALL initialize the Vector_Database with required collections
5. THE setup script SHALL verify all services are running correctly
6. IF setup fails, THEN THE script SHALL provide diagnostic information
7. THE setup script SHALL complete within 5 minutes on a standard development machine
8. THE MemarAI_Platform SHALL provide a development script that starts both API and Web_App concurrently

### Requirement 17: API Error Handling and Logging

**User Story:** As a Developer, I want comprehensive error handling and logging, so that I can diagnose and fix issues quickly.

#### Acceptance Criteria

1. WHEN an error occurs in the API, THE API SHALL return a structured error response with error code and message
2. THE API SHALL log all errors with stack traces and request context
3. THE API SHALL log all authentication attempts and authorization failures
4. THE API SHALL log performance metrics for requests exceeding 5 seconds
5. WHERE an external service fails (Gemini API, Vector_Database), THE API SHALL return a service unavailable error
6. THE API SHALL sanitize logs to prevent exposure of sensitive data
7. THE API SHALL support configurable log levels (DEBUG, INFO, WARNING, ERROR)
8. THE API SHALL rotate log files when they exceed 100MB

### Requirement 18: Frontend State Management

**User Story:** As a Developer, I want predictable state management in the frontend, so that the UI remains consistent and debuggable.

#### Acceptance Criteria

1. THE Web_App SHALL use Zustand for global state management
2. THE Web_App SHALL maintain separate state stores for authentication, workspaces, and learning journeys
3. WHEN state changes occur, THE Web_App SHALL update all dependent components within 100ms
4. THE Web_App SHALL persist authentication state in browser local storage
5. WHEN the Web_App reloads, THE Web_App SHALL restore authentication state from local storage
6. THE Web_App SHALL provide state debugging tools in development mode
7. FOR ALL state mutations, THE Web_App SHALL follow immutable update patterns

### Requirement 19: Responsive Design and Accessibility

**User Story:** As a User, I want the platform to work on different devices and be accessible, so that I can learn anywhere and everyone can use it.

#### Acceptance Criteria

1. THE Web_App SHALL render correctly on desktop screens (1920x1080 and above)
2. THE Web_App SHALL render correctly on tablet screens (768x1024)
3. THE Web_App SHALL render correctly on mobile screens (375x667)
4. THE Web_App SHALL adapt the three-panel layout to single-panel navigation on mobile devices
5. THE Web_App SHALL support keyboard navigation for all interactive elements
6. THE Web_App SHALL provide ARIA labels for screen readers
7. THE Web_App SHALL maintain color contrast ratios of at least 4.5:1 for text
8. THE Web_App SHALL support text scaling up to 200% without breaking layouts

### Requirement 20: Performance and Scalability

**User Story:** As a User, I want fast response times and smooth interactions, so that my learning experience is not interrupted.

#### Acceptance Criteria

1. THE API SHALL respond to authentication requests within 1 second
2. THE API SHALL respond to workspace list requests within 2 seconds
3. THE API SHALL respond to concept retrieval requests within 1 second
4. THE Web_App SHALL render the knowledge graph within 3 seconds for graphs with up to 200 nodes
5. THE Web_App SHALL maintain 60 frames per second during graph interactions
6. THE API SHALL support at least 100 concurrent users without performance degradation
7. THE Vector_Database SHALL return semantic search results within 2 seconds
8. THE Web_App SHALL lazy-load images and non-critical resources

### Requirement 21: Data Persistence and Backup

**User Story:** As a User, I want my progress and data to be reliably saved, so that I never lose my learning history.

#### Acceptance Criteria

1. THE API SHALL commit all Progress_Records to the database within 5 seconds of creation
2. THE API SHALL use database transactions for multi-step operations
3. IF a database write fails, THEN THE API SHALL retry up to 3 times before returning an error
4. THE API SHALL maintain referential integrity between Users, Workspaces, Concepts, and Progress_Records
5. THE API SHALL provide a backup script that exports all data to JSON format
6. THE API SHALL provide a restore script that imports data from JSON backup files
7. FOR ALL backup and restore operations, THE API SHALL validate data integrity using checksums

### Requirement 22: CI/CD Pipeline and Deployment

**User Story:** As a Developer, I want automated testing and deployment, so that I can ship updates confidently and quickly.

#### Acceptance Criteria

1. THE MemarAI_Platform SHALL provide a CI pipeline that runs on every code commit
2. THE CI pipeline SHALL execute all unit tests and report failures
3. THE CI pipeline SHALL execute integration tests for API endpoints
4. THE CI pipeline SHALL check code formatting and linting rules
5. THE CI pipeline SHALL build both API and Web_App artifacts
6. WHERE all tests pass, THE CI pipeline SHALL deploy to a staging environment
7. THE MemarAI_Platform SHALL provide deployment scripts for production environments
8. THE deployment process SHALL include database migration scripts
9. THE deployment process SHALL complete within 10 minutes

### Requirement 23: English Language Support and Ethiopian Curriculum Alignment

**User Story:** As an Ethiopian Student, I want content aligned with my curriculum, so that learning is relevant to my studies.

#### Acceptance Criteria

1. THE Concept_Extractor SHALL tag concepts with Ethiopian curriculum grade levels
2. THE API SHALL support content in English language for the hackathon demo
3. THE Socratic_Engine SHALL generate questions aligned with Ethiopian national exam formats
4. THE Concept_Extractor SHALL prioritize Ethiopian Physics textbooks and educational materials for the Motion & Forces workspace

**Note:** Amharic localization and full multi-language support are mentioned as future enhancements beyond the hackathon scope.

### Requirement 24: Rate Limiting and API Protection

**User Story:** As a System Administrator, I want to protect the API from abuse, so that the platform remains available for legitimate users.

#### Acceptance Criteria

1. THE API SHALL limit authentication attempts to 5 per minute per IP address
2. THE API SHALL limit AI generation requests to 20 per hour per User
3. THE API SHALL limit concept extraction requests to 5 per hour per Teacher
4. WHEN rate limits are exceeded, THE API SHALL return a rate limit error with retry-after information
5. THE API SHALL implement request throttling for expensive operations
6. THE API SHALL log all rate limit violations for security monitoring
7. WHERE a User is a Teacher, THE API SHALL apply higher rate limits for workspace management operations

### Requirement 25: Vector Database Embedding Management

**User Story:** As a Developer, I want efficient embedding storage and retrieval, so that semantic search performs well at scale.

#### Acceptance Criteria

1. WHEN a concept is created, THE API SHALL generate embeddings using Gemini API
2. THE API SHALL store embeddings in the Vector_Database with concept metadata
3. THE Vector_Database SHALL support similarity search with configurable result limits
4. WHEN a concept is updated, THE API SHALL regenerate and update its embeddings
5. WHEN a concept is deleted, THE API SHALL remove its embeddings from the Vector_Database
6. THE API SHALL batch embedding generation for multiple concepts to reduce API calls
7. THE Vector_Database SHALL maintain separate collections per workspace for isolation
8. FOR ALL embedding operations, THE API SHALL handle API failures gracefully with retry logic

## Correctness Properties

### Property 1: Authentication State Consistency
FOR ALL authenticated sessions, if a User successfully authenticates, then all subsequent requests with that session token SHALL be authorized until the token expires or is invalidated.

### Property 2: Workspace Isolation Invariant
FOR ALL workspaces W1 and W2 where W1 ≠ W2, concepts and progress data in W1 SHALL NOT be accessible through W2's API endpoints.

### Property 3: Learning Journey Mode Selection Flexibility
FOR ALL Learning_Journeys, the User SHALL be able to select any combination of modes (Story, Socratic, Challenge, Real-World Scenario), and the system SHALL activate only the selected modes in a logical order without forcing completion of unselected modes.

### Property 4: Mastery Level Monotonicity
FOR ALL concepts, when a User completes Challenge_Mode with a higher score than previous attempts, the Mastery_Level SHALL increase or remain the same, never decrease.

### Property 5: Knowledge Graph Consistency
FOR ALL concepts in a workspace, if concept A has a prerequisite relationship to concept B, then the knowledge graph SHALL display a directed edge from A to B, and the inverse SHALL NOT exist.

### Property 6: Content Round-Trip Property
FOR ALL Textbook_Content parsed by the Concept_Extractor, parsing then pretty-printing then parsing again SHALL produce structurally equivalent data.

### Property 7: Progress Record Idempotence
FOR ALL Progress_Records, updating the same progress data multiple times with identical values SHALL result in a single stored record with the latest timestamp.

### Property 8: Search Result Relevance Ordering
FOR ALL search queries, results returned by the Vector_Database SHALL be ordered by descending relevance score, where relevance is measured by embedding similarity.

### Property 9: Session Token Uniqueness
FOR ALL active sessions, each session token SHALL be unique across all Users and SHALL NOT be reused after invalidation.

### Property 10: Analytics Calculation Consistency
FOR ALL Users, the sum of mastery percentages across all concepts in a workspace divided by the number of concepts SHALL equal the workspace mastery percentage displayed on the Dashboard.

### Property 11: Demo Data Seeding Idempotence
FOR ALL executions of the seeding script, running the script multiple times SHALL produce the same database state (same workspaces, concepts, and users with identical identifiers).

### Property 12: Rate Limit Enforcement
FOR ALL API endpoints with rate limits, if a User makes N requests where N exceeds the limit within the time window, then request N+1 SHALL be rejected with a rate limit error.

### Property 13: Graph Node-Concept Bijection
FOR ALL workspaces, there SHALL exist a one-to-one correspondence between concepts in the database and nodes in the knowledge graph visualization, with a maximum of 20 nodes per workspace.

### Property 14: State Persistence and Recovery
FOR ALL Learning_Journeys, if a User exits and then resumes the journey, the restored state SHALL match the state at the time of exit, including mode selections and Context_Store data.

### Property 15: Embedding-Concept Synchronization
FOR ALL concepts, if a concept exists in the database, then a corresponding embedding SHALL exist in the Vector_Database, and if a concept is deleted, its embedding SHALL also be deleted.

### Property 16: AI Context Consistency
FOR ALL Learning_Journeys, the Context_Store SHALL maintain a JSON record per user-workspace-concept combination, and all AI-generated content SHALL use this context to ensure consistency across modes.

### Property 17: NetworkX Graph Export Validity
FOR ALL knowledge graphs, exporting from NetworkX to Graph_JSON and importing back to NetworkX SHALL produce a graph with identical nodes, edges, and attributes.
