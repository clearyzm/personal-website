# Zimo Yang — Interactive 3D Embodied AI Portfolio

<p>
  <a href="https://clearyzm.github.io/personal-website/"><strong>Live Website ↗</strong></a> ·
  <a href="./cv.pdf">English CV (PDF)</a> ·
  <a href="./resume.pdf">中文简历 (PDF)</a> ·
  <a href="https://github.com/clearyzm/mujoco-occlusion-nav">Embodied AI Research Repo ↗</a> ·
  <a href="https://mubuyizhe.cn">mubuyizhe.cn ↗</a>
</p>

<img src="./og-cover.jpg" alt="Zimo Yang Interactive 3D Portfolio Cover" width="100%" />

## Overview

A zero-build, single-file bilingual (**ZH / EN**) personal portfolio hosted on GitHub Pages, combining an interactive **Three.js 3D Courtyard House** with a structured **Classic Research & Product View**. It highlights my work in **Embodied AI & Safe Visual Navigation**, internships, and independent product/entrepreneurship projects.

## Highlights

- **3D Interactive Courtyard House (Three.js)**: Explorable 3D room with a custom character model, interactive desk/wall/kiosk/TV hotspots, an AI twin Q&A drawer, and a 5-mode dynamic weather system (`Sunny / Night / Windy / Rainy / Snowy`) with 15-second auto-cycling.
- **Embodied AI Research Showcase**:
  - **Stage 01 — CoRL 2025 Baseline Reproduction & Occlusion Stress Test**: Local RTX 4060 reproduction of `GenSafeNav` (4 models, 1,000 full-visibility episodes) plus a 300-episode temporary occlusion stress test showing an `8×` collision surge (`2.0% → 16.0%`), complete with animated SVG charts and an Episode #6 comparison GIF.
  - **Interactive 2D Blind-Corner Simulator**: Collapsible in-browser raycast demo comparing proactive risk-aware yielding against naive baseline braking.
  - **Stage 02 — MuJoCo RGB-D Safe Navigation Prototype (`v10`)**: Embedded 26.3s simulation replay with chapter jumps, frozen D/E occlusion association metrics, Pilot L terminal-stopping fix, and direct links to the [source repository](https://github.com/clearyzm/mujoco-occlusion-nav).
- **Interactive Footprint & Media Corner**: 7-province / 14-city China travel map, 3D tilt photo gallery, and a curated video screening corner.
- **Full Bilingual Support**: Instant Chinese / English switching across both the Classic view and 3D room drawers.

## Repository Structure

```text
personal-website/
├── index.html          # Single-file HTML/CSS/JS bilingual site (3D Room + Classic View)
├── cv.pdf              # English Academic CV
├── resume.pdf          # Chinese Resume
├── og-cover.jpg        # Social preview cover image
├── media/              # MuJoCo v10 demo video/poster & GenSafeNav Episode #6 GIF
├── models/             # 3D character model assets (.glb)
└── photos/             # Travel & gallery photography
