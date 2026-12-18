import { useRef } from "react";
import { useGSAP, gsap } from "../../animations/gsap";

interface PageHeaderProps {
  title: string;
  description: string;
  action?: React.ReactNode;
}

export default function PageHeader({
  title,
  description,
  action,
}: PageHeaderProps) {
  const headerRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      gsap.from(".page-header-content", {
        y: 20,
        opacity: 0,
        duration: 0.7,
        stagger: 0.15,
        ease: "power3.out",
      });
    },
    { scope: headerRef },
  );

  return (
    <div
      ref={headerRef}
      className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center"
    >
      <div>
        <h1 className="page-header-content text-2xl font-semibold text-white">
          {title}
        </h1>

        <p className="page-header-content mt-2 text-sm text-slate-400">
          {description}
        </p>
      </div>

      {action && (
        <div className="page-header-content">
          {action}
        </div>
      )}
    </div>
  );
}