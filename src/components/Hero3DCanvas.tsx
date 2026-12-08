'use client';

import { useEffect, useRef } from 'react';
import * as THREE from 'three';

export default function Hero3DCanvas() {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      55,
      container.clientWidth / container.clientHeight,
      0.1,
      100
    );
    camera.position.z = 7;

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);

    // Lighting
    const ambientLight = new THREE.AmbientLight(0xf3e5ab, 0.8);
    scene.add(ambientLight);

    const pointLight1 = new THREE.PointLight(0xd4af37, 2.5, 25);
    pointLight1.position.set(4, 4, 4);
    scene.add(pointLight1);

    const pointLight2 = new THREE.PointLight(0xaa8220, 1.8, 25);
    pointLight2.position.set(-4, -3, 3);
    scene.add(pointLight2);

    // Golden Mandala / Gunungan-inspired 3D Rings
    const group = new THREE.Group();
    const goldMaterial = new THREE.MeshStandardMaterial({
      color: 0xd4af37,
      metalness: 0.85,
      roughness: 0.22,
      wireframe: false,
    });

    const ring1 = new THREE.Mesh(new THREE.TorusGeometry(2.2, 0.03, 16, 100), goldMaterial);
    const ring2 = new THREE.Mesh(new THREE.TorusGeometry(2.7, 0.015, 16, 100), goldMaterial);
    ring2.rotation.x = Math.PI / 4;
    const ring3 = new THREE.Mesh(new THREE.OctahedronGeometry(0.65, 0), goldMaterial);
    ring3.position.set(0, 0, 0);

    group.add(ring1, ring2, ring3);
    group.position.set(2.1, 0.1, 0);
    scene.add(group);

    // Floating Champagne Gold Particles
    const particleCount = 160;
    const positions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 16;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 10;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 8;
    }
    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const particleMat = new THREE.PointsMaterial({
      color: 0xf3e5ab,
      size: 0.045,
      transparent: true,
      opacity: 0.75,
    });
    const particles = new THREE.Points(particleGeo, particleMat);
    scene.add(particles);

    let mouseX = 0;
    let mouseY = 0;
    const onMouseMove = (e: MouseEvent) => {
      mouseX = (e.clientX / window.innerWidth - 0.5) * 0.6;
      mouseY = (e.clientY / window.innerHeight - 0.5) * 0.6;
    };
    window.addEventListener('mousemove', onMouseMove);

    const onResize = () => {
      if (!container) return;
      camera.aspect = container.clientWidth / container.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(container.clientWidth, container.clientHeight);
    };
    window.addEventListener('resize', onResize);

    let animId = 0;
    const animate = () => {
      animId = requestAnimationFrame(animate);
      ring1.rotation.z += 0.003;
      ring1.rotation.y += 0.002;
      ring2.rotation.y -= 0.004;
      ring3.rotation.x += 0.006;
      ring3.rotation.y += 0.006;
      particles.rotation.y += 0.0008;

      group.rotation.y += (mouseX - group.rotation.y) * 0.05;
      group.rotation.x += (-mouseY - group.rotation.x) * 0.05;

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('resize', onResize);
      renderer.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return <div ref={containerRef} className="absolute inset-0 pointer-events-none z-0 opacity-85" />;
}
