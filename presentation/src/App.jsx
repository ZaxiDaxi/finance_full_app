import React, { useEffect, useState, useRef } from "react";
import { MotionConfig, motion, useReducedMotion } from "framer-motion";
import {
  ChevronLeft,
  ChevronRight,
  Maximize,
  Minimize,
  Grid2X2,
  NotebookPen,
  X,
} from "lucide-react";
import { slides, sections, topicCode } from "./data/deck";
import { Brand } from "./components/UI";
const number = (n) => String(n + 1).padStart(2, "0");
const readIndex = () =>
  Math.max(
    0,
    slides.findIndex((s) => s.id === location.hash.slice(1)),
  );
const dimensions = () => ({
  small: innerWidth < 760 || innerWidth / innerHeight < 1.12,
  scale: Math.min(innerWidth / 1440, innerHeight / 810),
  bodyScale: Math.min(innerWidth / 1440, Math.max(1, innerHeight - 142) / 662),
});
function Tool({ label, onClick, children, disabled }) {
  return (
    <button
      className="tool"
      aria-label={label}
      title={label}
      onClick={onClick}
      disabled={disabled}
    >
      {children}
    </button>
  );
}
export default function App() {
  const [index, setIndex] = useState(readIndex),
    [all, setAll] = useState(true),
    [view, setView] = useState(dimensions),
    [panel, setPanel] = useState(""),
    [full, setFull] = useState(false),
    [notice, setNotice] = useState("");
  const dialog = useRef(null),
    reduce = useReducedMotion(),
    slide = slides[index];
  const nextIndex = (direction) => {
    let i = index + direction;
    while (i >= 0 && i < slides.length && !all && slides[i].reference)
      i += direction;
    return i;
  };
  const prev = nextIndex(-1),
    next = nextIndex(1);
  function toggleTrack() {
    if (all && slide.reference)
      go(slides.findIndex((s) => s.topic === slide.topic && !s.reference));
    setAll(!all);
  }
  function go(i) {
    const next = Math.max(0, Math.min(slides.length - 1, i));
    if (slides[next].reference) setAll(true);
    location.hash = slides[next].id;
    setIndex(next);
    setPanel("");
  }
  useEffect(() => {
    const resize = () => setView(dimensions()),
      sync = () => {
        const current = readIndex();
        setIndex(current);
        if (slides[current].reference) setAll(true);
        setPanel("");
      },
      fs = () => setFull(Boolean(document.fullscreenElement));
    window.addEventListener("resize", resize);
    window.addEventListener("hashchange", sync);
    document.addEventListener("fullscreenchange", fs);
    return () => {
      window.removeEventListener("resize", resize);
      window.removeEventListener("hashchange", sync);
      document.removeEventListener("fullscreenchange", fs);
    };
  }, []);
  useEffect(() => {
    if (panel) dialog.current.showModal();
    else dialog.current.close();
  }, [panel]);
  useEffect(() => {
    function key(e) {
      if (panel || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === " " && e.target.closest?.("button,a,input")) return;
      const dest = {
        ArrowRight: next,
        ArrowLeft: prev,
        " ": next,
        Home: 0,
        End: slides.length - 1,
      }[e.key];
      if (dest !== undefined) {
        e.preventDefault();
        go(dest);
      }
    }
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [index, panel, all]);
  async function fullscreen() {
    try {
      if (full) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
      setNotice("");
    } catch {
      setNotice("Fullscreen is unavailable in this browser.");
    }
  }
  return (
    <MotionConfig reducedMotion="user">
      <div className="stage">
        <div
          className={"deck " + (view.small ? "compact" : "")}
          style={
            view.small
              ? undefined
              : { transform: "translate(-50%, -50%) scale(" + view.scale + ")" }
          }
        >
          <header className="topbar">
            <Brand />
            <div className="section-name">
              <span className="block text-xs text-muted">{slide.section}</span>
              <strong className="text-mint">
                {String(slide.topic).padStart(2, "0")}
              </strong>
              　{slide.headline}
            </div>
            <div className="ml-auto flex items-center gap-3">
              <button
                className="track"
                title="Toggle inclusion of technical reference slides"
                aria-pressed={all}
                onClick={toggleTrack}
              >
                {all ? "Full deck" : "Main talk"}
              </button>
              <Tool label="Slide overview" onClick={() => setPanel("overview")}>
                <Grid2X2 />
              </Tool>
              <Tool label="Presenter notes" onClick={() => setPanel("notes")}>
                <NotebookPen />
              </Tool>
              <Tool
                label={full ? "Exit fullscreen" : "Enter fullscreen"}
                onClick={fullscreen}
              >
                {full ? <Minimize /> : <Maximize />}
              </Tool>
            </div>
          </header>
          <main key={index} className="slide">
            <motion.div
              className="slide-canvas"
              style={view.small ? { zoom: view.bodyScale } : undefined}
              initial={{ opacity: reduce ? 1 : 0.45, y: reduce ? 0 : 5 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2 }}
            >
              <slide.Component {...slide.props} />
            </motion.div>
          </main>
          <footer className="foot">
            <span className="counter" aria-live="polite">
              {number(index)}{" "}
              <span className="text-muted">/ {slides.length}</span>
            </span>
            <div className="progress" aria-label="Presentation progress">
              {slides
                .filter((s) => s.part === 1)
                .map((s) => (
                  <button
                    key={s.title}
                    title={s.title}
                    aria-label={"Go to topic " + s.topic}
                    aria-current={s.topic === slide.topic ? "step" : undefined}
                    className={s.topic <= slide.topic ? "done" : ""}
                    onClick={() => go(slides.indexOf(s))}
                  />
                ))}
            </div>
            <span className="foot-title">
              <b className="text-mint">{topicCode(slide)}</b> ·{" "}
              {slide.reference ? slide.title : slide.section}
              {slide.reference ? " · Reference" : ""}
            </span>
            <Tool
              label="Previous slide"
              disabled={prev < 0}
              onClick={() => go(prev)}
            >
              <ChevronLeft />
            </Tool>
            <Tool
              label="Next slide"
              disabled={next >= slides.length}
              onClick={() => go(next)}
            >
              <ChevronRight />
            </Tool>
          </footer>
          {notice && (
            <button className="notice" onClick={() => setNotice("")}>
              {notice} ×
            </button>
          )}
        </div>
      </div>
      <dialog
        ref={dialog}
        onCancel={() => setPanel("")}
        onClick={(e) => {
          if (e.target === dialog.current) setPanel("");
        }}
      >
        <div className="modal">
          <div className="mb-6 flex items-center justify-between gap-5">
            <h2 className="text-2xl font-semibold">
              {panel === "overview" ? "Slide overview" : "Presenter notes"}
            </h2>
            <Tool label="Close" onClick={() => setPanel("")}>
              <X />
            </Tool>
          </div>
          {panel === "overview" ? (
            <div>
              {sections.map((section) => (
                <section key={section}>
                  <h3
                    className={
                      "overview-section " +
                      (section === slide.section ? "text-mint" : "text-muted")
                    }
                  >
                    {sections.indexOf(section) + 1} · {section}
                  </h3>
                  <div className="overview">
                    {slides
                      .filter((s) => s.section === section)
                      .map((s) => (
                        <button
                          aria-current={s === slide ? "step" : undefined}
                          key={s.title}
                          onClick={() => go(slides.indexOf(s))}
                        >
                          <small>
                            {topicCode(s)} ·{" "}
                            {s.reference ? "Reference" : "Main talk"}
                          </small>
                          {s.title}
                        </button>
                      ))}
                  </div>
                </section>
              ))}
            </div>
          ) : (
            <>
              <small>
                Slide {number(index)} · {slide.time}
              </small>
              <h3>{slide.title}</h3>
              <p className="body mt-4">{slide.notes}</p>
            </>
          )}
        </div>
      </dialog>
    </MotionConfig>
  );
}
