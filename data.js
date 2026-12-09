// Numbers of every chart on the page. They mirror src/scenes/Part3.tsx and src/scenes/Part4.tsx of the video,
// which take them from the paper: Fig. 3 to Fig. 6, Tab. 1 to Tab. 3, and the supplement tables on other benchmarks.
window.DATA = {
  color: { scratch: "#e05547", human: "#6a8ef0", robot: "#eaaa50", third: "#8fae72", mixed: "#a2a8b3", none: "#d3d7de" },

  sources: [
    { name: "EgoStandard", h: 7375.7, own: false },
    { name: "EgoVerse", h: 4047.0, own: false },
    { name: "Gen-HumanEgo", h: 1659.0, own: false },
    { name: "OpenAoE", h: 1494.4, own: false },
    { name: "Egocentric-10K", h: 1085.4, own: true },
    { name: "EgoDex", h: 772.2, own: false },
    { name: "EgoPro", h: 702.5, own: false },
    { name: "Ego4D", h: 364.2, own: true },
  ],

  q1: { sub: "LIBERO-Plus", lo: 68, hi: 78, ticks: [70, 72, 74, 76, 78], bars: [
    { label: "Scratch", v: 70.83, c: "scratch" }, { label: "Per-frame camera", v: 75.93, c: "human" },
    { label: "EEF-local", v: 74.24, c: "robot" }, { label: "Chunk-start camera", v: 72.94, c: "third" } ] },
  q2a: { sub: "LIBERO-Plus, end-effector control", lo: 66, hi: 78, ticks: [68, 70, 72, 74, 76, 78], bars: [
    { label: "Scratch", v: 70.83, c: "scratch" }, { label: "EEF only", v: 75.17, c: "human" },
    { label: "+ human joints", v: 75.40, c: "robot" }, { label: "+ IK robot joints", v: 68.80, c: "third" } ] },
  q2b: { sub: "RoboTwin, joint control", lo: 0, hi: 34, ticks: [0, 10, 20, 30], bars: [
    { label: "Scratch", v: 20.02, c: "scratch" }, { label: "EEF only", v: 27.60, c: "human" }, { label: "+ human joints", v: 29.78, c: "robot" } ] },
  // Video-only pretraining is shown at both learning rates of the supplement, Tab. 12.
  q3: { sub: "LIBERO-Plus", xs: ["10k", "20k", "30k"], lo: 66.5, hi: 79.5, ticks: [68, 70, 72, 74, 76, 78], scratch: 70.83, xlabel: "Pretraining steps", series: [
    { label: "Video + actions", pts: [75.93, 77.04, 77.61], c: "human" },
    { label: "Video only, 5e-5", pts: [70.42, 69.86, 68.03], c: "robot" },
    { label: "Video only, 1e-5", pts: [71.38, 73.89, 74.21], c: "third" } ] },
  q4: { sub: "LIBERO-Plus", xs: ["10k", "20k", "30k"], lo: 69.5, hi: 78.5, ticks: [70, 72, 74, 76, 78], scratch: 70.83, xlabel: "Pretraining steps", series: [
    { label: "Raw egocentric video", pts: [76.11, 77.16, 75.91], c: "human" }, { label: "Ego-to-robot video", pts: [75.60, 76.10, 75.24], c: "robot" } ] },
  q5a: { sub: "LIBERO-Plus, overall", lo: 68, hi: 78, ticks: [70, 72, 74, 76, 78], bars: [
    { label: "Scratch", v: 70.83, c: "scratch" }, { label: "Without PRoPE", v: 72.32, c: "robot" }, { label: "With PRoPE", v: 75.37, c: "human" } ] },
  q5b: { sub: "LIBERO-Plus, camera changes", lo: 50, hi: 72, ticks: [50, 55, 60, 65, 70], bars: [
    { label: "Scratch", v: 68.23, c: "scratch" }, { label: "Without PRoPE", v: 56.04, c: "robot" }, { label: "With PRoPE", v: 66.23, c: "human" } ] },

  // Pretraining steps of the five checkpoints. One step is a batch of 1,024 samples.
  steps: [10, 30, 50, 70, 90],
  scaling: [
    { sub: "LIBERO-Plus", lo: 69.5, hi: 83.5, ticks: [72, 76, 80], scratch: 70.83,
      ego: [75.98, 77.98, 80.66, 79.56, 80.99], robot: [80.04, 81.00, 81.87, 81.78, 81.64] },
    { sub: "RoboTwin, clean to randomized", lo: 18, hi: 58, ticks: [20, 30, 40, 50], scratch: 24.08,
      ego: [31.76, 40.16, 41.08, 45.54, 47.86], robot: [38.70, 48.82, 50.54, 53.78, 52.80] },
  ],
  corpora: [
    { name: "Egocentric", hours: "17.5k h", samples: "1.40B", image: 202, action: 44.9, total: 247, c: "human" },
    { name: "Robot", hours: "8.3k h", samples: "770M", image: 222, action: 24.6, total: 246, c: "robot" },
  ],

  robotwin: { digits: 1, max: 80, ticks: [0, 20, 40, 60, 80], rows: [
    ["InternW0-Δ", 71.9, "mixed"], ["Qwen-RobotManip-Context", 69.4, "mixed"], ["OpenWAM-α", 48.7, "mixed"], ["Ours", 47.9, "human"],
    ["π0.5", 47.9, "robot"], ["4D-WAM", 41.8, "robot"], ["Spatial Forcing", 26.7, "robot"], ["X-VLA", 20.9, "robot"], ["Fast-WAM", 1.9, "none"] ] },
  liberoplus: { digits: 1, max: 100, ticks: [0, 25, 50, 75, 100], rows: [
    ["InternW0-Δ", 92.8, "mixed"], ["Qwen-RobotManip-Context", 91.4, "mixed"], ["π0.5", 84.4, "robot"], ["Ours", 81.0, "human"],
    ["4D-WAM", 71.0, "robot"], ["OpenWAM-α", 69.2, "mixed"], ["Fast-WAM", 51.5, "none"] ] },
  liberopro: { digits: 1, max: 65, ticks: [0, 20, 40, 60], rows: [
    ["OpenWAM-α", 57.9, "mixed"], ["π0.5", 53.3, "robot"], ["Ours", 51.6, "human"], ["4D-WAM", 50.4, "robot"],
    ["OpenVLA", 47.6, "robot"], ["π0", 45.2, "robot"], ["Fast-WAM", 42.7, "none"] ] },
  robodojo: { digits: 2, max: 34, ticks: [0, 10, 20, 30], rows: [
    ["InternW0-Δ", 30.77, "mixed"], ["Xiaomi-Robotics-1", 20.07, "robot"], ["OpenWAM-α", 17.18, "mixed"], ["Ours", 12.53, "human"],
    ["Spatial Forcing", 12.38, "robot"], ["π0.5", 11.41, "robot"], ["X-VLA", 10.13, "robot"], ["Fast-WAM", 3.48, "none"] ] },
};
