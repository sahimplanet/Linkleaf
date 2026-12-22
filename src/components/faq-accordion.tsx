"use client";

import React, { useState } from "react";
import { ChevronDown } from "lucide-react";

const FAQ_ITEMS = [
  {
    q: "What makes Linkleaf different from a regular link page?",
    a: "Linkleaf combines a calm link-in-bio page with blended custom background uploads, a live theme visualizer, right-to-left (RTL) entrance animations, CEO role tags, database-backed verification badges, a built-in creator shop with discounts, and remixable interactive data visualizations.",
  },
  {
    q: "Can I get paid and sell products directly from Linkleaf?",
    a: "Yes. Open the Shop tab inside your studio to publish digital goods, coaching calls, or physical items. Add an external checkout URL or accept instant on-the-go order requests, apply discount codes, and track orders and earnings inside your analytics dashboard.",
  },
  {
    q: "How do CEO tags and verification badges work?",
    a: "In your Profile tab you can add a CEO or founder role tag — displayed as 'CEO of YourCompany' or 'CEO in YourCompany' right beneath your handle. The blue verification checkmark only appears on the front end when your account is marked verified in the database.",
  },
  {
    q: "Can I connect my QR code to offline traffic?",
    a: "Every Linkleaf page generates a crisp downloadable PNG QR code you can print on flyers, business cards, packaging, or event slides to send visitors straight back to your links, shop, and broadcasts.",
  },
  {
    q: "How do I message or grow my audience across channels?",
    a: "Use the Messages tab to collect visitor inquiries and publish broadcasts directly on your profile, and open Tools to manage your audience contact list, schedule content in the social planner, and set up keyword auto-reply templates.",
  },
  {
    q: "Do I need a website to use Linkleaf?",
    a: "No separate website is required. Claim your handle, customize your colors and background blending, upload links, products, and app suggestions, and publish your page in minutes.",
  },
];

export function FaqAccordion() {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <div className="mx-auto mt-10 max-w-2xl space-y-3">
      {FAQ_ITEMS.map((item, idx) => {
        const isOpen = openIdx === idx;
        return (
          <div
            key={item.q}
            className="overflow-hidden rounded-3xl bg-[#500010] text-white transition-colors"
          >
            <button
              type="button"
              onClick={() => setOpenIdx(isOpen ? null : idx)}
              aria-expanded={isOpen}
              className="flex w-full items-center justify-between gap-4 px-6 py-5 text-left text-base font-semibold sm:text-lg"
            >
              <span>{item.q}</span>
              <ChevronDown
                className={`h-5 w-5 shrink-0 transition-transform duration-200 ${
                  isOpen ? "rotate-180" : ""
                }`}
              />
            </button>
            {isOpen && (
              <div className="px-6 pb-5 text-sm leading-relaxed text-[#F5D6DC]">
                {item.a}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
