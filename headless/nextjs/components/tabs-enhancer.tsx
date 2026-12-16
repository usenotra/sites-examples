"use client";

import { useEffect } from "react";

// <Tabs> arrives as panels with a title each, which read fine without
// JavaScript. This adds a tab button per panel and shows one at a time.
export function TabsEnhancer() {
  useEffect(() => {
    for (const root of document.querySelectorAll<HTMLElement>("[data-notra-tabs]:not([data-ready])")) {
      const list = root.querySelector<HTMLElement>("[data-tablist]");
      const panels = [...root.querySelectorAll<HTMLElement>("[data-notra-tab]")].filter(
        (panel) => panel.closest("[data-notra-tabs]") === root,
      );
      if (!list || panels.length === 0) {
        continue;
      }
      const buttons = panels.map((panel, index) => {
        const button = document.createElement("button");
        button.type = "button";
        button.role = "tab";
        button.textContent = panel.dataset.title ?? `Tab ${index + 1}`;
        panel.querySelector(":scope > [data-notra-tab-title]")?.remove();
        button.addEventListener("click", () => select(index));
        list.append(button);
        return button;
      });
      const select = (selected: number) => {
        buttons.forEach((button, index) => {
          button.setAttribute("aria-selected", String(index === selected));
          panels[index]!.hidden = index !== selected;
        });
      };
      select(0);
      root.dataset.ready = "";
    }
  }, []);
  return null;
}
