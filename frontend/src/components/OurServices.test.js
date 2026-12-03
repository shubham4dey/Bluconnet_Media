
/**
 * Tests — Our Services Home Page section
 *
 * Covers:
 * - Section heading and description
 * - Six service cards and their actual content
 * - Sticky stacked-card architecture
 * - Shared card slot and increasing z-index
 * - Light and dark theme styling
 */

/* eslint-disable testing-library/no-container, testing-library/no-node-access */

import React, { useEffect } from "react";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import OurServices from "./OurServices";
import { ThemeProvider, useTheme } from "../context/ThemeContext";

beforeAll(() => {
  if (!window.IntersectionObserver) {
    window.IntersectionObserver = class IntersectionObserverStub {
      constructor(callback) {
        this.callback = callback;
      }

      observe() {}
      unobserve() {}
      disconnect() {}

      takeRecords() {
        return [];
      }
    };
  }

  if (!window.ResizeObserver) {
    window.ResizeObserver = class ResizeObserverStub {
      observe() {}
      unobserve() {}
      disconnect() {}
    };
  }
});

const DarkModeSection = () => {
  const { toggleTheme } = useTheme();

  useEffect(() => {
    toggleTheme();
  }, [toggleTheme]);

  return <OurServices />;
};

const renderSection = (dark = false) =>
  render(
    <MemoryRouter>
      <ThemeProvider>
        {dark ? <DarkModeSection /> : <OurServices />}
      </ThemeProvider>
    </MemoryRouter>,
  );

const getSection = (container) =>
  container.querySelector("section");

const getCards = (container) =>
  container.querySelectorAll("article");

const getServicesLabel = (container) =>
  container.querySelector(
    "div.inline-flex.items-center.gap-2.rounded-full",
  );

afterEach(() => {
  document.body.innerHTML = "";
});

test("renders the services label, heading and description", () => {
  const { container } = renderSection();

  const label = getServicesLabel(container);

  expect(label).not.toBeNull();
  expect(label).toHaveTextContent("OUR SERVICES");
  expect(label.className).toContain("uppercase");
  expect(label.className).toContain("text-emerald-700");

  const heading = screen.getByRole("heading", { level: 2 });

  // Heading text is split across two JSX spans.
  expect(heading.textContent.replace(/\s+/g, " ").trim()).toBe(
    "PERFORMANCE MARKETINGSOLUTIONS THAT DELIVER",
  );

  // The second span contains the gradient accent.
  const headingAccent = heading.querySelectorAll("span")[1];

  expect(headingAccent).toBeInTheDocument();
  expect(headingAccent.className).toContain("text-transparent");
  expect(headingAccent.className).toContain("bg-clip-text");

  expect(
    screen.getByText(
      /Powerful performance marketing solutions built to connect brands, partners and audiences while driving measurable growth/,
    ),
  ).toBeInTheDocument();

  const section = getSection(container);

  expect(section).toHaveAttribute("id", "our-services");
  expect(section.className).toContain("bg-white");
});

test("all six services render their number, category, title, description and icon", () => {
  const { container } = renderSection();

  const cards = getCards(container);

  expect(cards).toHaveLength(6);

  const expected = [
    [
      "01",
      "PARTNERS",
      "Affiliate Marketing",
      "Affiliate marketing lets advertisers pay partners only to performance-based outcomes.",
    ],
    [
      "02",
      "PERFORMANCE",
      "CPA & CPL Campaigns",
      "CPA and CPL campaigns directly align your ad spend with measurable performance",
    ],
    [
      "03",
      "AI POWERED",
      "Smartlink Technology",
      "A smartlink is a single link that sends each visitor to the offer most likely to convert for them.",
    ],
    [
      "04",
      "ANALYTICS",
      "Real-Time Tracking",
      "Clicks, conversions and revenue as they happen",
    ],
    [
      "05",
      "GLOBAL",
      "Global Reach",
      "Expanding into a new market requires establishing a strong, discoverable presence.",
    ],
    [
      "06",
      "24 / 7",
      "Dedicated Support",
      "Performance campaigns don't stop at the end of the working day",
    ],
  ];

  expected.forEach(([number, badge, title, description], index) => {
    const card = cards[index];

    expect(card).toHaveTextContent(number);
    expect(card).toHaveTextContent(badge);
    expect(card).toHaveTextContent(title);
    expect(card).toHaveTextContent(description);
    expect(card).toHaveTextContent("BluConnet");

    expect(card.querySelector("svg")).toBeInTheDocument();

    // Premium card shell
    expect(card.className).toContain("rounded-");
    expect(card.className).toContain("overflow-hidden");
    expect(card.className).toContain("border");
  });
});

test("one tall section feeds a single sticky viewport stage", () => {
  const { container } = renderSection();

  const section = getSection(container);

  expect(section.style.height).toBe("1400vh");

  const stages = container.querySelectorAll(".sticky");

  expect(stages).toHaveLength(1);

  const stage = stages[0];

  expect(stage.className).toContain("top-0");
  expect(stage.className).toContain("h-screen");
  expect(stage.className).toContain("overflow-hidden");

  expect(stage).not.toHaveClass("overflow-x-auto");
});

test("all six cards share one central slot and stack by rising z-index", () => {
  const { container } = renderSection();

  const cards = getCards(container);

  expect(cards).toHaveLength(6);

  const slotClasses = new Set();

  cards.forEach((card, index) => {
    const layer = card.parentElement;
    const slot = layer.parentElement;

    // All cards occupy the same centred slot.
    slotClasses.add(slot.className);

    expect(slot.className).toContain("absolute");
    expect(slot.className).toContain("justify-center");

    // Every incoming card stacks above the previous card.
    expect(layer.style.zIndex).toBe(String(index + 1));

    // Actual responsive width classes from OurServices.jsx.
    expect(layer.className).toContain(
      "max-w-[calc(100vw-24px)]",
    );
    expect(layer.className).toContain("sm:max-w-[700px]");
    expect(layer.className).toContain("md:max-w-[820px]");
    expect(layer.className).toContain("lg:max-w-[1020px]");
    expect(layer.className).toContain("xl:max-w-[1080px]");
  });

  expect(slotClasses.size).toBe(1);
});

test("night theme switches the section and service cards to the dark palette", () => {
  const { container } = renderSection(true);

  const section = getSection(container);

  expect(section.className).toContain("bg-[#050508]");

  const servicesLabel = getServicesLabel(container);

  expect(servicesLabel).not.toBeNull();
  expect(servicesLabel).toHaveTextContent("OUR SERVICES");
  expect(servicesLabel.className).toContain("uppercase");
  expect(servicesLabel.className).toContain("text-[#d4e157]");

  const heading = screen.getByRole("heading", { level: 2 });

  expect(heading.className).toContain("text-white");

  const cards = getCards(container);

  expect(cards).toHaveLength(6);

  cards.forEach((card) => { 
    expect(card.className).toContain("bg-[#0a0f22]");
    expect(card.className).toContain("border-white");
  });
});
