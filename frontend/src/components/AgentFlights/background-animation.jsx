// "use client"

// import { useEffect, useRef } from "react"

// export default function BackgroundAnimation() {
//   const canvasRef = useRef(null)

//   useEffect(() => {
//     const canvas = canvasRef.current
//     if (!canvas) return

//     const ctx = canvas.getContext("2d")
//     if (!ctx) return

//     // Set canvas dimensions
//     const setCanvasDimensions = () => {
//       canvas.width = window.innerWidth
//       canvas.height = window.innerHeight
//     }

//     setCanvasDimensions()
//     window.addEventListener("resize", setCanvasDimensions)

//     // Light theme colors
//     const orangeColors = [
//       "rgba(255, 149, 0, 0.6)",
//       "rgba(255, 122, 0, 0.5)",
//       "rgba(255, 94, 0, 0.4)",
//       "rgba(255, 77, 0, 0.3)",
//     ]
//     const blueColors = [
//       "rgba(0, 119, 255, 0.6)",
//       "rgba(0, 85, 255, 0.5)",
//       "rgba(0, 51, 255, 0.4)",
//       "rgba(0, 34, 255, 0.3)",
//     ]

//     // Cloud-like particles
//     class CloudParticle {
//       constructor() {
//         this.x = Math.random() * canvas.width
//         this.y = Math.random() * canvas.height
//         this.size = Math.random() * 50 + 20
//         this.speedX = Math.random() * 0.5 - 0.25
//         this.isOrange = Math.random() > 0.7 // More blue than orange for sky feel
//         this.colorIndex = Math.floor(Math.random() * 4)
//         this.color = this.isOrange ? orangeColors[this.colorIndex] : blueColors[this.colorIndex]
//         this.alpha = Math.random() * 0.2 + 0.05 // Very subtle
//       }

//       update() {
//         this.x += this.speedX

//         // Wrap around edges
//         if (this.x > canvas.width + this.size) {
//           this.x = -this.size
//           this.y = Math.random() * canvas.height
//         } else if (this.x < -this.size) {
//           this.x = canvas.width + this.size
//           this.y = Math.random() * canvas.height
//         }
//       }

//       draw() {
//         if (!ctx) return
//         ctx.globalAlpha = this.alpha
//         ctx.fillStyle = this.color
//         ctx.beginPath()

//         // Draw cloud-like shape
//         const centerX = this.x
//         const centerY = this.y
//         const radius = this.size / 2

//         // Draw multiple overlapping circles for cloud effect
//         ctx.arc(centerX, centerY, radius, 0, Math.PI * 2)
//         ctx.arc(centerX + radius * 0.5, centerY - radius * 0.2, radius * 0.7, 0, Math.PI * 2)
//         ctx.arc(centerX - radius * 0.5, centerY - radius * 0.3, radius * 0.6, 0, Math.PI * 2)
//         ctx.arc(centerX + radius * 0.7, centerY + radius * 0.1, radius * 0.5, 0, Math.PI * 2)
//         ctx.arc(centerX - radius * 0.7, centerY + radius * 0.15, radius * 0.5, 0, Math.PI * 2)

//         ctx.fill()
//         ctx.globalAlpha = 1
//       }
//     }

//     // Small particles for sparkle effect
//     class Particle {
//       constructor() {
//         this.x = Math.random() * canvas.width
//         this.y = Math.random() * canvas.height
//         this.size = Math.random() * 3 + 1
//         this.speedX = Math.random() * 1 - 0.5
//         this.speedY = Math.random() * 1 - 0.5
//         this.isOrange = Math.random() > 0.5
//         this.color = this.isOrange ? "#FF9500" : "#0077FF"
//         this.alpha = Math.random() * 0.7 + 0.3
//       }

//       update() {
//         this.x += this.speedX
//         this.y += this.speedY

