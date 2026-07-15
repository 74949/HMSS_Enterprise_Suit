import { useEffect, useState } from "react";
import "../styles/public-home.css";

const BRAND = "Hospital Management Software Solution";

export default function BrandIntro({ onComplete }) {
  const [visibleText, setVisibleText] = useState("");

  useEffect(() => {
    let index = 0;
    const typingTimer = window.setInterval(() => {
      index += 1;
      setVisibleText(BRAND.slice(0, index));
      if (index >= BRAND.length) window.clearInterval(typingTimer);
    }, 55);

    const completeTimer = window.setTimeout(() => {
      onComplete?.();
    }, 3200);

    return () => {
      window.clearInterval(typingTimer);
      window.clearTimeout(completeTimer);
    };
  }, [onComplete]);

  return (
    <div className="hmss-intro" role="status" aria-label="Loading HMSS">
      <div className="hmss-intro-orbit hmss-intro-orbit-one" />
      <div className="hmss-intro-orbit hmss-intro-orbit-two" />
      <div className="hmss-intro-content">
        <div className="hmss-intro-symbol">✚</div>
        <p className="hmss-intro-kicker">HMSS Enterprise Suite</p>
        <h1>
          {visibleText}
          <span className="hmss-cursor" aria-hidden="true" />
        </h1>
        <p className="hmss-intro-subtitle">
          Connected care. Protected information. Better hospital operations.
        </p>
      </div>
    </div>
  );
}
