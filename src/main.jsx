import React from "react";
import { createRoot } from "react-dom/client";
import Bloom from "./bloom-sanctuary.jsx";

window.storage = {
  get: async (k) => localStorage.getItem(k),
  set: async (k, v) => localStorage.setItem(k, v),
};

createRoot(document.getElementById("root")).render(<Bloom />);
