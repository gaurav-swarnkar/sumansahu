import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import ProjectContent from "../components/ProjectContent";
import SectionShell from "../components/SectionShell";
import { projects } from "../data/projects";
import { notFound, pages } from "../data/seo";
import { usePageMeta } from "../lib/usePageMeta";

/*
 * One project. The content comes from src/pages/projects/; menu entries from src/data/projects.ts.
 * Projects with an `earlierVersion` keep their older page at ?v=2.
 */
export default function ProjectDetailPage() {
  const navigate = useNavigate();
  const { projectId } = useParams();
  const [params] = useSearchParams();
  const found = projects.find((p) => p.id === projectId);
  const showEarlier = params.get("v") === "2" && !!found?.earlierVersion;
  const project = showEarlier ? { ...found!, ...found!.earlierVersion } : found;

  // the older page stays out of search, so it does not compete with the current one
  usePageMeta(project ? { ...pages[`/project/${project.id}`], noindex: showEarlier } : notFound, `/project/${projectId}`);

  if (!project) {
    return (
      <section className="relative min-h-screen w-full overflow-hidden bg-page flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-4xl font-bold text-ink mb-4">Project Not Found</h1>
          <button
            onClick={() => navigate("/projects")}
            className="px-6 py-3 bg-brand text-white rounded-lg hover:bg-brand-600"
          >
            Back to Projects
          </button>
        </div>
      </section>
    );
  }

  return (
    <SectionShell
      key={showEarlier ? "earlier" : "current"}
      title={project.word}
      sections={project.contents}
      back={{ to: "/projects", label: "Back to projects" }}
      slides={project.presentation}
      projectId={project.id}
    >
      {(parts) => <ProjectContent project={project} {...parts} />}
    </SectionShell>
  );
}
