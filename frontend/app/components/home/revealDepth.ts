// React 19 ref callback. Animate once, leaving the resting layout and each
// component's own hover, carousel and video transforms in control.
export function revealDepth(node: HTMLElement | null) {
  if (!node || !window.IntersectionObserver || !node.animate) return;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  if (reduced.matches) return;

  let animation: Animation | undefined;
  const observer = new IntersectionObserver(
    ([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      if (reduced.matches) return;
      const title = node.tagName === "H2";
      const side =
        entry.boundingClientRect.left + entry.boundingClientRect.width / 2 <
        window.innerWidth / 2
          ? 1
          : -1;
      animation = node.animate(
        [
          {
            transform: title
              ? "perspective(900px) translate3d(0,16px,-24px) rotateX(-14deg)"
              : `perspective(1100px) translate3d(0,28px,-86px) rotateX(8deg) rotateY(${side * 7}deg)`,
          },
          {
            transform:
              "perspective(1100px) translate3d(0,0,0) rotateX(0deg) rotateY(0deg)",
          },
        ],
        {
          duration: title ? 640 : 920,
          easing: "cubic-bezier(.18,.76,.23,1)",
          composite: "add",
        },
      );
    },
    { threshold: 0.06 },
  );
  observer.observe(node);
  return () => {
    observer.disconnect();
    animation?.cancel();
  };
}
