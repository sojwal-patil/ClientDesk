"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Menu, X } from "lucide-react";

interface LandingNavbarProps {
  isSignedIn: boolean;
}

export function LandingNavbar({ isSignedIn }: LandingNavbarProps) {
  const [mobileOpen, setMobileOpen] = React.useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-[#E5E7EB] bg-white/95 backdrop-blur-xs">
      <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Left: Logo & Wordmark */}
        <Link
          href="/"
          className="flex items-center gap-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5035ED] rounded-md"
        >
          <Image
            src="/logo.png"
            alt="ClientDesk logo"
            width={28}
            height={28}
            className="h-7 w-7 shrink-0 object-contain"
            priority
          />
          <span className="text-base font-semibold tracking-tight text-[#101828]">
            ClientDesk
          </span>
        </Link>

        {/* Centre: Anchor Navigation (Desktop) */}
        <nav
          aria-label="Landing page sections"
          className="hidden md:flex items-center gap-8"
        >
          <a
            href="#features"
            className="text-sm font-medium text-[#667085] hover:text-[#101828] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5035ED] rounded-sm"
          >
            Features
          </a>
          <a
            href="#how-it-works"
            className="text-sm font-medium text-[#667085] hover:text-[#101828] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5035ED] rounded-sm"
          >
            How it works
          </a>
        </nav>

        {/* Right: Auth / Workspace Actions (Desktop) */}
        <div className="hidden md:flex items-center gap-4">
          {isSignedIn ? (
            <Link
              href="/overview"
              className="inline-flex h-9 items-center gap-1.5 rounded-[8px] bg-[#5035ED] px-4 text-sm font-medium text-white hover:bg-[#4328D8] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5035ED] focus-visible:ring-offset-2"
            >
              Open Workspace
              <ArrowRight className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
            </Link>
          ) : (
            <>
              <Link
                href="/login"
                className="px-2 py-1.5 text-sm font-medium text-[#667085] hover:text-[#101828] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5035ED] rounded-sm"
              >
                Sign in
              </Link>
              <Link
                href="/register"
                className="inline-flex h-9 items-center gap-1.5 rounded-[8px] bg-[#5035ED] px-4 text-sm font-medium text-white hover:bg-[#4328D8] transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5035ED] focus-visible:ring-offset-2"
              >
                Get started
                <ArrowRight className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
              </Link>
            </>
          )}
        </div>

        {/* Mobile Menu Toggle */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-expanded={mobileOpen}
          aria-controls="landing-mobile-menu"
          aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
          className="inline-flex h-10 w-10 items-center justify-center rounded-[8px] border border-[#E5E7EB] text-[#667085] hover:bg-[#F8F9FC] hover:text-[#101828] md:hidden cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#5035ED]"
        >
          {mobileOpen ? (
            <X className="h-5 w-5" strokeWidth={1.5} aria-hidden="true" />
          ) : (
            <Menu className="h-5 w-5" strokeWidth={1.5} aria-hidden="true" />
          )}
        </button>
      </div>

      {/* Mobile Collapsible Menu */}
      {mobileOpen && (
        <div
          id="landing-mobile-menu"
          className="border-t border-[#E5E7EB] bg-white px-4 py-4 md:hidden"
        >
          <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
            <a
              href="#features"
              onClick={() => setMobileOpen(false)}
              className="rounded-[8px] px-3 py-2.5 text-sm font-medium text-[#667085] hover:bg-[#F8F9FC] hover:text-[#101828]"
            >
              Features
            </a>
            <a
              href="#how-it-works"
              onClick={() => setMobileOpen(false)}
              className="rounded-[8px] px-3 py-2.5 text-sm font-medium text-[#667085] hover:bg-[#F8F9FC] hover:text-[#101828]"
            >
              How it works
            </a>
          </nav>

          <div className="mt-3 flex flex-col gap-2 border-t border-[#E5E7EB] pt-3">
            {isSignedIn ? (
              <Link
                href="/overview"
                onClick={() => setMobileOpen(false)}
                className="inline-flex h-10 items-center justify-center gap-1.5 rounded-[8px] bg-[#5035ED] px-4 text-sm font-medium text-white hover:bg-[#4328D8]"
              >
                Open Workspace
                <ArrowRight className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
              </Link>
            ) : (
              <>
                <Link
                  href="/register"
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex h-10 items-center justify-center gap-1.5 rounded-[8px] bg-[#5035ED] px-4 text-sm font-medium text-white hover:bg-[#4328D8]"
                >
                  Get started
                  <ArrowRight className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                </Link>
                <Link
                  href="/login"
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex h-10 items-center justify-center rounded-[8px] border border-[#E5E7EB] bg-white px-4 text-sm font-medium text-[#101828] hover:bg-[#F8F9FC]"
                >
                  Sign in
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
