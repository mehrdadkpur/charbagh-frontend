import dynamic from 'next/dynamic'
import Header from '@/app/ui/main-page/Header'
import ScrollReveal from '@/app/ui/components/ScrollReveal'

const AnnouncementBannerCarousel = dynamic(() => import('@/app/ui/main-page/AnnouncementBannerCarousel'))
const Books = dynamic(() => import('@/app/ui/main-page/Books'))
const Instruments = dynamic(() => import('@/app/ui/main-page/Instruments'))
const Teachers = dynamic(() => import('@/app/ui/main-page/Teachers'))
const Achievements = dynamic(() => import('@/app/ui/main-page/Achivements'))
const Blogs = dynamic(() => import('@/app/ui/main-page/Blogs'))
const Contact = dynamic(() => import('@/app/ui/main-page/Contact'))

export default function MainPage() {
    return (
        <main className="charbagh-home overflow-hidden">
            <Header />
            <div id="charbagh-content" className="relative bg-[#0b1915]">
                <ScrollReveal><AnnouncementBannerCarousel /></ScrollReveal>
                <ScrollReveal><Instruments /></ScrollReveal>
                <ScrollReveal><Teachers /></ScrollReveal>
                <ScrollReveal><Achievements /></ScrollReveal>
                <ScrollReveal><Books /></ScrollReveal>
                <ScrollReveal><Blogs /></ScrollReveal>
                <ScrollReveal><Contact /></ScrollReveal>
            </div>
        </main>
    )
}
