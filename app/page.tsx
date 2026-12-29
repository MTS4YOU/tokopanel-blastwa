import PanelForm from "@/components/panel-form"
import Navbar from "@/components/navbar"
import { Card, CardContent } from "@/components/ui/card"
import { LoadingScreen } from "@/components/loading-screen"
import { SocialMediaButton } from "@/components/social-media-button"
import { InfoSection } from "@/components/info-section"
import { StatsSection } from "@/components/stats-section"
import { Footer } from "@/components/footer"
import { FaqSection } from "@/components/faq"
import KomponenStatistik from "@/components/indikator-node"
import { HomepageAdvertisement } from "@/components/homepage-advertisement"
import { Sparkles, ShieldCheck, Zap } from "lucide-react"

export default function Home() {
  return (
    <>
      <LoadingScreen />
      <div className="relative min-h-screen overflow-hidden">
        <Navbar />
        <SocialMediaButton />

        <section className="relative flex min-h-screen items-center justify-center px-4 pb-16 pt-28 sm:pt-32">
          <div className="pointer-events-none absolute inset-x-0 top-16 -z-0 mx-auto h-[28rem] max-w-5xl rounded-full bg-violet-500/[0.08] blur-[110px]" />
          <div className="container mx-auto">
            <div className="mx-auto mb-9 max-w-3xl text-center">
              <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-violet-300/20 bg-violet-300/[0.07] px-4 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-violet-200">
                <Sparkles className="h-3.5 w-3.5" /> Panel hosting made simple
              </div>
              <h1 className="text-balance text-4xl font-bold leading-[1.12] tracking-tight text-white sm:text-5xl md:text-6xl">
                Infrastruktur bot Anda, <span className="aurora-text">siap melaju.</span>
              </h1>
              <p className="mx-auto mt-5 max-w-2xl text-base leading-7 text-slate-300 sm:text-lg">
                Pilih paket panel Pterodactyl, atur server sesuai kebutuhan, dan mulai dalam beberapa langkah.
              </p>
              <div className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm text-slate-400">
                <span className="inline-flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-violet-300" /> Pembayaran aman</span>
                <span className="inline-flex items-center gap-2"><Zap className="h-4 w-4 text-sky-300" /> Aktivasi otomatis</span>
              </div>
            </div>
            <HomepageAdvertisement />
            <Card className="mx-auto max-w-5xl animate-slide-up overflow-hidden border-white/10 bg-white/[0.035] shadow-[0_30px_100px_rgba(0,0,0,0.4)] backdrop-blur-2xl">
              <CardContent className="p-4 sm:p-7 md:p-9">
                <PanelForm />
              </CardContent>
            </Card>
          </div>
        </section>

        {/**<KomponenStatistik />**/}
        <FaqSection />
        <InfoSection />
        <StatsSection />
        <Footer />
  
        <div className="fixed inset-0 overflow-hidden -z-10 pointer-events-none">
          <span className="bubble" style={{ left: "10%", width: "40px", height: "40px", animationDelay: "0s" }}></span>
          <span className="bubble" style={{ left: "20%", width: "20px", height: "20px", animationDelay: "2s" }}></span>
          <span className="bubble" style={{ left: "50%", width: "60px", height: "60px", animationDelay: "5s" }}></span>
          <span className="bubble" style={{ left: "70%", width: "30px", height: "30px", animationDelay: "8s" }}></span>
          <span className="bubble" style={{ left: "90%", width: "50px", height: "50px", animationDelay: "11s" }}></span>
        </div>
      </div>
    </>
  )
}
