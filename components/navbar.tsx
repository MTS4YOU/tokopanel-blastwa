"use client"

import type React from "react"

import { useState, useEffect } from "react"
import Link from "next/link"
import { ShoppingCart, History, FileText, Home, Users, ShieldCheck, MonitorPlay, TrendingUp, Clock3 } from "lucide-react"
import { cn } from "@/lib/utils"
import { motion } from "framer-motion"
import { appConfig } from "@/data/config"
import { usePathname } from "next/navigation"

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const pathname = usePathname()

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 10) {
        setScrolled(true)
      } else {
        setScrolled(false)
      }
    }

    window.addEventListener("scroll", handleScroll)
    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

  const toggleMenu = () => {
    setIsOpen(!isOpen)
  }

  const Path = (props: any) => (
    <motion.path
      fill="transparent"
      strokeWidth="2"
      stroke={scrolled ? "#a99cff" : "white"}
      strokeLinecap="round"
      {...props}
    />
  )

  return (
    <nav
      className={cn(
        "fixed top-0 left-0 right-0 z-50 transition-all duration-300 py-4 px-6",
        "border-b border-white/[0.07] bg-[#090d18]/75 backdrop-blur-2xl",
        scrolled ? "py-3 shadow-[0_12px_40px_rgba(0,0,0,0.3)]" : "py-4",
      )}
    >
      <div className="max-w-6xl mx-auto flex justify-between items-center">
        <Link href="/" className="flex items-center space-x-2">
          <ShoppingCart className="h-7 w-7 text-violet-300" />
          <span className="text-lg font-bold tracking-tight text-white">
            {appConfig.nameHost}
          </span>
        </Link>

        <div className="hidden md:flex items-center space-x-8">
          <NavLink href="/" label="Home" scrolled={scrolled} active={pathname === "/"} icon={<Home className="w-4 h-4 mr-1" />} />
          <NavLink href="/history" label="Riwayat" scrolled={scrolled} active={pathname.startsWith("/history")} icon={<History className="w-4 h-4 mr-1" />} />
          <NavLink href="/garansi" label="Garansi" scrolled={scrolled} active={pathname.startsWith("/garansi")} icon={<ShieldCheck className="w-4 h-4 mr-1" />} />
          <NavLink href="/perpanjang" label="Perpanjang" scrolled={scrolled} active={pathname.startsWith("/perpanjang")} icon={<Clock3 className="w-4 h-4 mr-1" />} />
          {/*<NavLink href="/beli-adp" label="Join Admin Panel" scrolled={scrolled} icon={<FileText className="w-4 h-4 mr-1" />} />*/}
          <NavLink href="/affiliate" label="Affiliate Partner" scrolled={scrolled} active={pathname.startsWith("/affiliate")} icon={<TrendingUp className="w-4 h-4 mr-1" />} />
          <NavLink href={appConfig.LinkTutorial} label="Tutorial" scrolled={scrolled} icon={<MonitorPlay className="w-4 h-4 mr-1" />} external />
        </div>

        <button
          className={cn(
            "md:hidden focus:outline-none transition-colors z-50",
            "text-violet-200",
          )}
          onClick={toggleMenu}
        >
          <svg width="23" height="23" viewBox="0 0 23 23">
            <Path
              variants={{
                closed: { d: "M 2 2.5 L 20 2.5" },
                open: { d: "M 3 16.5 L 17 2.5" },
              }}
              animate={isOpen ? "open" : "closed"}
              transition={{ duration: 0.3 }}
            />
            <Path
              d="M 2 9.423 L 20 9.423"
              variants={{
                closed: { opacity: 1 },
                open: { opacity: 0 },
              }}
              animate={isOpen ? "open" : "closed"}
              transition={{ duration: 0.3 }}
            />
            <Path
              variants={{
                closed: { d: "M 2 16.346 L 20 16.346" },
                open: { d: "M 3 2.5 L 17 16.346" },
              }}
              animate={isOpen ? "open" : "closed"}
              transition={{ duration: 0.3 }}
            />
          </svg>
        </button>
      </div>

      <motion.div
        initial={false}
        animate={isOpen ? "open" : "closed"}
        variants={{
          open: {
            height: "auto",
            opacity: 1,
            transition: {
              height: { duration: 0.3 },
              opacity: { duration: 0.3, delay: 0.1 },
            },
          },
          closed: {
            height: 0,
            opacity: 0,
            transition: {
              height: { duration: 0.3 },
              opacity: { duration: 0.2 },
            },
          },
        }}
        className="md:hidden absolute top-full left-0 right-0 overflow-hidden border-b border-white/10 bg-[#0b1020]/95 shadow-2xl backdrop-blur-2xl"
      >
        <div className="flex flex-col p-4 space-y-3">
          <MobileNavLink
            href="/"
            label="Home"
            onClick={() => setIsOpen(false)}
            icon={<Home className="w-4 h-4 mr-2" />}
          />
          <MobileNavLink
            href="/history"
            label="Riwayat"
            onClick={() => setIsOpen(false)}
            icon={<History className="w-4 h-4 mr-2" />}
          />
          <MobileNavLink
            href="/garansi"
            label="Garansi"
            onClick={() => setIsOpen(false)}
            icon={<ShieldCheck className="w-4 h-4 mr-2" />}
          />
          <MobileNavLink
            href="/perpanjang"
            label="Perpanjang"
            onClick={() => setIsOpen(false)}
            icon={<Clock3 className="w-4 h-4 mr-2" />}
          />
          {/*<MobileNavLink
            href="/beli-adp"
            label="Join Admin Panel"
            onClick={() => setIsOpen(false)}
            icon={<FileText className="w-4 h-4 mr-2" />}
          />*/}
          <MobileNavLink
            href="/affiliate"
            label="Affiliate Partner"
            onClick={() => setIsOpen(false)}
            icon={<TrendingUp className="w-4 h-4 mr-2" />}
          />
          <MobileNavLink
            href={appConfig.LinkTutorial}
            label="Tutorial"
            onClick={() => setIsOpen(false)}
            icon={<MonitorPlay className="w-4 h-4 mr-2" />}
            external
          />
        </div>
      </motion.div>
    </nav>
  )
}

