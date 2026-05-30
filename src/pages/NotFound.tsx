import { useLocation } from "react-router-dom";
import { useEffect } from "react";

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error("404:", location.pathname);
  }, [location.pathname]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background circuit-bg">
      <div className="text-center px-6">
        <p className="font-mono-dev text-sm tracking-widest text-primary mb-4">// ERROR 404</p>
        <h1 className="text-8xl md:text-9xl font-extrabold text-gradient mb-4">404</h1>
        <p className="text-xl text-muted-foreground mb-8">This page doesn't exist in our universe.</p>
        <a href="/" className="glow-btn text-base">
          ← Back to Home
        </a>
      </div>
    </div>
  );
};

export default NotFound;
