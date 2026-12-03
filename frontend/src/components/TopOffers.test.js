
import React from "react";
import { render, screen, fireEvent, act } from "@testing-library/react";
import TopOffers from "./TopOffers";

test("DIAGNOSTIC: check imported icon components", () => {
  const icons = require("react-icons/fa");

  const iconNames = [
    "FaAmazon",
    "FaArrowLeft",
    "FaArrowRight",
    "FaBitcoin",
    "FaChartLine",
    "FaCloud",
    "FaDice",
    "FaGraduationCap",
    "FaHeart",
    "FaHeartbeat",
    "FaLandmark",
    "FaMapMarkerAlt",
    "FaMobileAlt",
    "FaPlane",
    "FaShieldAlt",
    "FaSun",
    "FaHome",
    "FaStar",
    "FaClipboardList",
  ];

  const missing = iconNames.filter((name) => !icons[name]);

  console.log("Missing icons:", missing);

  expect(missing).toEqual([]);
});

let mockIsDarkMode = false;

// Stable Framer Motion mock.
// Cache each motion component so React does not recreate
// component types on every render.
jest.mock("framer-motion", () => {
  const React = require("react");
  const componentCache = new Map();

  const createMotionElement = (tag) =>
    React.forwardRef((props, ref) => {
      const {
        initial,
        animate,
        exit,
        whileInView,
        whileHover,
        whileTap,
        whileFocus,
        whileDrag,
        transition,
        viewport,
        variants,
        layout,
        layoutId,
        drag,
        dragConstraints,
        onAnimationStart,
        onAnimationComplete,
        ...rest
      } = props;

      return React.createElement(tag, {
        ...rest,
        ref,
      });
    });

  const motion = new Proxy(
    {},
    {
      get: (_target, tag) => {
        if (typeof tag !== "string") return undefined;

        if (!componentCache.has(tag)) {
          componentCache.set(tag, createMotionElement(tag));
        }

        return componentCache.get(tag);
      },
    }
  );

  return { motion };
});

jest.mock(
  "react-router-dom",
  () => {
    const React = require("react");

    return {
      Link: ({ to, children, ...props }) =>
        React.createElement("a", { href: to, ...props }, children),
    };
  },
  { virtual: true }
);

jest.mock("../context/ThemeContext", () => ({
  useTheme: () => ({ isDarkMode: mockIsDarkMode }),
}));

