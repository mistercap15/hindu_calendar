/**
 * Interactive 3D solar system (expo-gl + three.js via expo-three).
 * Planets sit at their REAL current heliocentric angles (from lib/grahas),
 * orbit radii compressed to fit. Earth (with the Moon) is highlighted as
 * "you are here".
 *
 * Drag to rotate, pinch (two fingers) to zoom — both via PanResponder, which
 * reliably receives touches over the GLView. Planet labels are projected from
 * 3D to screen each frame and positioned via Reanimated shared values (no
 * React re-renders), so they track the bodies smoothly.
 *
 * Note: this is the physical solar system (Sun + planets + Moon). Of the nine
 * jyotish grahas, the Moon orbits Earth here, and Rahu/Ketu are the Moon's
 * nodes (shadow grahas, not physical bodies) — all nine are in the table below.
 */
import { GLView } from 'expo-gl';
import { Renderer } from 'expo-three';
import React, { useRef } from 'react';
import { LayoutChangeEvent, PanResponder, StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue } from 'react-native-reanimated';
import * as THREE from 'three';
import { solarSystemPositions } from '../lib/grahas';

const BODIES: Record<string, { color: number; size: number }> = {
  Mercury: { color: 0xb0a08c, size: 0.32 },
  Venus: { color: 0xe8c468, size: 0.46 },
  Earth: { color: 0x4f8ff5, size: 0.48 },
  Mars: { color: 0xe5603a, size: 0.4 },
  Jupiter: { color: 0xe8a85a, size: 0.95 },
  Saturn: { color: 0xe6d2a0, size: 0.82 },
};
const LABELS = ['Sun', 'Mercury', 'Venus', 'Earth', 'Moon', 'Mars', 'Jupiter', 'Saturn'];
const LABEL_COLOR: Record<string, string> = {
  Sun: '#FFCC44', Mercury: '#C9BDA8', Venus: '#F0CE72', Earth: '#7FB2FF', Moon: '#CFD6E6',
  Mars: '#FF7A5A', Jupiter: '#F0B868', Saturn: '#EEDDB0',
};

const orbitRadius = (au: number) => 3.2 + 2.6 * Math.sqrt(au);

type ScreenPt = { x: number; y: number; v: number };

