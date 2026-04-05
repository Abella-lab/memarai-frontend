export type ConceptProgress = "not-started" | "in-progress" | "mastered";

export interface MockGraphNode {
  id: string;
  label: string;
  chapter: string;
  prerequisites: string[];
  progress: ConceptProgress;
}

export interface WorkspaceGraphChapter {
  id: string;
  title: string;
  concepts: MockGraphNode[];
}

export interface WorkspaceGraph {
  chapters: WorkspaceGraphChapter[];
  nodes: MockGraphNode[];
}

const baseGraphs: Record<string, MockGraphNode[]> = {
  physics: [
    {
      id: "newtons-laws",
      label: "Newton's Laws",
      chapter: "Mechanics",
      prerequisites: [],
      progress: "in-progress",
    },
    {
      id: "force",
      label: "Force",
      chapter: "Mechanics",
      prerequisites: ["newtons-laws"],
      progress: "not-started",
    },
    {
      id: "acceleration",
      label: "Acceleration",
      chapter: "Mechanics",
      prerequisites: ["force"],
      progress: "mastered",
    },
    {
      id: "work",
      label: "Work",
      chapter: "Energy",
      prerequisites: ["force"],
      progress: "not-started",
    },
    {
      id: "kinetic-energy",
      label: "Kinetic Energy",
      chapter: "Energy",
      prerequisites: ["work"],
      progress: "in-progress",
    },
    {
      id: "potential-energy",
      label: "Potential Energy",
      chapter: "Energy",
      prerequisites: ["work"],
      progress: "not-started",
    },
  ],
  biology: [
    {
      id: "cell-structure",
      label: "Cell Structure",
      chapter: "Cell Biology",
      prerequisites: [],
      progress: "mastered",
    },
    {
      id: "membrane-transport",
      label: "Membrane Transport",
      chapter: "Cell Biology",
      prerequisites: ["cell-structure"],
      progress: "in-progress",
    },
    {
      id: "organelles",
      label: "Organelles",
      chapter: "Cell Biology",
      prerequisites: ["cell-structure"],
      progress: "not-started",
    },
    {
      id: "dna",
      label: "DNA",
      chapter: "Genetics",
      prerequisites: [],
      progress: "in-progress",
    },
    {
      id: "inheritance",
      label: "Inheritance",
      chapter: "Genetics",
      prerequisites: ["dna"],
      progress: "not-started",
    },
    {
      id: "mutation",
      label: "Mutation",
      chapter: "Genetics",
      prerequisites: ["dna"],
      progress: "not-started",
    },
  ],
  math: [
    {
      id: "linear-equations",
      label: "Linear Equations",
      chapter: "Algebra",
      prerequisites: [],
      progress: "in-progress",
    },
    {
      id: "functions",
      label: "Functions",
      chapter: "Algebra",
      prerequisites: ["linear-equations"],
      progress: "not-started",
    },
    {
      id: "inequalities",
      label: "Inequalities",
      chapter: "Algebra",
      prerequisites: ["linear-equations"],
      progress: "mastered",
    },
    {
      id: "limits",
      label: "Limits",
      chapter: "Calculus",
      prerequisites: ["functions"],
      progress: "not-started",
    },
    {
      id: "derivatives",
      label: "Derivatives",
      chapter: "Calculus",
      prerequisites: ["limits"],
      progress: "in-progress",
    },
    {
      id: "integrals",
      label: "Integrals",
      chapter: "Calculus",
      prerequisites: ["derivatives"],
      progress: "not-started",
    },
  ],
};

function buildGraph(nodes: MockGraphNode[]): WorkspaceGraph {
  const chapters = nodes.reduce<WorkspaceGraphChapter[]>((accumulator, node) => {
    const existingChapter = accumulator.find((chapter) => chapter.title === node.chapter);

    if (existingChapter) {
      existingChapter.concepts.push(node);
      return accumulator;
    }

    accumulator.push({
      id: node.chapter.toLowerCase().replace(/\s+/g, "-"),
      title: node.chapter,
      concepts: [node],
    });

    return accumulator;
  }, []);

  return {
    chapters,
    nodes,
  };
}

export class MockGraphService {
  parseWorkspace(workspaceId: string, uploadedFiles: string[] = []): WorkspaceGraph {
    const baseNodes = baseGraphs[workspaceId] ?? baseGraphs.physics;

    const nodes = baseNodes.map((node, index) => {
      const fileCount = uploadedFiles.length;
      const progressOptions: ConceptProgress[] = ["not-started", "in-progress", "mastered"];
      const progress = progressOptions[(index + fileCount) % progressOptions.length];

      return {
        ...node,
        progress,
      };
    });

    return buildGraph(nodes);
  }
}

export const mockGraphService = new MockGraphService();
