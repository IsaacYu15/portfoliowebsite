import headshot from "../../assets/headshot4.png";
import Contact from "../contact/Contact";

const Header = () => {

  return (
    <header id="header" className="flex min-h-dvh w-full items-center py-12">
      <div className="flex w-full items-start justify-between gap-6">
        <div className="flex w-full flex-col gap-4 min-[960px]:w-fit">
          <h1 className="w-fit font-display text-[clamp(4rem,8vw,7rem)] font-medium leading-normal">
            ISAAC YU
          </h1>
          <p className="text-pine">
            Studying Systems Design Engineering at the University of Waterloo.{" "}
            <br /> A software engineer that likes to build in the realms of
            research, <br /> games, tech-art and full stack applications.
          </p>
          <Contact />
        </div>
        <img
          className="hidden aspect-square w-[30%] rounded-3xl object-cover opacity-70 min-[960px]:block"
          src={headshot}
          alt="Isaac Yu"
        />
      </div>
    </header>
  );
};

export default Header;
