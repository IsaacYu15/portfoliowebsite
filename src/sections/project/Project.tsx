import Card from "../../components/Card";
import data from "./data";

const Project = () => {
  return (
    <section
      id="projects"
      aria-labelledby="projects-heading"
      className="flex flex-col gap-8 pt-8"
    >
      <h2
        id="projects-heading"
        className="text-[2rem] font-extrabold min-[961px]:text-[2.75rem]"
      >
        Projects
      </h2>
      <div className="grid grid-cols-1 gap-4 min-[481px]:grid-cols-2">
        {data.map((project) => (
          <Card key={project.link} project={project} />
        ))}
      </div>
    </section>
  );
};

export default Project;