//         // Wrap around edges
//         if (this.x > canvas.width) this.x = 0
//         else if (this.x < 0) this.x = canvas.width
//         if (this.y > canvas.height) this.y = 0
//         else if (this.y < 0) this.y = canvas.height
//       }

//       draw() {
//         if (!ctx) return
//         ctx.globalAlpha = this.alpha
//         ctx.fillStyle = this.color
//         ctx.beginPath()
//         ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2)
//         ctx.fill()
//         ctx.globalAlpha = 1
//       }
//     }

//     // Plane class with contrail effect
//     class Plane {
//       constructor() {
//         this.size = Math.random() * 15 + 10
//         this.x = -this.size * 2
//         this.y = Math.random() * canvas.height * 0.7 + canvas.height * 0.15
//         this.speed = Math.random() * 1.5 + 1
//         this.isOrange = Math.random() > 0.5
//         this.color = this.isOrange ? "#FF7A00" : "#0077FF"
//         this.alpha = 0.7
//         this.contrail = []
//         this.maxContrailLength = 50
//       }

//       update() {
//         // Add current position to contrail
//         this.contrail.unshift({ x: this.x, y: this.y })

//         // Limit contrail length
//         if (this.contrail.length > this.maxContrailLength) {
//           this.contrail.pop()
//         }

//         this.x += this.speed
//         if (this.x > canvas.width + this.size * 2) {
//           this.x = -this.size * 2
//           this.y = Math.random() * canvas.height * 0.7 + canvas.height * 0.15
//           this.speed = Math.random() * 1.5 + 1
//           this.isOrange = Math.random() > 0.5
//           this.color = this.isOrange ? "#FF7A00" : "#0077FF"
//           this.contrail = []
//         }
//       }

//       draw() {
//         if (!ctx) return

//         // Draw contrail
//         if (this.contrail.length > 1) {
//           ctx.strokeStyle = this.isOrange ? "rgba(255, 122, 0, 0.1)" : "rgba(0, 119, 255, 0.1)"
//           ctx.lineWidth = this.size / 3
//           ctx.beginPath()
//           ctx.moveTo(this.contrail[0].x, this.contrail[0].y)

//           for (let i = 1; i < this.contrail.length; i++) {
//             const opacity = 1 - i / this.maxContrailLength
//             ctx.globalAlpha = opacity * 0.3
//             ctx.lineTo(this.contrail[i].x, this.contrail[i].y)
//           }

//           ctx.stroke()
//           ctx.globalAlpha = 1
//         }

//         // Draw plane
//         ctx.globalAlpha = this.alpha
//         ctx.fillStyle = this.color

//         // Draw plane silhouette
//         ctx.beginPath()
//         ctx.moveTo(this.x, this.y)
//         ctx.lineTo(this.x + this.size, this.y - this.size * 0.3)
//         ctx.lineTo(this.x + this.size * 1.5, this.y)
//         ctx.lineTo(this.x + this.size, this.y + this.size * 0.3)
//         ctx.closePath()
//         ctx.fill()

//         // Draw tail
//         ctx.beginPath()
//         ctx.moveTo(this.x + this.size * 0.8, this.y - this.size * 0.1)
//         ctx.lineTo(this.x + this.size * 0.6, this.y - this.size * 0.4)
//         ctx.lineTo(this.x + this.size * 0.9, this.y - this.size * 0.4)
//         ctx.closePath()
//         ctx.fill()

//         ctx.globalAlpha = 1
//       }
//     }

//     // Create cloud particles
//     const cloudParticles = []
//     const numberOfClouds = Math.min(15, Math.floor((canvas.width * canvas.height) / 50000))

//     for (let i = 0; i < numberOfClouds; i++) {
//       cloudParticles.push(new CloudParticle())
//     }

//     // Create small particles
//     const particles = []
//     const numberOfParticles = Math.min(80, Math.floor((canvas.width * canvas.height) / 15000))

//     for (let i = 0; i < numberOfParticles; i++) {
//       particles.push(new Particle())
//     }

