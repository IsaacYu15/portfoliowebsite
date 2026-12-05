import type { Experience } from "../types";

interface BubbleProps {
  experience: Experience;
}

function Bubble({ experience }: BubbleProps) {
  return (
    <article className="w-full border-l-2 border-moss pl-4 transition-colors duration-250 hover:border-sage">
      <div className="flex w-full items-center gap-4 min-[961px]:w-[calc(50%-16px)]">
        <img
          className="hidden size-16 shrink-0 rounded-2xl object-contain min-[601px]:block"
          src={experience.source}
          alt=""
          loading="lazy"
        />
        <div className="flex flex-col items-start gap-[0.2rem] text-left">
          <h3 className="text-xl font-semibold min-[481px]:text-2xl">
            {experience.company}
          </h3>
          <p className="text-pine">{experience.position}</p>
        </div>
      </div>
    </article>
  );
}

export default Bubble;
