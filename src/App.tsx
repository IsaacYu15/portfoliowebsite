import Header from "./sections/header/Header";
import Project from "./sections/project/Project";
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
          <main>
            <Header />
            <Project />
          </main>
        ) : (
          <ProjectPage key={route.slug} slug={route.slug} />
        )}
        <footer id="contact" aria-label="Contact">
          <Contact />
        </footer>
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