//     // Create planes
//     const planes = []
//     const numberOfPlanes = 3

//     for (let i = 0; i < numberOfPlanes; i++) {
//       const plane = new Plane()
//       plane.x = Math.random() * canvas.width // Distribute initially across canvas
//       planes.push(plane)
//     }

//     // Animation loop
//     const animate = () => {
//       if (!ctx) return

//       // Clear canvas with very light gradient background
//       const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height)
//       gradient.addColorStop(0, "rgba(240, 249, 255, 0.8)") // Light blue sky at top
//       gradient.addColorStop(1, "rgba(255, 250, 240, 0.8)") // Light warm tone at bottom
//       ctx.fillStyle = gradient
//       ctx.fillRect(0, 0, canvas.width, canvas.height)

//       // Update and draw clouds
//       for (let i = 0; i < cloudParticles.length; i++) {
//         cloudParticles[i].update()
//         cloudParticles[i].draw()
//       }

//       // Update and draw particles
//       for (let i = 0; i < particles.length; i++) {
//         particles[i].update()
//         particles[i].draw()
//       }

//       // Update and draw planes
//       for (let i = 0; i < planes.length; i++) {
//         planes[i].update()
//         planes[i].draw()
//       }

//       requestAnimationFrame(animate)
//     }

//     // Start animation
//     animate()

//     return () => {
//       window.removeEventListener("resize", setCanvasDimensions)
//     }
//   }, [])

//   return <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" style={{ background: "transparent" }} />
// }


// "use client"

// import { useEffect, useRef } from "react"

// export default function BackgroundAnimation() {
//   const canvasRef = useRef(null)

//   useEffect(() => {
//     const canvas = canvasRef.current
//     if (!canvas) return

//     const ctx = canvas.getContext("2d")
//     if (!ctx) return

//     // Set canvas dimensions
//     const setCanvasDimensions = () => {
//       canvas.width = window.innerWidth
//       canvas.height = window.innerHeight
//     }

//     setCanvasDimensions()
//     window.addEventListener("resize", setCanvasDimensions)

//     // Colors
//     const orangeColors = ["#FF9500", "#FF7A00", "#FF5E00", "#FF4D00"]
//     const blueColors = ["#0077FF", "#0055FF", "#0033FF", "#0022FF"]

//     // Particle class
//     class Particle {
//       constructor(isOrange = Math.random() > 0.5) {
//         this.x = Math.random() * canvas.width
//         this.y = Math.random() * canvas.height
//         this.size = Math.random() * 4 + 1
//         this.speedX = Math.random() * 3 - 1.5
//         this.speedY = Math.random() * 3 - 1.5
//         this.isOrange = isOrange
//         this.colorIndex = Math.floor(Math.random() * 4)
//         this.color = this.isOrange ? orangeColors[this.colorIndex] : blueColors[this.colorIndex]
//         this.alpha = Math.random() * 0.5 + 0.2
//         this.angle = Math.random() * Math.PI * 2
//         this.angleSpeed = Math.random() * 0.02 - 0.01
//       }

//       update() {
//         // Wave-like motion
//         this.angle += this.angleSpeed
//         this.x += this.speedX + Math.sin(this.angle) * 0.5
//         this.y += this.speedY + Math.cos(this.angle) * 0.5

//         // Wrap around edges
//         if (this.x > canvas.width) this.x = 0
//         else if (this.x < 0) this.x = canvas.width
//         if (this.y > canvas.height) this.y = 0
//         else if (this.y < 0) this.y = canvas.height

//         // Occasionally change color
//         if (Math.random() < 0.005) {
//           this.colorIndex = Math.floor(Math.random() * 4)
//           this.color = this.isOrange ? orangeColors[this.colorIndex] : blueColors[this.colorIndex]
//         }
//       }

//       draw() {
//         if (!ctx) return
//         ctx.globalAlpha = this.alpha
//         ctx.fillStyle = this.color
//         ctx.beginPath()
//         ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2)
//         ctx.fill()
//         ctx.globalAlpha = 1
//       }
//     }