const expectedOffers = [
  {
    number: "01",
    name: "Amazon US - CPL",
    category: "E-commerce",
    payout: "$45.00",
    location: "US",
    image:
      "https://res.cloudinary.com/wyixfdon/image/upload/v1791374518/a1_swuodx.png",
  },
  {
    number: "02",
    name: "Loan - CPL",
    category: "Finance",
    payout: "$82.00",
    location: "IN",
    image:
      "https://res.cloudinary.com/wyixfdon/image/upload/v1791374525/a2_resycz.png",
  },
  {
    number: "03",
    name: "Solar Energy",
    category: "Renewable Energy",
    payout: "$120.00",
    location: "UK",
    image:
      "https://res.cloudinary.com/wyixfdon/image/upload/v1793000466/SolarEnergy_fw0ktb.jpg",
  },
  {
    number: "04",
    name: "Home Improvement",
    category: "Home Improvement",
    payout: "$85.00",
    location: "UK",
    image:
      "https://res.cloudinary.com/wyixfdon/image/upload/v1793000460/HomeImprovement_phrfhm.jpg",
  },
  {
    number: "05",
    name: "Insurance - CPL",
    category: "Insurance",
    payout: "$36.00",
    location: "US",
    image:
      "https://res.cloudinary.com/wyixfdon/image/upload/v1791374548/a5_s68jm0.png",
  },
  {
    number: "06",
    name: "Travel Booking - CPS",
    category: "Travel",
    payout: "$28.00",
    location: "UK",
    image:
      "https://res.cloudinary.com/wyixfdon/image/upload/v1791374555/a6_jdaca8.png",
  },
  {
    number: "07",
    name: "Forex Trading - CPA",
    category: "Finance",
    payout: "$120.00",
    location: "Global",
    image:
      "https://res.cloudinary.com/wyixfdon/image/upload/v1791374561/a7_m9rmep.png",
  },
  {
    number: "08",
    name: "Health Supplement - COD",
    category: "Health",
    payout: "$52.00",
    location: "DE",
    image:
      "https://res.cloudinary.com/wyixfdon/image/upload/v1791374581/a8_j7uhwu.png",
  },
  {
    number: "09",
    name: "SaaS Subscription - Recurring",
    category: "Software",
    payout: "$65.00",
    location: "Global",
    image:
      "https://res.cloudinary.com/wyixfdon/image/upload/v1791374587/a9_a0s6il.png",
  },
  {
    number: "10",
    name: "Astrology",
    category: "Astrology",
    payout: "$35.00",
    location: "UK",
    image:
      "https://res.cloudinary.com/wyixfdon/image/upload/v1793000456/Astrology_o43ewd.jpg",
  },
  {
    number: "11",
    name: "Education Course - CPS",
    category: "Education",
    payout: "$30.00",
    location: "US",
    image:
      "https://res.cloudinary.com/wyixfdon/image/upload/v1791374614/a11_duxmzw.png",
  },
  {
    number: "12",
    name: "Mobile Recharge - CPS",
    category: "Telecom",
    payout: "$12.00",
    location: "IN",
    image:
      "https://res.cloudinary.com/wyixfdon/image/upload/v1791374621/a12_yidimi.png",
  },
  {
    number: "13",
    name: "Survey",
    category: "Survey",
    payout: "$8.00",
    location: "UK",
    image:
      "https://res.cloudinary.com/wyixfdon/image/upload/v1793000450/Survey_tokgfh.jpg",
  },
  {
    number: "14",
    name: "Finance",
    category: "Finance",
    payout: "$65.00",
    location: "UK",
    image:
      "https://res.cloudinary.com/wyixfdon/image/upload/v1793000441/Finance_twzakw.jpg",
  },
];

const renderSection = (darkMode = false) => {
  mockIsDarkMode = darkMode;
  return render(<TopOffers />);
};

const getActiveCard = (container) =>
  container.querySelector('article[data-active="true"]');

const getActiveNumber = (container) =>
  getActiveCard(container).querySelector("[data-offer-number]").textContent;

const advanceTimers = (milliseconds) => {
  act(() => {
    jest.advanceTimersByTime(milliseconds);
  });
};

describe("TopOffers offer cards", () => {
  test("renders all 14 offer cards with their exact content and image URLs", () => {
    const { container } = renderSection();

    const cards = Array.from(container.querySelectorAll("article"));
    const images = Array.from(container.querySelectorAll("article img"));

    expect(cards).toHaveLength(14);
    expect(images).toHaveLength(14);

    expectedOffers.forEach((offer, index) => {
      const card = cards[index];

      expect(card.querySelector("[data-offer-number]")).toHaveAttribute(
        "data-offer-number",
        offer.number
      );
      expect(card).toHaveTextContent(offer.name);
      expect(card).toHaveTextContent(offer.category);
      expect(card).toHaveTextContent(offer.payout);
      expect(card).toHaveTextContent(offer.location);
      expect(images[index]).toHaveAttribute("src", offer.image);
      expect(images[index]).toHaveAttribute("alt", "");
    });
  });

  test("starts with offer 01 active and only one card active", () => {
    const { container } = renderSection();

    expect(getActiveNumber(container)).toBe("01");
    expect(
      container.querySelectorAll('article[data-active="true"]')
    ).toHaveLength(1);
  });
});

