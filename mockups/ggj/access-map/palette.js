// Shared 32-color palette for the terrain, sprites, and animated sea.
(() => {
  const ns = (window.GGJAccessMap = window.GGJAccessMap || {});
  ns.palette = {
    ink: "#29313b",
    shadow: "#414b50",
    sea: ["#3e5b6f", "#496b7d", "#597b88", "#72939b", "#9aaca8"],
    green: ["#35483b", "#455a43", "#566b48", "#6b7e50", "#84935e", "#9ca676"],
    earth: [
      "#584c40",
      "#796953",
      "#9b8868",
      "#b6a485",
      "#cdbb95",
      "#e2d4ad",
      "#efe5cb",
    ],
    slate: ["#65747d", "#8c999c", "#b5bdb3"],
    brick: ["#79504b", "#a36854", "#bd8265"],
    rose: ["#916875", "#ba8e93", "#d4afb0"],
    gold: ["#af8c50", "#cfb16e", "#e2c98a"],
  };
})();