//     // Create particles
//     const particlesArray = []
//     const numberOfParticles = Math.min(150, Math.floor((canvas.width * canvas.height) / 8000))

//     for (let i = 0; i < numberOfParticles; i++) {
//       particlesArray.push(new Particle())
//     }

//     // Animation loop
//     const animate = () => {
//       if (!ctx) return

//       // Clear with semi-transparent background for trail effect
//       ctx.fillStyle = "rgba(0, 0, 0, 0.05)"
//       ctx.fillRect(0, 0, canvas.width, canvas.height)

//       for (let i = 0; i < particlesArray.length; i++) {
//         particlesArray[i].update()
//         particlesArray[i].draw()
//       }

//       // Connect particles with lines
//       connectParticles()
//       requestAnimationFrame(animate)
//     }

//     // Connect nearby particles with lines
//     const connectParticles = () => {
//       if (!ctx) return
//       const maxDistance = 120

//       for (let a = 0; a < particlesArray.length; a++) {
//         for (let b = a; b < particlesArray.length; b++) {
//           const dx = particlesArray[a].x - particlesArray[b].x
//           const dy = particlesArray[a].y - particlesArray[b].y
//           const distance = Math.sqrt(dx * dx + dy * dy)

//           if (distance < maxDistance) {
//             const opacity = 1 - distance / maxDistance

//             // Create gradient lines between particles
//             const gradient = ctx.createLinearGradient(
//               particlesArray[a].x,
//               particlesArray[a].y,
//               particlesArray[b].x,
//               particlesArray[b].y,
//             )

//             gradient.addColorStop(
//               0,
//               particlesArray[a].isOrange
//                 ? `rgba(255, 100, 0, ${opacity * 0.3})`
//                 : `rgba(0, 100, 255, ${opacity * 0.3})`,
//             )

//             gradient.addColorStop(
//               1,
//               particlesArray[b].isOrange
//                 ? `rgba(255, 100, 0, ${opacity * 0.3})`
//                 : `rgba(0, 100, 255, ${opacity * 0.3})`,
//             )

//             ctx.strokeStyle = gradient
//             ctx.lineWidth = 1
//             ctx.beginPath()
//             ctx.moveTo(particlesArray[a].x, particlesArray[a].y)
//             ctx.lineTo(particlesArray[b].x, particlesArray[b].y)
//             ctx.stroke()
//           }
//         }
//       }
//     }

//     // Add floating plane silhouettes
//     class Plane {
//       constructor() {
//         this.size = Math.random() * 20 + 10
//         this.x = -this.size * 2
//         this.y = Math.random() * canvas.height * 0.7 + canvas.height * 0.15
//         this.speed = Math.random() * 2 + 1
//         this.isOrange = Math.random() > 0.5
//         this.color = this.isOrange ? "#FF7A00" : "#0077FF"
//         this.alpha = Math.random() * 0.3 + 0.1
//       }

//       update() {
//         this.x += this.speed
//         if (this.x > canvas.width + this.size * 2) {
//           this.x = -this.size * 2
//           this.y = Math.random() * canvas.height * 0.7 + canvas.height * 0.15
//           this.speed = Math.random() * 2 + 1
//           this.isOrange = Math.random() > 0.5
//           this.color = this.isOrange ? "#FF7A00" : "#0077FF"
//         }
//       }

//       draw() {
//         if (!ctx) return
//         ctx.globalAlpha = this.alpha
//         ctx.fillStyle = this.color

//         // Draw plane silhouette
//         ctx.beginPath()
//         ctx.moveTo(this.x, this.y)
//         ctx.lineTo(this.x + this.size, this.y - this.size * 0.3)
//         ctx.lineTo(this.x + this.size * 1.5, this.y)
//         ctx.lineTo(this.x + this.size, this.y + this.size * 0.3)
//         ctx.closePath()
//         ctx.fill()

