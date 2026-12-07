import { useLocation } from "react-router-dom";
import { useEffect } from "react";
import { ArrowLeft } from "lucide-react";

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error("404:", location.pathname);
  }, [location.pathname]);

  return (
    <div className="relative isolate flex min-h-screen items-center justify-center overflow-hidden bg-background">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="hero-aurora" />
        <div className="grid-lines absolute inset-0" />
      </div>
      <div className="px-6 text-center">
        <p className="eyebrow mb-6 justify-center">Error 404</p>
        <h1 className="text-[8rem] font-medium leading-none tracking-[-0.06em] md:text-[11rem]">
          <span className="font-serif font-normal italic text-accent-gradient pr-[0.06em]">404</span>
        </h1>
        <p className="mb-10 mt-4 text-xl text-muted-foreground">This page doesn't exist in our universe.</p>
        <a href="/" className="btn-primary">
          <ArrowLeft /> Back to home
        </a>
      </div>
    </div>
  );
};

export default NotFound;
