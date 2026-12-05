import ProjectCard from "../../components/ProjectCard";
import data from "./data";
import "./ProjectFeed.css";

const Project = () => {
  return (
    <section
      id="projects"
      aria-label="Projects"
      className="project-section"
    >
      <div className="project-feed">
        {data.map((project) => (
          <ProjectCard key={project.link} project={project} />
        ))}
      </div>
    </section>
  );
};

export default Project;
