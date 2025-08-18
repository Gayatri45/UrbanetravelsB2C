import React from "react";
// import { motion } from "framer-motion";
import useInView from "../helpers/useInView.jsx";

function AnimationReveal({ disabled, children }) {
  if (disabled) {
    return <>{children}</>;
  }

  if (!Array.isArray(children)) children = [children];

  const directions = ["left", "right"];
  const childrenWithAnimation = children.map((child, i) => {
    return (
      <AnimatedSlideInComponent key={i} direction={directions[i % directions.length]}>
        {child}
      </AnimatedSlideInComponent>
    );
  });
  return <>{childrenWithAnimation}</>;
}

function AnimatedSlideInComponent({ direction = "left", offset = 30, children }) {
  const [ref, inView] = useInView({ margin: `-${offset}px 0px 0px 0px` });

  const x = { target: "0%" };

  if (direction === "left") x.initial = "-150%";
  else x.initial = "150%";

  return (
    <div ref={ref} className="overflow-hidden">
      <section
        initial={{ x: x.initial }}
        animate={{ 
          x: inView && x.target,
          transitionEnd: {
            x: inView && 0
          }
        }}
        transition={{ type: "spring", damping: 19 }}
      >
        {children}
      </section>
    </div>
  );
}

export default function AppWrapper(props) {
  return (
    <div className="min-h-screen text-gray700 overflow-hidden font-sans">
      <AnimationReveal {...props} />
    </div>
  );
}
