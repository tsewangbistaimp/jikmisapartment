import * as React from "react";
import { useLocation, Outlet } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { ShakeContact } from "@/components/layout/ShakeContact";
import { MobileTabBar } from "@/components/layout/MobileTabBar";
import { ChatWidget } from "@/components/layout/ChatWidget";
import { pageVariants } from "@/lib/motion";
import { trackPageView } from "@/lib/meta-pixel";

export function SiteLayout() {
  const location = useLocation();

  React.useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
  }, [location.pathname]);

  // Meta Pixel: one PageView per page the visitor opens (the site changes
  // pages without a full reload, so this runs on every route change).
  React.useEffect(() => {
    trackPageView(location.pathname);
  }, [location.pathname]);

  return (
    <div className="flex min-h-screen flex-col pb-24 lg:pb-0">
      <Navbar />
      <AnimatePresence mode="wait">
        <motion.main key={location.pathname} variants={pageVariants} initial="initial" animate="animate" exit="exit" className="flex-1">
          <Outlet />
        </motion.main>
      </AnimatePresence>
      <Footer />
      <MobileTabBar />
      <ShakeContact />
      <ChatWidget />
    </div>
  );
}
