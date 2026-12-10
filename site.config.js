// Public information of the page. Everything that names people, institutions or links lives here.
// An empty entry hides its part of the page, so the page can go online before every detail is fixed.
window.SITE = {
  venue: "",                                   // for example "CVPR 2027". Leave empty to hide the line.
  // One entry per author: { name: "Ada Lovelace", url: "https://...", aff: [1], note: "*" }.
  // aff lists positions in affiliations, starting at 1. Leave the list empty to hide authors and affiliations.
  authors: [
    { name: "Kaiwen Song", url: "https://kevin2000a.github.io/", aff: [1, 2], note: "" },
    { name: "Tenghui Wang", url: "", aff: [3, 2], note: "" },
    { name: "Kerui Ren", url: "https://cskrren.github.io/", aff: [3, 1], note: "" },
    { name: "Yuping He", url: "", aff: [1], note: "" },
    { name: "Jinkai Cui", url: "", aff: [2], note: "" },
    { name: "Haoyu Guo", url: "https://scholar.google.com/citations?user=56yI64J5Ot8C", aff: [1], note: "" },
    { name: "Chunhua Shen", url: "https://cshen.github.io/", aff: [4, 1], note: "" },
    { name: "Tao Lu", url: "https://inspirelt.github.io/", aff: [1], note: "" },
    { name: "Junting Dong", url: "https://jtdong.com/", aff: [1], note: "†" },
    { name: "Mulin Yu", url: "https://mulinyu.github.io/", aff: [1], note: "†" },
    { name: "Juyong Zhang", url: "https://juyong.github.io/", aff: [2], note: "†" },
  ],
  affiliations: [
    "Shanghai Artificial Intelligence Laboratory",
    "University of Science and Technology of China",
    "Shanghai Jiao Tong University",
    "Zhejiang University",
  ],
  notes: { "†": "Corresponding authors" },
  links: {                                     // an empty link shows the button as "coming soon"
    paper: "https://kevin2000a.github.io/lend_me_your_hands/assets/paper.pdf",
    arxiv: "https://arxiv.org/abs/2612.15069",
    code: "https://github.com/kevin2000A/LendMeYourHands",
    data: "https://huggingface.co/datasets/kevin0002/LendMeYourHands-data",
    checkpoints: "https://huggingface.co/collections/kevin0002/lend-me-your-hands-6b16d5865a972226a80d6a26",
  },
  // BibTeX entry as one string between backticks. Leave empty to hide the block.
  bibtex: `@misc{song2026lend,
  title         = {Lend Me Your Hands: Exploring Egocentric-Only Pretraining of World Action Models},
  author        = {Kaiwen Song and Tenghui Wang and Kerui Ren and Yuping He and Jinkai Cui and Haoyu Guo and Chunhua Shen and Tao Lu and Junting Dong and Mulin Yu and Juyong Zhang},
  year          = {2026},
  eprint        = {2612.15069},
  archivePrefix = {arXiv},
  primaryClass  = {cs.RO},
  url           = {https://arxiv.org/abs/2612.15069}
}`,
};