export function SolarSystem3D({ height = 320 }: { height?: number }) {
  const rotY = useRef(0.5);
  const rotX = useRef(0.62);
  const distance = useRef(30);
  const interacting = useRef(false);
  const layout = useRef({ w: 1, h: height });
  const last = useRef({ dx: 0, dy: 0, dist: 0, pinching: false });

  const pts = useSharedValue<ScreenPt[]>(LABELS.map(() => ({ x: 0, y: 0, v: 0 })));

  const onLayout = (e: LayoutChangeEvent) => {
    layout.current = { w: e.nativeEvent.layout.width, h: e.nativeEvent.layout.height };
  };

  const pan = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: () => {
        interacting.current = true;
        last.current = { dx: 0, dy: 0, dist: 0, pinching: false };
      },
      onPanResponderMove: (evt, g) => {
        const touches = evt.nativeEvent.touches;
        if (touches.length >= 2) {
          const a = touches[0];
          const b = touches[1];
          const dist = Math.hypot(a.pageX - b.pageX, a.pageY - b.pageY);
          if (last.current.pinching && last.current.dist > 0) {
            const ratio = dist / last.current.dist;
            distance.current = Math.max(11, Math.min(58, distance.current / ratio));
          }
          last.current.dist = dist;
          last.current.pinching = true;
          last.current.dx = g.dx;
          last.current.dy = g.dy;
        } else {
          rotY.current += (g.dx - last.current.dx) * 0.006;
          rotX.current = Math.max(0.12, Math.min(1.45, rotX.current - (g.dy - last.current.dy) * 0.004));
          last.current.dx = g.dx;
          last.current.dy = g.dy;
          last.current.pinching = false;
          last.current.dist = 0;
        }
      },
      onPanResponderRelease: () => {
        interacting.current = false;
      },
      onPanResponderTerminate: () => {
        interacting.current = false;
      },
    }),
  ).current;

  const onContextCreate = (gl: any) => {
    const renderer = new Renderer({ gl });
    renderer.setSize(gl.drawingBufferWidth, gl.drawingBufferHeight);
    renderer.setClearColor(0x0b0712, 1);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(58, gl.drawingBufferWidth / gl.drawingBufferHeight, 0.1, 1000);

    scene.add(new THREE.AmbientLight(0x404058, 1.1));
    scene.add(new THREE.PointLight(0xfff2cc, 2.6, 0, 0.6));

    const starGeo = new THREE.BufferGeometry();
    const starVerts: number[] = [];
    for (let i = 0; i < 400; i++) {
      const t = Math.random() * Math.PI * 2;
      const p = Math.acos(2 * Math.random() - 1);
      starVerts.push(120 * Math.sin(p) * Math.cos(t), 120 * Math.sin(p) * Math.sin(t), 120 * Math.cos(p));
    }
    starGeo.setAttribute('position', new THREE.Float32BufferAttribute(starVerts, 3));
    scene.add(new THREE.Points(starGeo, new THREE.PointsMaterial({ color: 0xfbf3e4, size: 0.5, sizeAttenuation: false })));

    const system = new THREE.Group();
    scene.add(system);
    const labelTargets: Record<string, THREE.Object3D> = {};

    const sun = new THREE.Mesh(new THREE.SphereGeometry(2.1, 32, 32), new THREE.MeshBasicMaterial({ color: 0xffcc44 }));
    system.add(sun);
    labelTargets.Sun = sun;
    const glow = new THREE.Mesh(new THREE.SphereGeometry(2.7, 32, 32), new THREE.MeshBasicMaterial({ color: 0xff9a2e, transparent: true, opacity: 0.18 }));
    system.add(glow);

    const positions = solarSystemPositions(new Date());
    const earthMeshes: THREE.Object3D[] = [];
    for (const body of positions) {
      const meta = BODIES[body.name];
      if (!meta) continue;
      const radius = orbitRadius(body.r);
      const angle = Math.atan2(body.y, body.x);

      const ring = new THREE.Mesh(
        new THREE.RingGeometry(radius - 0.015, radius + 0.015, 96),
        new THREE.MeshBasicMaterial({ color: 0xf5c451, transparent: true, opacity: 0.16, side: THREE.DoubleSide }),
      );
      ring.rotation.x = -Math.PI / 2;
      system.add(ring);

      const planet = new THREE.Mesh(
        new THREE.SphereGeometry(meta.size, 24, 24),
        new THREE.MeshStandardMaterial({ color: meta.color, roughness: 0.8, metalness: 0.1, emissive: meta.color, emissiveIntensity: 0.18 }),
      );
      planet.position.set(radius * Math.cos(angle), 0, radius * Math.sin(angle));
      system.add(planet);
      labelTargets[body.name] = planet;

      if (body.name === 'Saturn') {
        const sring = new THREE.Mesh(
          new THREE.RingGeometry(meta.size + 0.3, meta.size + 0.7, 48),
          new THREE.MeshBasicMaterial({ color: 0xe6d2a0, transparent: true, opacity: 0.5, side: THREE.DoubleSide }),
        );
        sring.rotation.x = -Math.PI / 2.3;
        planet.add(sring);
      }
      if (body.name === 'Earth') {
        const halo = new THREE.Mesh(
          new THREE.RingGeometry(meta.size + 0.25, meta.size + 0.42, 48),
          new THREE.MeshBasicMaterial({ color: 0x6fd6ff, transparent: true, opacity: 0.9, side: THREE.DoubleSide }),
        );
        halo.rotation.x = -Math.PI / 2;
        planet.add(halo);
        earthMeshes.push(planet, halo);
        // Moon orbiting Earth (decorative scale)
        const moon = new THREE.Mesh(
          new THREE.SphereGeometry(0.16, 16, 16),
          new THREE.MeshStandardMaterial({ color: 0xcfd6e6, emissive: 0xcfd6e6, emissiveIntensity: 0.22 }),
        );
        moon.position.set(planet.position.x + 0.95, 0, planet.position.z + 0.35);
        system.add(moon);
        labelTargets.Moon = moon;
      }
    }

    const v = new THREE.Vector3();
    let frame = 0;
    const render = () => {
      requestAnimationFrame(render);
      if (!interacting.current) rotY.current += 0.0016;
      system.rotation.y = rotY.current;
      system.rotation.x = rotX.current;
      camera.position.set(0, 0, distance.current);
      camera.lookAt(0, 0, 0);
      glow.scale.setScalar(1 + Math.sin(frame * 0.05) * 0.04);
      const pulse = 1 + Math.sin(frame * 0.08) * 0.12;
      earthMeshes.forEach((m) => m.scale.setScalar(pulse));

      const { w, h } = layout.current;
      pts.value = LABELS.map((name) => {
        const obj = labelTargets[name];
        if (!obj) return { x: 0, y: 0, v: 0 };
        obj.getWorldPosition(v);
        v.project(camera);
        return { x: (v.x * 0.5 + 0.5) * w, y: (-v.y * 0.5 + 0.5) * h, v: v.z < 1 ? 1 : 0 };
      });

      frame++;
      renderer.render(scene, camera);
      gl.endFrameEXP();
    };
    render();
  };

  return (
    <View style={{ height, borderRadius: 22, overflow: 'hidden' }} onLayout={onLayout} {...pan.panHandlers}>
      <GLView style={{ flex: 1 }} onContextCreate={onContextCreate} />
      {LABELS.map((name, i) => (
        <PlanetLabel key={name} name={name} index={i} pts={pts} />
      ))}
    </View>
  );
}

function PlanetLabel({ name, index, pts }: { name: string; index: number; pts: ReturnType<typeof useSharedValue<ScreenPt[]>> }) {
  const style = useAnimatedStyle(() => {
    const p = pts.value[index];
    if (!p || !p.v) return { opacity: 0, transform: [{ translateX: 0 }, { translateY: 0 }] };
    return { opacity: 1, transform: [{ translateX: p.x + 7 }, { translateY: p.y - 9 }] };
  });
  return (
    <Animated.View style={[styles.label, style]} pointerEvents="none">
      <View style={[styles.dot, { backgroundColor: LABEL_COLOR[name] }]} />
      <Text style={styles.labelText}>{name}</Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  label: {
    position: 'absolute',
    top: 0,
    left: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
    backgroundColor: 'rgba(11,7,18,0.55)',
  },
  dot: { width: 5, height: 5, borderRadius: 3 },
  labelText: { color: '#FBF3E4', fontSize: 10, fontWeight: '700' },
});
