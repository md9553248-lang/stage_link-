import { useEffect, useRef, useState } from "react";

// Fait apparaître son contenu en douceur, une seule fois, quand on arrive dessus.
export default function Reveal({ children }) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(() => !("IntersectionObserver" in window));

  useEffect(() => {
    if (visible) return undefined;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setVisible(true);
      },
      { rootMargin: "0px 0px -10% 0px" }
    );
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [visible]);

  return (
    <div ref={ref} className={visible ? "reveal reveal-visible" : "reveal"}>
      {children}
    </div>
  );
}
