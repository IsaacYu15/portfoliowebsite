import type { Project } from "../types";

interface CardProps {
  project: Project;
}

const Card = ({ project }: CardProps) => {

  return (
    <a
      className="group relative block w-full min-w-0 rounded-3xl bg-ink p-4 transition-transform duration-250 motion-safe:hover:scale-[1.025] motion-safe:focus-visible:scale-[1.025]"
      href={project.link}
      target="_blank"
      rel="noopener noreferrer"
    >
      <div className="pointer-events-none flex w-full items-center gap-12">
        {project.source.map((source, index) => (
          <img
            key={source}
            className={`aspect-[1.5] w-full min-w-0 flex-1 rounded-2xl object-cover ${
              index === 0 ? "block" : "hidden min-[481px]:block"
            }`}
            src={source}
            alt={`${project.title} preview${index > 0 ? ` ${index + 1}` : ""}`}
            loading="lazy"
          />
        ))}
      </div>
      <div className="flex w-full flex-col items-start pt-4">
        <h3 className="text-xl font-bold text-paper underline transition-colors duration-250 group-hover:text-sage group-focus-visible:text-sage min-[481px]:text-2xl">
          {project.title}
        </h3>
        <p className="text-[0.85rem] text-mist min-[961px]:text-base">
          {project.desc}
        </p>
      </div>
    </a>
  );
};

export default Card;
