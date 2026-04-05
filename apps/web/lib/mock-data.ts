export interface WorkspaceSummary {
  id: string;
  name: string;
  description: string;
  progress: number;
}

export interface ConceptItem {
  id: string;
  name: string;
}

export interface StoryQuestion {
  id: string;
  prompt: string;
  type: "short-answer" | "multiple-choice";
  options?: string[];
}

export interface TutorMessageSeed {
  id: string;
  role: "assistant" | "user";
  content: string;
}

export interface QuizQuestion {
  id: string;
  prompt: string;
  type: "single" | "multiple" | "short";
  options?: string[];
  correctAnswer: string | string[];
  explanation: string;
}

export interface ConceptLearningContent {
  storyScenario: string;
  storyQuestions: StoryQuestion[];
  tutorText: string;
  tutorSeedMessages: TutorMessageSeed[];
  quizQuestions: QuizQuestion[];
  microLessons: MicroLessonItem[];
  mindmap: MindmapGraph;
}

export interface MicroLessonItem {
  conceptId: string;
  title: string;
  summary: string;
}

export interface MindmapNodeItem {
  id: string;
  label: string;
  progress: "mastered" | "in-progress" | "not-started";
  x: number;
  y: number;
}

export interface MindmapEdgeItem {
  id: string;
  source: string;
  target: string;
  label: string;
}

export interface MindmapGraph {
  nodes: MindmapNodeItem[];
  edges: MindmapEdgeItem[];
}

export interface TopicItem {
  id: string;
  name: string;
  concepts: ConceptItem[];
}

export interface WorkspaceDetail extends WorkspaceSummary {
  topics: TopicItem[];
}

const genericTopics: TopicItem[] = [
  {
    id: "chapter-1",
    name: "Chapter 1",
    concepts: [
      { id: "concept-1", name: "Concept 1" },
      { id: "concept-2", name: "Concept 2" },
      { id: "concept-3", name: "Concept 3" },
    ],
  },
  {
    id: "chapter-2",
    name: "Chapter 2",
    concepts: [
      { id: "concept-4", name: "Concept 4" },
      { id: "concept-5", name: "Concept 5" },
      { id: "concept-6", name: "Concept 6" },
    ],
  },
];

