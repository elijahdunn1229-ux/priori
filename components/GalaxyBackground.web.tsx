
const css = `
.priori-galaxy {
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  z-index: 0;
  overflow: hidden;
  pointer-events: none;
  isolation: isolate;
  background: #06040e;
}
  }

  .priori-nebula {
    position: absolute;
    inset: -35%;
    mix-blend-mode: screen;
    animation: priori-flow 32s ease-in-out infinite alternate;
    will-change: transform;
  }

  .priori-nebula-one {
    background:
      radial-gradient(
        ellipse at 35% 60%,
        #a344d166,
        transparent 23%
      ),
      radial-gradient(
        ellipse at 48% 48%,
        #7135ad88,
        transparent 30%
      ),
      radial-gradient(
        ellipse at 65% 25%,
        #47249d77,
        transparent 27%
      );

    filter: blur(18px);
  }

  .priori-nebula-two {
    background:
      radial-gradient(
        ellipse at 60% 60%,
        #ce56c144,
        transparent 17%
      ),
      radial-gradient(
        ellipse at 30% 40%,
        #4932bd66,
        transparent 27%
      ),
      radial-gradient(
        ellipse at 75% 40%,
        #9b59ed55,
        transparent 25%
      );

    filter: blur(25px);
    animation-duration: 43s;
    animation-direction: alternate-reverse;
  }

  .priori-dust {
    position: absolute;
    inset: -25%;
    width: 150%;
    height: 150%;
    opacity: 0.35;
    mix-blend-mode: screen;
    animation: priori-flow 48s ease-in-out infinite alternate;
    will-change: transform;
  }

  .priori-star {
    position: absolute;
    border-radius: 50%;
    background: #e8dcff;
    animation: priori-twinkle 6s ease-in-out infinite alternate;
  }

  @keyframes priori-flow {
    0% {
      transform:
        translate(-7%, 6%)
        rotate(-18deg)
        scale(1);
    }

    50% {
      transform:
        translate(4%, -3%)
        rotate(-5deg)
        scale(1.12);
    }

    100% {
      transform:
        translate(9%, -7%)
        rotate(12deg)
        scale(1.2);
    }
  }

  @keyframes priori-twinkle {
    0% {
      opacity: 0.15;
    }

    100% {
      opacity: 0.95;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .priori-nebula,
    .priori-dust,
    .priori-star {
      animation: none;
    }

    .priori-star {
      opacity: 0.5;
    }
  }
`;

let seed = 871;

function random() {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
}

const stars = Array.from({ length: 480 }, (_, i) => {
  const size =
    i % 31 === 0
      ? 2.3
      : i % 7 === 0
        ? 1.4
        : 0.7;

  return {
    id: i,
    x: random() * 100,
    y: random() * 100,
    size,
    delay: random() * 10,
    duration: 4 + random() * 9,
  };
});

export default function GalaxyBackground() {
  return (
    <div
      className="priori-galaxy"
      aria-hidden="true"
    >
      <style>{css}</style>

      {/* Flowing nebula layers */}

      <div className="priori-nebula priori-nebula-one" />

      <div className="priori-nebula priori-nebula-two" />

      {/* Textured cosmic dust */}

      <svg
        className="priori-dust"
        viewBox="0 0 600 600"
        preserveAspectRatio="none"
      >
        <defs>
          <filter id="priori-cloud-texture">
            <feTurbulence
              type="fractalNoise"
              baseFrequency=".009 .021"
              numOctaves={5}
              seed={17}
            />

            <feColorMatrix
              type="matrix"
              values="
                0 0 0 .8 0
                0 0 0 .25 0
                0 0 0 1 0
                1.2 0 0 0 -.48
              "
            />

            <feGaussianBlur stdDeviation={1.2} />
          </filter>

          <radialGradient id="priori-cloud-mask">
            <stop
              offset="0%"
              stopColor="white"
            />

            <stop
              offset="100%"
              stopColor="black"
            />
          </radialGradient>

          <mask id="priori-dust-mask">
            <ellipse
              cx={300}
              cy={300}
              rx={300}
              ry={260}
              fill="url(#priori-cloud-mask)"
            />
          </mask>
        </defs>

        <rect
          width={600}
          height={600}
          filter="url(#priori-cloud-texture)"
          mask="url(#priori-dust-mask)"
        />
      </svg>

      {/* Independent twinkling stars */}

      {stars.map((star) => (
        <div
          key={star.id}
          className="priori-star"
          style={{
            left: `${star.x}%`,
            top: `${star.y}%`,
            width: star.size,
            height: star.size,
            animationDelay: `-${star.delay}s`,
            animationDuration: `${star.duration}s`,
            boxShadow: `0 0 ${star.size * 3}px #c9adff`,
          }}
        />
      ))}
    </div>
  );
}
