import Header from "./sections/header/Header";
import Project from "./sections/project/Project";
import Experiences from "./sections/experiences/Experiences";
import Contact from "./sections/contact/Contact";
import SiteNav from "./sections/header/SiteNav";
import { ProjectNavigationProvider, useProjectNavigation } from "./navigation/ProjectNavigation";
import ProjectPage from "./pages/ProjectPage";

const Portfolio = () => {
  const { route } = useProjectNavigation();
  return (
    <>
      <SiteNav />
      <div className="page-view" data-page-view>
        {route.kind === "home" ? (
          <main className="mx-auto w-[95%] pb-8 min-[481px]:w-[84%]">
            <Header />
            <Project />
            <Experiences />
            <footer id="contact" aria-label="Contact">
              <Contact />
            </footer>
          </main>
        ) : (
          <ProjectPage key={route.slug} slug={route.slug} />
        )}
      </div>
    </>
  );
};

const App = () => (
  <ProjectNavigationProvider>
    <Portfolio />
  </ProjectNavigationProvider>
);
export default App;