const defaultLearningContent: ConceptLearningContent = {
  storyScenario:
    "You are helping a friend design a safer city bus ride. Every sudden stop, turn, or acceleration changes how passengers feel motion. Your job is to explain what is happening so the team can design handles, seats, and warnings that match the physics.",
  storyQuestions: [
    {
      id: "story-q1",
      prompt: "When the bus suddenly stops, why do standing passengers keep moving forward for a moment?",
      type: "short-answer",
    },
    {
      id: "story-q2",
      prompt: "Which idea best explains why passengers feel pushed backward when the bus accelerates?",
      type: "multiple-choice",
      options: [
        "Gravity increases for a moment",
        "Their bodies resist a change in motion",
        "The floor pulls them upward",
        "Air pressure pushes them back",
      ],
    },
    {
      id: "story-q3",
      prompt: "How could understanding force or acceleration help improve the bus design?",
      type: "short-answer",
    },
  ],
  tutorText:
    "Concept note: Motion changes when forces act on an object. Newton's Laws connect motion, mass, and force, helping us explain why objects speed up, slow down, or keep moving the same way.",
  tutorSeedMessages: [
    {
      id: "assistant-1",
      role: "assistant",
      content:
        "I’m your MemarAI tutor for this concept. Ask for a simpler explanation, an analogy, or a worked example and I’ll guide you through it.",
    },
  ],
  quizQuestions: [
    {
      id: "quiz-q1",
      prompt: "Which statement best matches Newton's First Law?",
      type: "single",
      options: [
        "Objects always move faster unless friction stops them",
        "An object keeps its state of motion unless a net force acts on it",
        "Heavier objects fall more quickly than lighter ones",
        "Every motion needs a continuous push",
      ],
      correctAnswer: "An object keeps its state of motion unless a net force acts on it",
      explanation: "Newton's First Law describes inertia: motion stays unchanged until a net force changes it.",
    },
    {
      id: "quiz-q2",
      prompt: "Select all factors that directly affect acceleration in Newton's Second Law.",
      type: "multiple",
      options: ["Net force", "Mass", "Color", "Volume"],
      correctAnswer: ["Net force", "Mass"],
      explanation: "Acceleration depends on net force and mass through F = ma.",
    },
    {
      id: "quiz-q3",
      prompt: "In one sentence, explain why seat belts matter during a sudden stop.",
      type: "short",
      correctAnswer: "Seat belts apply a force that changes your motion safely during a stop.",
      explanation:
        "A good answer mentions inertia and that the belt provides the force needed to stop your body with the vehicle.",
    },
  ],
  microLessons: [
    {
      conceptId: "newtons-laws",
      title: "Newton's Laws",
      summary: "A three-part framework for describing motion, force, and interactions between objects.",
    },
    {
      conceptId: "force",
      title: "Force",
      summary: "A push or pull that changes motion, direction, or shape when applied to an object.",
    },
    {
      conceptId: "acceleration",
      title: "Acceleration",
      summary: "The rate at which velocity changes, whether by speeding up, slowing down, or turning.",
    },
  ],
  mindmap: {
    nodes: [
      { id: "newtons-laws", label: "Newton's Laws", progress: "mastered", x: 80, y: 80 },
      { id: "force", label: "Force", progress: "in-progress", x: 360, y: 60 },
      { id: "acceleration", label: "Acceleration", progress: "not-started", x: 220, y: 240 },
    ],
    edges: [
      { id: "edge-1", source: "newtons-laws", target: "force", label: "explains" },
      { id: "edge-2", source: "force", target: "acceleration", label: "causes" },
      { id: "edge-3", source: "newtons-laws", target: "acceleration", label: "predicts" },
    ],
  },
};

const conceptLearningContent: Record<string, Partial<ConceptLearningContent>> = {
  "newtons-laws": {
    storyScenario:
      "You are advising a robotics club after their delivery cart keeps jerking forward and backward in the hallway. They need to understand motion and force before the next school demo.",
    tutorText:
      "Concept note: Newton's Laws explain how motion behaves, what changes it, and how interactions between objects always come in paired forces.",
    microLessons: [
      {
        conceptId: "newtons-laws",
        title: "First Law: Inertia",
        summary: "Objects keep their current state of motion unless a net force changes it.",
      },
      {
        conceptId: "force",
        title: "Second Law: Net Force",
        summary: "Acceleration depends on the size of the net force and the object's mass.",
      },
      {
        conceptId: "acceleration",
        title: "Third Law: Interactions",
        summary: "For every action force, there is an equal and opposite reaction force.",
      },
    ],
  },
  force: {
    storyScenario:
      "A football coach wants to understand why some passes feel stronger and why collisions affect players differently. You are helping turn those moments into a lesson on force.",
    tutorText:
      "Concept note: Force is a push or pull that can change motion, shape, or direction. We usually describe it with magnitude and direction.",
    microLessons: [
      {
        conceptId: "force",
        title: "What Force Means",
        summary: "Force describes interactions that can speed up, slow down, or redirect objects.",
      },
      {
        conceptId: "acceleration",
        title: "Force and Motion Change",
        summary: "A larger net force usually creates a larger acceleration when mass stays the same.",
      },
      {
        conceptId: "newtons-laws",
        title: "Force in Context",
        summary: "Newton's Laws help explain how and why forces produce visible motion changes.",
      },
    ],
  },
  acceleration: {
    storyScenario:
      "You are testing a new electric scooter and comparing how gently or sharply it speeds up in different settings. Your observations will help explain acceleration in everyday life.",
    tutorText:
      "Concept note: Acceleration measures how quickly velocity changes, whether from speeding up, slowing down, or turning.",
    microLessons: [
      {
        conceptId: "acceleration",
        title: "Acceleration Basics",
        summary: "Acceleration is any change in velocity, not just getting faster in a straight line.",
      },
      {
        conceptId: "force",
        title: "Forces Behind Acceleration",
        summary: "Acceleration happens because a net force acts on an object.",
      },
      {
        conceptId: "newtons-laws",
        title: "Connecting the Laws",
        summary: "Newton's Laws connect force, inertia, and acceleration into one mental model.",
      },
    ],
  },
};

