import { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import * as THREE from "three";
import { Users, Award, PlayCircle } from "lucide-react";

/* ================== 3D BACKGROUND ================== */
function ThreeBackground() {
  const mountRef = useRef(null);

  useEffect(() => {
    const container = mountRef.current;

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(
      75,
      container.clientWidth / container.clientHeight,
      0.1,
      1000
    );
    camera.position.z = 5;

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setSize(container.clientWidth, container.clientHeight);
    container.appendChild(renderer.domElement);

    /* Particles */
    const count = 1500;
    const geometry = new THREE.BufferGeometry();
    const positions = new Float32Array(count * 3);

    for (let i = 0; i < count * 3; i++) {
      positions[i] = (Math.random() - 0.5) * 12;
    }

    geometry.setAttribute(
      "position",
      new THREE.BufferAttribute(positions, 3)
    );

    const material = new THREE.PointsMaterial({
      size: 0.03,
      color: 0x6366f1,
      transparent: true,
      opacity: 0.6,
    });

    const particles = new THREE.Points(geometry, material);
    scene.add(particles);

    /* Animation */
    const animate = () => {
      requestAnimationFrame(animate);

      particles.rotation.y += 0.0008;
      particles.rotation.x += 0.0003;

      renderer.render(scene, camera);
    };

    animate();

    /* Resize */
    const handleResize = () => {
      const width = container.clientWidth;
      const height = container.clientHeight;

      renderer.setSize(width, height);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
    };

    window.addEventListener("resize", handleResize);

    return () => {
      container.removeChild(renderer.domElement);
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  return (
    <div className="absolute inset-0 w-full h-full z-0 opacity-40" ref={mountRef} />
  );
}

/* ================== MAIN PAGE ================== */
export default function Home() {
  return (
    <div className="flex flex-col min-h-screen bg-white">

      {/* HERO */}
      <div className="relative bg-indigo-50 py-20 px-4 overflow-hidden">

        <ThreeBackground />

        <div className="relative z-10 max-w-7xl mx-auto text-center">
          <span className="inline-block bg-indigo-100 text-indigo-700 text-sm px-4 py-1.5 rounded-full mb-6">
            🚀 Smart Learning Platform
          </span>

          <h1 className="text-4xl md:text-6xl font-extrabold text-gray-900 mb-6">
            Upgrade Your Learning with{" "}
            <span className="text-indigo-600">LMS Pro</span>
          </h1>

          <p className="text-xl text-gray-600 mb-10 max-w-2xl mx-auto">
            Live classes, interactive tests, and real-time performance tracking — all in one place.
          </p>

          <div className="flex justify-center gap-4">
            <Link
              to="/register"
              className="bg-indigo-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-indigo-700 shadow-lg"
            >
              Start Learning
            </Link>

            <Link
              to="/courses"
              className="bg-white text-indigo-600 border px-8 py-3 rounded-lg font-semibold hover:bg-indigo-50"
            >
              Explore Courses
            </Link>
          </div>
        </div>
      </div>

      {/* FEATURES */}
      <div className="py-20 px-4 max-w-7xl mx-auto">
        <h2 className="text-3xl font-bold text-center mb-16">
          Why Choose LMS Pro?
        </h2>

        <div className="grid md:grid-cols-3 gap-12">

          <div className="text-center">
            <div className="bg-indigo-100 w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-6">
              <PlayCircle className="h-8 w-8 text-indigo-600" />
            </div>
            <h3 className="font-bold text-xl mb-3">Interactive Learning</h3>
            <p className="text-gray-600">
              Join live classes with real-time chat and interaction.
            </p>
          </div>

          <div className="text-center">
            <div className="bg-green-100 w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-6">
              <Award className="h-8 w-8 text-green-600" />
            </div>
            <h3 className="font-bold text-xl mb-3">Instant Assessments</h3>
            <p className="text-gray-600">
              Take MCQ tests and get instant results.
            </p>
          </div>

          <div className="text-center">
            <div className="bg-purple-100 w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-6">
              <Users className="h-8 w-8 text-purple-600" />
            </div>
            <h3 className="font-bold text-xl mb-3">Role-Based Access</h3>
            <p className="text-gray-600">
              Separate dashboards for Students, Faculty, and Admin.
            </p>
          </div>

        </div>
      </div>

      {/* FOOTER */}
      <footer className="bg-gray-900 text-gray-300 mt-auto">
        <div className="max-w-7xl mx-auto px-4 py-12 grid md:grid-cols-4 gap-10">

          <div>
            <h2 className="text-white text-2xl font-bold mb-4">LMS Pro</h2>
            <p>A modern LMS platform for smart learning.</p>
          </div>

          <div>
            <h3 className="text-white mb-4 font-semibold">Links</h3>
            <ul className="space-y-2">
              <li><Link to="/">Home</Link></li>
              <li><Link to="/courses">Courses</Link></li>
              <li><Link to="/login">Login</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-white mb-4 font-semibold">Features</h3>
            <ul className="space-y-2">
              <li>Live Classes</li>
              <li>Tests</li>
              <li>Analytics</li>
            </ul>
          </div>

          <div>
            <h3 className="text-white mb-4 font-semibold">Contact</h3>
            <p>Email: support@lmspro.com</p>
            <p>Phone: +91 98765 43210</p>
          </div>

        </div>

        <div className="text-center text-gray-500 py-4 border-t border-gray-700">
          © {new Date().getFullYear()} LMS Pro. All rights reserved.
        </div>
      </footer>

    </div>
  );
}