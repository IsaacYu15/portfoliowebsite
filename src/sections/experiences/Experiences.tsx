import Bubble from "../../components/Bubble";
import experiencesData from "./data";

const newestFirst = [...experiencesData].reverse();

function Experiences() {
  return (
    <section
      id="experiences"
      aria-labelledby="experiences-heading"
      className="relative flex flex-col gap-8 pt-16"
    >
      <h2
        id="experiences-heading"
        className="text-[2rem] font-extrabold min-[961px]:text-[2.75rem]"
      >
        Experiences
      </h2>
      <div className="flex flex-col gap-8">
        {newestFirst.map((experience) => (
          <Bubble key={experience.company} experience={experience} />
        ))}
      </div>
    </section>
  );
}

export default Experiences;