export const workspaces: WorkspaceDetail[] = [
  {
    id: "physics",
    name: "Physics",
    description: "Explore motion, force, and the laws that explain how the world moves.",
    progress: 72,
    topics: [
      {
        id: "mechanics",
        name: "Mechanics",
        concepts: [
          { id: "newtons-laws", name: "Newton's Laws" },
          { id: "force", name: "Force" },
          { id: "acceleration", name: "Acceleration" },
        ],
      },
      {
        id: "energy",
        name: "Energy",
        concepts: [
          { id: "work", name: "Work" },
          { id: "kinetic-energy", name: "Kinetic Energy" },
          { id: "potential-energy", name: "Potential Energy" },
        ],
      },
    ],
  },
  {
    id: "biology",
    name: "Biology",
    description: "Build intuition for living systems through concepts, visuals, and review.",
    progress: 58,
    topics: [
      {
        id: "cell-biology",
        name: "Cell Biology",
        concepts: [
          { id: "cell-structure", name: "Cell Structure" },
          { id: "membrane-transport", name: "Membrane Transport" },
          { id: "organelles", name: "Organelles" },
        ],
      },
      {
        id: "genetics",
        name: "Genetics",
        concepts: [
          { id: "dna", name: "DNA" },
          { id: "inheritance", name: "Inheritance" },
          { id: "mutation", name: "Mutation" },
        ],
      },
    ],
  },
  {
    id: "math",
    name: "Math",
    description: "Practice foundational problem-solving with structured concept pathways.",
    progress: 41,
    topics: [
      {
        id: "algebra",
        name: "Algebra",
        concepts: [
          { id: "linear-equations", name: "Linear Equations" },
          { id: "functions", name: "Functions" },
          { id: "inequalities", name: "Inequalities" },
        ],
      },
      {
        id: "calculus",
        name: "Calculus",
        concepts: [
          { id: "limits", name: "Limits" },
          { id: "derivatives", name: "Derivatives" },
          { id: "integrals", name: "Integrals" },
        ],
      },
    ],
  },
];

export function getWorkspaceById(id: string) {
  const existingWorkspace = workspaces.find((workspace) => workspace.id === id);

  if (existingWorkspace) {
    return existingWorkspace;
  }

  return {
    id,
    name: id
      .replace(/^workspace-/, "")
      .replace(/^custom-/, "")
      .split("-")
      .filter(Boolean)
      .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
      .join(" ") || "New Workspace",
    description: "A custom workspace ready for concept extraction and guided learning.",
    progress: 0,
    topics: genericTopics.map((topic) => ({
      ...topic,
      concepts: topic.concepts.map((concept) => ({ ...concept })),
    })),
  };
}

export function getConceptByIds(workspaceId: string, conceptId: string) {
  const workspace = getWorkspaceById(workspaceId);

  if (!workspace) {
    return null;
  }

  for (const topic of workspace.topics) {
    const concept = topic.concepts.find((item) => item.id === conceptId);

    if (concept) {
      return {
        workspace,
        topic,
        concept,
        learningContent: {
          ...defaultLearningContent,
          ...conceptLearningContent[conceptId],
        },
      };
    }
  }

  return null;
}