function NavLink({
  href,
  label,
  scrolled,
  active = false,
  external = false,
  icon,
}: {
  href: string
  label: string
  scrolled: boolean
  active?: boolean
  external?: boolean
  icon?: React.ReactNode
}) {
  if (external) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className={cn(
          "flex items-center rounded-full px-2.5 py-2 text-sm font-medium transition-all",
          active ? "text-violet-200" : "text-slate-300 hover:text-white",
        )}
      >
        {icon && icon}
        {label}
      </a>
    )
  }

  return (
    <Link
      href={href}
      className={cn(
        "flex items-center rounded-full px-2.5 py-2 text-sm font-medium transition-all hover:bg-white/[0.04]",
        active ? "bg-violet-400/10 text-violet-200" : "text-slate-300 hover:text-white",
      )}
    >
      {icon && icon}
      {label}
    </Link>
  )
}

function MobileNavLink({
  href,
  label,
  onClick,
  external = false,
  icon,
}: {
  href: string
  label: string
  onClick: () => void
  external?: boolean
  icon?: React.ReactNode
}) {
  if (external) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-center rounded-xl px-3 py-3 font-medium text-slate-300 transition-colors hover:bg-white/[0.05] hover:text-violet-200"
        onClick={onClick}
      >
        {icon && icon}
        {label}
      </a>
    )
  }

  return (
    <Link href={href} className="flex items-center rounded-xl px-3 py-3 font-medium text-slate-300 transition-colors hover:bg-white/[0.05] hover:text-violet-200" onClick={onClick}>
      {icon && icon}
      {label}
    </Link>
  )
}
