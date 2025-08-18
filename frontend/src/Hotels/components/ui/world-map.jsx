import { useRef, useMemo } from 'react';
import { motion } from 'framer-motion';
import DottedMap from 'dotted-map';
import React from 'react';

const WorldMap = ({ dots, lineColor = '#f97316'}) => {
  const svgRef = useRef(null);
  const containerRef = useRef(null);
  const map = useMemo(() => new DottedMap({ height: '200', grid: 'diagonal' }), []);

  const svgMap = useMemo(
    () =>
      map.getSVG({
        radius: 0.25,
        color: '#FFA500',
        shape: 'circle',
        backgroundColor: 'white', // Matches bg-orange-50
      }),
    [map]
  );

  const projectPoint = (lat, lng) => {
    const x = (lng + 180) * (800 / 360);
    const y = (90 - lat) * (400 / 180);
    return { x, y };
  };

  const projectedDots = useMemo(
    () =>
      dots.map((dot) => ({
        start: projectPoint(dot.start.lat, dot.start.lng),
        end: projectPoint(dot.end.lat, dot.end.lng),
        startImage: dot.start.image,
        endImage: dot.end.image,
      })),
    [dots]
  );

  const createCurvedPath = (start, end) => {
    const midX = (start.x + end.x) / 2;
    const midY = Math.min(start.y, end.y) - 50;
    return `M ${start.x} ${start.y} Q ${midX} ${midY} ${end.x} ${end.y}`;
  };

  const getImagePosition = (x, y) => {
    const left = (x / 800) * 100;
    const top = (y / 400) * 100;
    return { left: `${left}%`, top: `${top}%` };
  };

  return (
    <div
      ref={containerRef}
      className="w-full h-full bg-orange-50 rounded-l-xl relative font-sans overflow-hidden"
    >
      <img
        src={`data:image/svg+xml;utf8,${encodeURIComponent(svgMap)}`}
        className="h-full w-full [mask-image:linear-gradient(to_bottom,transparent,white_10%,white_90%,transparent)] pointer-events-none select-none"
        alt="world map"
        draggable={false}
      />
      <svg
        ref={svgRef}
        viewBox="0 0 800 400"
        className="w-full h-full absolute inset-0 pointer-events-none select-none"
      >
        <defs>
          <linearGradient id="path-gradient" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="white" stopOpacity="0" />
            <stop offset="5%" stopColor={lineColor} stopOpacity="1" />
            <stop offset="95%" stopColor={lineColor} stopOpacity="1" />
            <stop offset="100%" stopColor="white" stopOpacity="0" />
          </linearGradient>
        </defs>

        {projectedDots.map((dot, i) => (
          <g key={`path-${i}`}>
            <motion.path
              d={createCurvedPath(dot.start, dot.end)}
              fill="none"
              stroke="url(#path-gradient)"
              strokeWidth="1"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.8, delay: 0.2 * i, ease: 'easeOut' }}
            />
          </g>
        ))}
      </svg>
      {projectedDots.map((dot, i) => (
        <React.Fragment key={`image-${i}`}>
          {dot.startImage && (
            <img
              src={dot.startImage}
              alt="start point"
              crossOrigin="anonymous"
              className="absolute w-10 h-10 rounded-full border-2 border-white shadow-md"
              style={{
                ...getImagePosition(dot.start.x, dot.start.y),
                transform: 'translate(-50%, -50%)',
                animation: 'pulse 1.5s ease-in-out 3',
              }}
            />
          )}
          {dot.endImage && (
            <img
              src={dot.endImage}
              alt="end point"
              crossOrigin="anonymous"
              className="absolute w-10 h-10 rounded-full border-2 border-white shadow-md"
              style={{
                ...getImagePosition(dot.end.x, dot.end.y),
                transform: 'translate(-50%, -50%)',
                animation: 'pulse 1.5s ease-in-out 3',
              }}
            />
          )}
        </React.Fragment>
      ))}
      <style jsx>{`
        @keyframes pulse {
          0% {
            box-shadow: 0 0 0 0 ${lineColor}80;
          }
          70% {
            box-shadow: 0 0 0 8px ${lineColor}00;
          }
          100% {
            box-shadow: 0 0 0 0 ${lineColor}00;
          }
        }
      `}</style>
    </div>
  );
};

export default React.memo(WorldMap);