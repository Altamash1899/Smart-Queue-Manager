"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Navbar } from "@/components/Navbar";
import { Button } from "@/components/ui/Button";
import { serviceAPI, type Service } from "@/lib/api";
import { AnimatedBackground } from "@/components/AnimatedBackground";
import { cn } from "@/lib/utils";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

const QUEUE_STEPS = [
  {
    number: "01",
    title: "Choose your service",
    description: "Select from General Enquiry, Cash Counter, Customer Service, or Document Service.",
  },
  {
    number: "02",
    title: "Reserve or walk in",
    description: "Book a 1-hour slot in advance or get a walk-in token instantly.",
  },
  {
    number: "03",
    title: "Wait comfortably",
    description: "Monitor your queue position and estimated wait time from any device.",
  },
  {
    number: "04",
    title: "Get served",
    description: "Your token is called. Walk to the counter. No standing in line.",
  },
];

export default function HomePage() {
  const prefersReduced = useReducedMotion();
  const heroRef = useRef<HTMLDivElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);
  const section2Ref = useRef<HTMLDivElement>(null);
  const servicesRef = useRef<HTMLDivElement>(null);
  const [services, setServices] = useState<Service[]>([]);
  const { scrollY } = useScroll();
  const heroContentY = useTransform(scrollY, [0, 400], [0, -80]);
  const heroContentOpacity = useTransform(scrollY, [0, 400], [1, 0.3]);

  useEffect(() => {
    if (prefersReduced || !heroRef.current || !pinRef.current) return;

    const ctx = gsap.context(() => {
      gsap.to(heroRef.current, {
        y: -80,
        opacity: 0.3,
        ease: "none",
        scrollTrigger: {
          trigger: pinRef.current,
          start: "top top",
          end: "bottom top",
          scrub: 1,
          pin: true,
        },
      });
    });

    return () => ctx.revert();
  }, [prefersReduced]);

  useEffect(() => {
    if (prefersReduced || !section2Ref.current) return;

    const ctx = gsap.context(() => {
      gsap.from("[data-step]", {
        y: 60,
        opacity: 0,
        stagger: 0.15,
        duration: 1,
        ease: "power3.out",
        scrollTrigger: {
          trigger: section2Ref.current,
          start: "top 70%",
        },
      });
    });

    return () => ctx.revert();
  }, [prefersReduced]);

  useEffect(() => {
    if (prefersReduced || !servicesRef.current) return;

    const ctx = gsap.context(() => {
      gsap.from("[data-service]", {
        y: 50,
        opacity: 0,
        stagger: 0.1,
        duration: 0.8,
        ease: "power3.out",
        scrollTrigger: {
          trigger: servicesRef.current,
          start: "top 80%",
        },
      });
    });

    return () => ctx.revert();
  }, [prefersReduced]);

  useEffect(() => {
    serviceAPI
      .getAll()
      .then((res) => setServices(res.data.filter((s) => s.active)))
      .catch(() => { /* silent fallback */ });
  }, []);

  return (
    <>
      <AnimatedBackground />
      <Navbar />
      <main className="relative">
        {/* Hero: Full-bleed editorial with pinned scrub */}
        <section
          ref={pinRef}
          className="relative min-h-[100svh] flex items-center overflow-hidden"
        >
          <motion.div
            ref={heroRef}
            className="w-full"
            style={{ transform: `translateY(${heroContentY}px)`, opacity: heroContentOpacity }}
          >
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-24 sm:py-32">
              <div className="max-w-4xl">
                <motion.p
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                  className="text-sm font-medium tracking-widest uppercase text-terracotta mb-6"
                >
                  Digital Queue Management
                </motion.p>

                <motion.h1
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.8, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
                  className="display-xl text-charcoal dark:text-[#e8e4de] mb-8"
                >
                  No more waiting in line.
                  <br />
                  <span className="italic text-terracotta">Book ahead or walk in.</span>
                </motion.h1>

                <motion.p
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 0.25, ease: [0.16, 1, 0.3, 1] }}
                  className="text-lg sm:text-xl text-charcoal-light dark:text-[#b0a99f] max-w-xl mb-10 leading-relaxed"
                >
                  A complete queue management system. Book a 1-hour slot in advance,
                  or get a walk-in token. Monitor your position from anywhere.
                </motion.p>

                <motion.div
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 0.4, ease: [0.16, 1, 0.3, 1] }}
                  className="flex flex-wrap gap-4"
                >
                  <Link href="/register">
                    <Button size="lg">
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="mr-2" aria-hidden="true">
                        <path d="M12 5v14M5 12h14" />
                      </svg>
                      Create your account
                    </Button>
                  </Link>
                  <Link href="/login">
                    <Button variant="secondary" size="lg">
                      Sign in to existing account
                    </Button>
                  </Link>
                </motion.div>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1, duration: 0.8 }}
            className="absolute bottom-8 left-1/2 -translate-x-1/2 text-charcoal-light/50 dark:text-[#b0a99f]/50 animate-bounce"
            aria-hidden="true"
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M12 5v14M19 12l-7 7-7-7" />
            </svg>
          </motion.div>
        </section>

        {/* How It Works: Dense steps with offset layout */}
        <section ref={section2Ref} className="py-24 sm:py-32 bg-warm-white/50 dark:bg-[#1a1816]/50 relative z-10">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid lg:grid-cols-[1fr_2fr] gap-12 lg:gap-20">
              {/* Left: Sticky label */}
              <div className="lg:sticky lg:top-24 lg:self-start">
                <motion.p
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="text-sm font-medium tracking-widest uppercase text-terracotta mb-3"
                >
                  How it works
                </motion.p>
                <motion.h2
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 }}
                  className="display-md text-charcoal dark:text-[#e8e4de] mb-4"
                >
                  Four steps.
                  <br />
                  <span className="italic">Zero standing.</span>
                </motion.h2>
                <motion.p
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                  className="text-charcoal-light dark:text-[#b0a99f] leading-relaxed"
                >
                  The entire queue experience — from getting a token to being
                  served — happens on your phone or computer.
                </motion.p>
              </div>

              {/* Right: Steps */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="space-y-0"
              >
                {QUEUE_STEPS.map((step) => (
                  <motion.div
                    key={step.number}
                    data-step
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, delay: 0.1 }}
                    className="grid grid-cols-[4rem_1fr] gap-6 py-8 border-b border-warm-gray-dark dark:border-[#3a3632] last:border-b-0"
                  >
                    <span className="font-display text-4xl text-terracotta/30">
                      {step.number}
                    </span>
                    <div>
                      <h3 className="font-ui text-lg font-semibold text-charcoal dark:text-[#e8e4de] mb-2">
                        {step.title}
                      </h3>
                      <p className="text-charcoal-light dark:text-[#b0a99f] leading-relaxed">
                        {step.description}
                      </p>
                    </div>
                  </motion.div>
                ))}
              </motion.div>
            </div>
          </div>
        </section>

        {/* Services: Full-bleed editorial moment with dynamic data */}
        <section ref={servicesRef} className="py-24 sm:py-32 relative z-10">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
              className="max-w-3xl mx-auto text-center mb-16"
            >
              <p className="text-sm font-medium tracking-widest uppercase text-sage-dark mb-3">
                Available services
              </p>
              <h2 className="display-lg text-charcoal dark:text-[#e8e4de] mb-4">
                One queue per service.
              </h2>
              <p className="text-charcoal-light dark:text-[#b0a99f] text-lg leading-relaxed">
                Each counter runs its own queue. Pick the service you need and
                join that line — digitally.
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
            >
              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-px bg-warm-gray-dark dark:bg-[#3a3632]">
                {services.length > 0
                  ? services.map((service) => (
                    <motion.div
                      key={service.id}
                      data-service
                      whileHover={{ backgroundColor: "rgba(196, 93, 62, 0.04)", y: -4 }}
                      transition={{ duration: 0.2 }}
                      className="bg-warm-white dark:bg-[#222019] p-8 text-center"
                    >
                      <span className="inline-block font-display text-5xl text-terracotta/20 mb-4">
                        {service.tokenPrefix}
                      </span>
                      <h3 className="font-ui font-semibold text-charcoal dark:text-[#e8e4de] mb-2">
                        {service.serviceName}
                      </h3>
                      <p className="text-sm text-charcoal-light dark:text-[#b0a99f] leading-relaxed">
                        {service.description}
                      </p>
                    </motion.div>
                  ))
                    : [0, 1, 2, 3].map((i) => (
                    <div key={i} className="bg-warm-white dark:bg-[#222019] p-8 text-center animate-pulse">
                      <span className="inline-block w-12 h-12 rounded-full bg-warm-gray dark:bg-[#2a2622] mb-4" />
                      <div className="h-4 w-3/4 mx-auto mb-2 rounded bg-warm-gray dark:bg-[#2a2622]" />
                      <div className="h-3 w-full rounded bg-warm-gray dark:bg-[#2a2622]" />
                    </div>
                  ))}
              </div>
            </motion.div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-24 sm:py-32 bg-charcoal relative z-10">
          <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 text-center">
            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-sm font-medium tracking-widest uppercase text-terracotta mb-3"
            >
              Ready to skip the line?
            </motion.p>
            <motion.h2
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="display-md text-warm-white mb-6"
            >
              Book your slot in seconds.
            </motion.h2>
            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="text-warm-white/80 text-lg leading-relaxed mb-8 max-w-xl mx-auto"
            >
              Book a 1-hour slot in advance, or just walk in and get a token instantly.
            </motion.p>
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="flex flex-wrap gap-4 justify-center"
            >
              <Link href="/register">
                <Button size="lg" className="w-full sm:w-auto">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="mr-2" aria-hidden="true">
                    <path d="M12 5v14M5 12h14" />
                  </svg>
                  Create your account
                </Button>
              </Link>
              <Link href="/login">
                <Button variant="secondary" size="lg" className="w-full sm:w-auto bg-transparent border-warm-white/30 text-warm-white hover:bg-white/10 hover:border-warm-white/50">
                  Sign in to existing account
                </Button>
              </Link>
            </motion.div>
          </div>
        </section>

        {/* Footer */}
        <footer className="border-t border-warm-gray-dark dark:border-[#3a3632] py-12 bg-warm-white dark:bg-[#1a1816]">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              <p className="font-display text-lg text-charcoal dark:text-[#e8e4de]">Smart Queue</p>
              <p className="text-sm text-charcoal-light dark:text-[#b0a99f]">
                A digital queue management system.
              </p>
            </div>
          </div>
        </footer>
      </main>

    </>
  );
}