describe("TopOffers manual navigation", () => {
  test("next and previous buttons navigate and wrap around", () => {
    const { container } = renderSection();

    const next = screen.getByRole("button", { name: "Next offers" });
    const previous = screen.getByRole("button", {
      name: "Previous offers",
    });

    fireEvent.click(previous);
    expect(getActiveNumber(container)).toBe("14");

    fireEvent.click(next);
    expect(getActiveNumber(container)).toBe("01");

    fireEvent.click(next);
    expect(getActiveNumber(container)).toBe("02");

    fireEvent.click(previous);
    expect(getActiveNumber(container)).toBe("01");
  });

  test("renders 14 pagination buttons and activates the selected offer", () => {
    const { container } = renderSection();

    const paginationButtons = screen.getAllByRole("button", {
      name: /^Show offer \d{2}$/,
    });

    expect(paginationButtons).toHaveLength(14);

    fireEvent.click(paginationButtons[6]);
    expect(getActiveNumber(container)).toBe("07");

    fireEvent.click(paginationButtons[13]);
    expect(getActiveNumber(container)).toBe("14");
  });
});

describe("TopOffers autoplay", () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.clearAllTimers();
    jest.useRealTimers();
  });

  test("advances every 4000ms and loops from offer 14 to offer 01", () => {
    const { container } = renderSection();

    expect(getActiveNumber(container)).toBe("01");

    advanceTimers(3999);
    expect(getActiveNumber(container)).toBe("01");

    advanceTimers(1);
    expect(getActiveNumber(container)).toBe("02");

    advanceTimers(12 * 4000);
    expect(getActiveNumber(container)).toBe("14");

    advanceTimers(4000);
    expect(getActiveNumber(container)).toBe("01");
  });

  test("pauses on mouse enter and resumes on mouse leave", () => {
    const { container } = renderSection();
    const carousel = container.querySelector(".mt-10");

    expect(carousel).not.toBeNull();

    fireEvent.mouseEnter(carousel);
    advanceTimers(8000);
    expect(getActiveNumber(container)).toBe("01");

    fireEvent.click(screen.getByRole("button", { name: "Next offers" }));
    expect(getActiveNumber(container)).toBe("02");

    advanceTimers(8000);
    expect(getActiveNumber(container)).toBe("02");

    fireEvent.mouseLeave(carousel);
    advanceTimers(3999);
    expect(getActiveNumber(container)).toBe("02");

    advanceTimers(1);
    expect(getActiveNumber(container)).toBe("03");
  });

  test("touch start resets the autoplay countdown without changing the active offer", () => {
    const { container } = renderSection();
    const carousel = container.querySelector(".mt-10");

    advanceTimers(3000);
    fireEvent.touchStart(carousel);

    expect(getActiveNumber(container)).toBe("01");

    advanceTimers(1000);
    expect(getActiveNumber(container)).toBe("01");

    advanceTimers(3000);
    expect(getActiveNumber(container)).toBe("02");
  });
});

describe("TopOffers theming and section content", () => {
  test("renders the light theme palette and section heading", () => {
    const { container } = renderSection(false);

    const section = container.querySelector("#top-offers");
    const badge = screen.getByText("TOP OFFERS").parentElement;

    expect(section).toHaveClass("bg-white");
    expect(section).toHaveClass("border-b");
    expect(section).toHaveClass("border-t");
    expect(badge).toHaveClass("text-emerald-700");

    expect(
      screen.getByRole("heading", {
        name: /Explore High-Converting Offers/i,
      })
    ).toBeInTheDocument();

    expect(
      screen.getByText(
        /Discover our top performing offers across multiple verticals/i
      )
    ).toBeInTheDocument();
  });

  test("renders the dark theme palette and section heading", () => {
    const { container } = renderSection(true);

    const section = container.querySelector("#top-offers");
    const badge = screen.getByText("TOP OFFERS").parentElement;

    expect(section).toHaveClass("bg-[#050508]");
    expect(badge.className).toContain("text-[#d4e157]");

    expect(
      screen.getByRole("heading", {
        name: /Explore High-Converting Offers/i,
      })
    ).toBeInTheDocument();
  });

  test("renders both View All Offers links with their actual destinations", () => {
    renderSection();

    const links = screen.getAllByRole("link", {
      name: "View All Offers",
    });

    expect(links).toHaveLength(2);
    expect(links[0]).toHaveAttribute("href", "/portfolio");
    expect(links[1]).toHaveAttribute("href", "/services/affiliate");
  });
});