//         // Draw tail
//         ctx.beginPath()
//         ctx.moveTo(this.x + this.size * 0.8, this.y - this.size * 0.1)
//         ctx.lineTo(this.x + this.size * 0.6, this.y - this.size * 0.4)
//         ctx.lineTo(this.x + this.size * 0.9, this.y - this.size * 0.4)
//         ctx.closePath()
//         ctx.fill()

//         ctx.globalAlpha = 1
//       }
//     }

//     // Create planes
//     const planesArray = []
//     const numberOfPlanes = 5

//     for (let i = 0; i < numberOfPlanes; i++) {
//       const plane = new Plane()
//       plane.x = Math.random() * canvas.width // Distribute initially across canvas
//       planesArray.push(plane)
//     }

//     // Combined animation loop
//     const animateAll = () => {
//       if (!ctx) return

//       // Clear with semi-transparent background for trail effect
//       ctx.fillStyle = "rgba(0, 0, 0, 0.05)"
//       ctx.fillRect(0, 0, canvas.width, canvas.height)

//       // Update and draw particles
//       for (let i = 0; i < particlesArray.length; i++) {
//         particlesArray[i].update()
//         particlesArray[i].draw()
//       }

//       // Connect particles with lines
//       connectParticles()

//       // Update and draw planes
//       for (let i = 0; i < planesArray.length; i++) {
//         planesArray[i].update()
//         planesArray[i].draw()
//       }

//       requestAnimationFrame(animateAll)
//     }

//     // Start animation
//     animateAll()

//     return () => {
//       window.removeEventListener("resize", setCanvasDimensions)
//     }
//   }, [])

//   return <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" style={{ background: "transparent" }} />
// }


"use client"
import { useEffect, useRef } from "react"

export default function BackgroundAnimation() {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext("2d")
    if (!ctx) return

    // Set canvas dimensions
    const setCanvasDimensions = () => {
      canvas.width = window.innerWidth
      canvas.height = window.innerHeight
    }

    setCanvasDimensions()
    window.addEventListener("resize", setCanvasDimensions)

    // Particle class
    class Particle {
      constructor() {
        this.x = Math.random() * canvas.width
        this.y = Math.random() * canvas.height
        this.size = Math.random() * 5 + 1
        this.speedX = Math.random() * 3 - 1.5
        this.speedY = Math.random() * 3 - 1.5
        this.color = "rgba(255, 255, 255, 0.3)"
      }

      update() {
        this.x += this.speedX
        this.y += this.speedY

        if (this.x > canvas.width) this.x = 0
        else if (this.x < 0) this.x = canvas.width
        if (this.y > canvas.height) this.y = 0
        else if (this.y < 0) this.y = canvas.height
      }

      draw() {
        if (!ctx) return
        ctx.fillStyle = this.color
        ctx.beginPath()
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2)
        ctx.fill()
      }
    }

    // Create particles
    const particlesArray = []
    const numberOfParticles = Math.min(100, Math.floor((canvas.width * canvas.height) / 10000))

    for (let i = 0; i < numberOfParticles; i++) {
      particlesArray.push(new Particle())
    }

    // Animation loop
    const animate = () => {
      if (!ctx) return
      ctx.clearRect(0, 0, canvas.width, canvas.height)

      for (let i = 0; i < particlesArray.length; i++) {
        particlesArray[i].update()
        particlesArray[i].draw()
      }

      // Connect particles with lines
      connectParticles()
      requestAnimationFrame(animate)
    }

    // Connect nearby particles with lines
    const connectParticles = () => {
      if (!ctx) return
      const maxDistance = 100

      for (let a = 0; a < particlesArray.length; a++) {
        for (let b = a; b < particlesArray.length; b++) {
          const dx = particlesArray[a].x - particlesArray[b].x
          const dy = particlesArray[a].y - particlesArray[b].y
          const distance = Math.sqrt(dx * dx + dy * dy)

          if (distance < maxDistance) {
            const opacity = 1 - distance / maxDistance
            ctx.strokeStyle = `rgba(255, 255, 255, ${opacity * 0.2})`
            ctx.lineWidth = 1
            ctx.beginPath()
            ctx.moveTo(particlesArray[a].x, particlesArray[a].y)
            ctx.lineTo(particlesArray[b].x, particlesArray[b].y)
            ctx.stroke()
          }
        }
      }
    }

    animate()

    return () => {
      window.removeEventListener("resize", setCanvasDimensions)
    }
  }, [])

  return <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" style={{ background: "transparent" }} />
}


