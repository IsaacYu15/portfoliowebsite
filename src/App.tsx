import Header from "./sections/header/Header";
import Project from "./sections/project/Project";
import Experiences from "./sections/experiences/Experiences";
import Contact from "./sections/contact/Contact";

const App = () => {
  return (
    <main className="mx-auto w-[95%] pb-8 min-[481px]:w-[84%]">
      <Header />
      <Experiences />
      <Project />
      <footer id="contact" aria-label="Contact">
        <Contact />
      </footer>
    </main>
  );
};

export default App;