// "use client";

// import { useEffect, useRef } from "react";

// export default function BackgroundAnimation() {
//   const canvasRef = useRef(null);

//   useEffect(() => {
//     const canvas = canvasRef.current;
//     if (!canvas) return;

//     const ctx = canvas.getContext("2d");
//     if (!ctx) return;

//     // Set canvas size
//     const setCanvasDimensions = () => {
//       canvas.width = window.innerWidth;
//       canvas.height = window.innerHeight;
//     };

//     setCanvasDimensions();
//     window.addEventListener("resize", setCanvasDimensions);

//     // Particle class
//     class Particle {
//       constructor() {
//         this.x = Math.random() * canvas.width;
//         this.y = Math.random() * canvas.height;
//         this.size = Math.random() * 5 + 1;
//         this.speedX = Math.random() * 3 - 1.5;
//         this.speedY = Math.random() * 3 - 1.5;
//         this.color = "rgba(255, 255, 255, 0.3)";
//       }

//       update() {
//         this.x += this.speedX;
//         this.y += this.speedY;

//         if (this.x > canvas.width) this.x = 0;
//         else if (this.x < 0) this.x = canvas.width;
//         if (this.y > canvas.height) this.y = 0;
//         else if (this.y < 0) this.y = canvas.height;
//       }

//       draw() {
//         ctx.fillStyle = this.color;
//         ctx.beginPath();
//         ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
//         ctx.fill();
//       }
//     }

//     // Create particles
//     const particlesArray = [];
//     const numberOfParticles = Math.min(
//       100,
//       Math.floor((canvas.width * canvas.height) / 10000)
//     );

//     for (let i = 0; i < numberOfParticles; i++) {
//       particlesArray.push(new Particle());
//     }

//     // Connect particles with lines
//     const connectParticles = () => {
//       const maxDistance = 100;

//       for (let a = 0; a < particlesArray.length; a++) {
//         for (let b = a; b < particlesArray.length; b++) {
//           const dx = particlesArray[a].x - particlesArray[b].x;
//           const dy = particlesArray[a].y - particlesArray[b].y;
//           const distance = Math.sqrt(dx * dx + dy * dy);

//           if (distance < maxDistance) {
//             const opacity = 1 - distance / maxDistance;
//             ctx.strokeStyle = `rgba(255, 255, 255, ${opacity * 0.2})`;
//             ctx.lineWidth = 1;
//             ctx.beginPath();
//             ctx.moveTo(particlesArray[a].x, particlesArray[a].y);
//             ctx.lineTo(particlesArray[b].x, particlesArray[b].y);
//             ctx.stroke();
//           }
//         }
//       }
//     };

//     // Animation loop
//     const animate = () => {
//       ctx.clearRect(0, 0, canvas.width, canvas.height);
//       particlesArray.forEach((p) => {
//         p.update();
//         p.draw();
//       });
//       connectParticles();
//       requestAnimationFrame(animate);
//     };

//     animate();

//     return () => {
//       window.removeEventListener("resize", setCanvasDimensions);
//     };
//   }, []);

//   return (
//     <canvas
//       ref={canvasRef}
//       className="absolute inset-0 w-full h-full"
//       style={{ background: "transparent", zIndex: -1 }}
//     />
//   );
// }
