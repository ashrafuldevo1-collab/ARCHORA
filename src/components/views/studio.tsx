'use client'

import type { ReactNode } from 'react'
import { Mail, Linkedin, MapPin, Phone } from 'lucide-react'
import { cn } from '@/lib/utils'
import {
  Reveal, Eyebrow, ArrowLink, GoldButton, Counter, PageLoader, EmptyState,
} from '@/components/app/primitives'
import { useProjects, useServices, useTeam, useSettings } from '@/lib/hooks'
import { useApp } from '@/lib/store'
import { useT } from '@/lib/i18n'
import { IMG } from '@/lib/images'

// ─────────────────── Local helpers ───────────────────

type Lang = 'en' | 'bn'

function pick(lang: Lang, en?: string | null, bn?: string | null): string {
  return lang === 'bn' && bn ? bn : en ?? ''
}

function Container({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn('max-w-[1440px] mx-auto px-5 md:px-10', className)}>{children}</div>
}

// Shared inline PageHero (not exported)
function PageHero({ image, eyebrow, title, desc }: { image: string; eyebrow: string; title: string; desc?: string }) {
  return (
    <section className="relative h-[52vh] min-h-[380px] overflow-hidden">
      <div className="absolute inset-0">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={image} alt={title} loading="lazy" className="kenburns w-full h-full object-cover" />
      </div>
      <div className="absolute inset-0 bg-gradient-to-t from-charcoal via-charcoal/55 to-charcoal/25" />
      <div className="absolute inset-x-0 bottom-0">
        <Container className="pb-12 md:pb-16">
          <Reveal>
            <p className="eyebrow text-gold-soft">{eyebrow}</p>
          </Reveal>
          <Reveal delay={0.08}>
            <h1 className="font-display text-5xl md:text-7xl font-light leading-[1.05] tracking-tight text-ivory mt-4">
              {title}
            </h1>
          </Reveal>
          {desc && (
            <Reveal delay={0.16}>
              <p className="mt-4 max-w-2xl text-base md:text-lg leading-relaxed text-ivory/80">{desc}</p>
            </Reveal>
          )}
        </Container>
      </div>
    </section>
  )
}

// ─────────────────── Static editorial content ───────────────────

const STORY_PARAS: { en: string; bn: string }[] = [
  {
    en: 'ARCHORA was founded in Dhaka in 2004 by a small group of architects who believed a building should grow from its site — its climate, its light, its craft traditions — rather than be imposed upon it. The first commissions were courtyard houses in the old city, built brick by brick with local masons.',
    bn: 'আর্কোরা ২০০৪ সালে ঢাকায় কয়েকজন স্থপতির হাতে প্রতিষ্ঠিত হয়, যাদের বিশ্বাস ছিল — একটি স্থাপনা তার জায়গা থেকেই জন্মানো উচিত: জলবায়ু, আলো আর কারুশিল্পের ঐতিহ্য থেকে; ওপর থেকে চাপিয়ে দেওয়া নয়। প্রথম কাজগুলো ছিল পুরনো শহরের উঠানঘর — স্থানীয় রাজমিস্ত্রিদের সাথে ইটে ইটে গড়া।',
  },
  {
    en: 'Two decades on, the studio works across three continents from Dhaka, Dubai and London. More than 240 completed projects — residences, workplaces, cultural buildings and destinations — carry the same conviction: patience, material honesty and quiet detail produce spaces of lasting value.',
    bn: 'দুই দশক পরে, ঢাকা, দুবাই ও লন্ডন — তিন মহাদেশ জুড়ে স্টুডিও কাজ করছে। ২৪০টির বেশি সম্পন্ন প্রকল্প — বাসভবন, কর্মক্ষেত্র, সাংস্কৃতিক স্থাপনা ও গন্তব্য — একই বিশ্বাস বহন করে: ধৈর্য, উপকরণের সততা আর নিঃশব্দ খুঁটিনাটি থেকেই স্থায়ী মূল্যের স্পেস তৈরি হয়।',
  },
]

const VALUES: { titleEn: string; titleBn: string; descEn: string; descBn: string }[] = [
  {
    titleEn: 'Material Honesty',
    titleBn: 'উপকরণের সততা',
    descEn: 'Stone reads as stone, timber as timber. We specify materials that age with dignity and carry the memory of how they were made.',
    descBn: 'পাথর পাথরের মতোই থাকুক, কাঠ কাঠের মতোই। আমরা এমন উপকরণ বাছি, যা মর্যাদা নিয়ে বয়স বাড়ে এবং নিজের নির্মাণের স্মৃতি বহন করে।',
  },
  {
    titleEn: 'Climatic Design',
    titleBn: 'জলবায়ুভিত্তিক নকশা',
    descEn: 'Every project begins with sun paths and prevailing winds. Shade, cross-ventilation and thermal mass do the quiet work of comfort.',
    descBn: 'প্রতিটি প্রকল্প শুরু হয় সূর্যপথ ও প্রবাহিত বাতাসের গবেষণা দিয়ে। ছায়া, আড়াআড়ি বাতাস আর তাপ-ধারণ নীরবে আরামের কাজ করে।',
  },
  {
    titleEn: 'Craft over Convenience',
    titleBn: 'সুবিধার চেয়ে কারুশিল্প',
    descEn: 'We would rather spend a month perfecting one stair balustrade than a week sourcing ornament. Detail is our only ornament.',
    descBn: 'এক সপ্তাহে কেনা অলংকারের চেয়ে এক মাসে নিখুঁত সিঁড়ির বার — আমরা প্রথমটাই বেছে নিই। খুঁটিনাটিই আমাদের একমাত্র অলংকার।',
  },
]

const TIMELINE: { year: string; en: string; bn: string }[] = [
  {
    year: '2004',
    en: 'ARCHORA is founded in Dhaka. The first commissions are courtyard houses, built brick by brick with local masons.',
    bn: 'ঢাকায় আর্কোরার যাত্রা শুরু। প্রথম কাজগুলো ছিল স্থানীয় রাজমিস্ত্রিদের সাথে ইটে ইটে গড়া উঠানঘর।',
  },
  {
    year: '2011',
    en: 'The Dubai studio opens and the first Gulf commissions begin — desert houses shaped by shade and wind.',
    bn: 'দুবাই স্টুডিও চালু হয়; ছায়া ও বাতাসে গড়া প্রথম মরু-বাসভবনের কাজ শুরু।',
  },
  {
    year: '2016',
    en: 'A London studio is established, bringing European cultural and workplace projects into the practice.',
    bn: 'লন্ডন স্টুডিও প্রতিষ্ঠিত হয়; ইউরোপীয় সাংস্কৃতিক ও কর্মক্ষেত্রের প্রকল্প যুক্ত হয়।',
  },
  {
    year: '2019',
    en: 'The studio delivers its 100th project — the Meridian Library — and grows past forty architects.',
    bn: 'স্টুডিও ১০০তম প্রকল্প — মেরিডিয়ান লাইব্রেরি — সম্পন্ন করে; দল বাড়ে চল্লিশির বেশি স্থপতিতে।',
  },
  {
    year: '2024',
    en: 'The Obsidian Retreat is underway in the hills — the most ambitious construction the studio has yet attempted.',
    bn: 'পাহাড়ে অবসিডিয়ান রিট্রিট নির্মাণাধীন — এ পর্যন্ত স্টুডিওর সবচেয়ে উচ্চাকাঙ্ক্ষী নির্মাণ।',
  },
]

const STATS: { value: number; suffix: string; key: string }[] = [
  { value: 20, suffix: '+', key: 'stat.years' },
  { value: 240, suffix: '', key: 'stat.projects' },
  { value: 18, suffix: '', key: 'stat.awards' },
  { value: 12, suffix: '', key: 'stat.countries' },
  { value: 98, suffix: '%', key: 'stat.satisfaction' },
]

const OFFICES: { cityEn: string; cityBn: string; img: string; address: string; phone: string; email: string }[] = [
  {
    cityEn: 'Dhaka',
    cityBn: 'ঢাকা',
    img: IMG.courtyard,
    address: 'House 27, Road 11, Banani, Dhaka 1213, Bangladesh',
    phone: '+880 2 5566 7700',
    email: 'dhaka@archora.design',
  },
  {
    cityEn: 'Dubai',
    cityBn: 'দুবাই',
    img: IMG.tower,
    address: 'Unit 704, Alserkal Avenue, Al Quoz 1, Dubai, UAE',
    phone: '+971 4 338 2200',
    email: 'dubai@archora.design',
  },
  {
    cityEn: 'London',
    cityBn: 'লন্ডন',
    img: IMG.minimal,
    address: '14 Wenlock Road, Hoxton, London N1 7SL, United Kingdom',
    phone: '+44 20 7946 0810',
    email: 'london@archora.design',
  },
]

const CAPABILITIES: { titleEn: string; titleBn: string; descEn: string; descBn: string; img: string }[] = [
  {
    titleEn: 'Concept Design',
    titleBn: 'ধারণা নকশা',
    descEn: 'Narratives, massing and site strategies distilled into one clear architectural idea.',
    descBn: 'গল্প, গাঠনিক আয়তন ও সাইট কৌশল — একটি স্পষ্ট স্থাপত্য-ভাবনায় পরিণত।',
    img: IMG.blueprint,
  },
  {
    titleEn: 'Technical Documentation',
    titleBn: 'কারিগরি ডকুমেন্টেশন',
    descEn: 'Permit sets, details and specifications prepared to international standards.',
    descBn: 'আন্তর্জাতিক মানে পারমিট ড্রয়িং, ডিটেইল ও স্পেসিফিকেশন।',
    img: IMG.drafting,
  },
  {
    titleEn: 'Interior Studio',
    titleBn: 'ইন্টেরিয়র স্টুডিও',
    descEn: 'Furniture, lighting and finishes composed as one continuous gesture.',
    descBn: 'ফার্নিচার, লাইটিং ও ফিনিশ — এক ধারাবাহিক ভঙ্গিতে রচিত।',
    img: IMG.livingGold,
  },
  {
    titleEn: 'Visualization Lab',
    titleBn: 'ভিজ্যুয়ালাইজেশন ল্যাব',
    descEn: 'Physically accurate imagery and film that let clients inhabit the future.',
    descBn: 'ভৌতভাবে নির্ভুল চিত্র ও ফিল্ম — ক্লায়েন্ট ভবিষ্যতে বসবাস করে দেখতে পান।',
    img: IMG.render3d,
  },
  {
    titleEn: 'Model Workshop',
    titleBn: 'মডেল ওয়ার্কশপ',
    descEn: 'Hand-built study models at every scale, from massing to joinery.',
    descBn: 'প্রতিটি স্কেলে হাতে গড়া স্টাডি মডেল — গাঠনিক আয়তন থেকে কাজুবি পর্যন্ত।',
    img: IMG.model,
  },
  {
    titleEn: 'Landscape Studio',
    titleBn: 'ল্যান্ডস্কেপ স্টুডিও',
    descEn: 'Gardens, courtyards and ground planes designed as extensions of the plan.',
    descBn: 'বাগান, উঠান ও ভূমি — পরিকল্পনারই সম্প্রসারণ হিসেবে নকশা।',
    img: IMG.gardenPath,
  },
]

const AWARDS: { year: string; en: string; bn: string }[] = [
  { year: '2024', en: 'World Architecture Community Award', bn: 'ওয়ার্ল্ড আর্কিটেকচার কমিউনিটি অ্যাওয়ার্ড' },
  { year: '2023', en: 'IDEB Excellence Award', bn: 'আইডিইবি এক্সিলেন্স অ্যাওয়ার্ড' },
  { year: '2022', en: 'AXA Design Merit', bn: 'এক্সএ ডিজাইন মেরিট' },
  { year: '2021', en: 'Rethinking The Future Award', bn: 'রিথিংকিং দ্য ফিউচার অ্যাওয়ার্ড' },
]

const PHASES: { num: string; titleEn: string; titleBn: string; durEn: string; durBn: string; descEn: string; descBn: string }[] = [
  {
    num: '01',
    titleEn: 'Discovery & Listening',
    titleBn: 'আবিষ্কার ও শোনা',
    durEn: '2–3 Weeks',
    durBn: '২–৩ সপ্তাহ',
    descEn: 'Site visits, client interviews, brief writing. We listen before we draw — the first sketch comes only after we understand how you live and what the land asks for.',
    descBn: 'সাইট পরিদর্শন, ক্লায়েন্টের সাথে কথা, প্রয়োজনের প্রতিবেদন। আঁকার আগে আমরা শুনি — আপনার জীবনযাত্রা আর জায়গার চাহিদা না বুঝে প্রথম স্কেচ ওঠে না।',
  },
  {
    num: '02',
    titleEn: 'Concept Composition',
    titleBn: 'ধারণা রচনা',
    durEn: '4–6 Weeks',
    durBn: '৪–৬ সপ্তাহ',
    descEn: 'Narrative, massing, feasibility. One clear architectural idea is tested against budget, regulation and climate before any detail is drawn.',
    descBn: 'গল্প, গাঠনিক আয়তন, কার্যকারিতা। কোনো খুঁটিনাটি আঁকার আগেই একটি স্পষ্ট স্থাপত্য-ভাবনা বাজেট, নিয়মকানুন আর জলবায়ুর মাপকাঠিতে যাচাই হয়।',
  },
  {
    num: '03',
    titleEn: 'Design Development',
    titleBn: 'ডিজাইন উন্নয়ন',
    durEn: '8–12 Weeks',
    durBn: '৮–১২ সপ্তাহ',
    descEn: 'Materials, structure, MEP coordination. The concept matures into architecture — structure, services and materiality resolved together, never in isolation.',
    descBn: 'উপকরণ, কাঠামো, সেবা-সমন্বয়। ভাবনাটি পাকা হয়ে স্থাপত্যে রূপ নেয় — কাঠামো, সেবা আর উপকরণ একসাথে, কখনো আলাদাভাবে নয়।',
  },
  {
    num: '04',
    titleEn: 'Documentation & Approvals',
    titleBn: 'ডকুমেন্টেশন ও অনুমোদন',
    durEn: '6–8 Weeks',
    durBn: '৬–৮ সপ্তাহ',
    descEn: 'Permit drawings, specifications, BOQ. Complete, coordinated documents and authority approvals — nothing is left to chance on site.',
    descBn: 'পারমিট ড্রয়িং, স্পেসিফিকেশন, বিওকিউ। সম্পূর্ণ ও সমন্বিত কাগজপত্র আর কর্তৃপক্ষের অনুমোদন — সাইটে কিছুই আকস্মিক থাকবে না।',
  },
  {
    num: '05',
    titleEn: 'Craft & Construction',
    titleBn: 'কারুশিল্প ও নির্মাণ',
    durEn: 'Build Duration',
    durBn: 'নির্মাণকাল',
    descEn: 'Site administration weekly, quality control throughout. Our architects walk the site every week; craft is verified against drawings, never assumed.',
    descBn: 'প্রতি সপ্তাহে সাইট পরিচালনা, সারাবেলায় মাননিয়ন্ত্রণ। আমাদের স্থপতিরা প্রতি সপ্তাহে সাইটে যান; কারুশিল্প ড্রয়িংয়ের সাথে মিলিয়ে যাচাই হয় — ধরে নেওয়া হয় না।',
  },
  {
    num: '06',
    titleEn: 'Styling & Handover',
    titleBn: 'স্টাইলিং ও হস্তান্তর',
    durEn: '2 Weeks',
    durBn: '২ সপ্তাহ',
    descEn: 'Final dress, snagging, orientation. The building is styled, snagged and handed over — with orientation for the people who will live and work in it.',
    descBn: 'চূড়ান্ত সাজসজ্জা, ত্রুটি-তালিকা, ব্যবহারনির্দেশনা। স্থাপনা সাজানো, পরীক্ষিত ও হস্তান্তর করা হয় — যারা সেখানে বাস করবেন তাদের জন্য প্রস্তুত করে।',
  },
]

const FAMILIES: { idx: string; titleEn: string; titleBn: string; descEn: string; descBn: string; img: string; swatches: string[] }[] = [
  {
    idx: '01',
    titleEn: 'Stone',
    titleBn: 'পাথর',
    descEn: 'Marble, travertine, terrazzo and regional stone — chosen for veining, porosity and how each surface takes the light of its site.',
    descBn: 'মার্বেল, ট্রাভার্টিন, টেরাজো ও আঞ্চলিক পাথর — শিরা, ছিদ্রতা আর প্রতিটি সাইটের আলো ধারণের ভঙ্গি দেখে নির্বাচিত।',
    img: IMG.marbleBath,
    swatches: [IMG.marbleBath, IMG.bathMarble, IMG.bathLux, IMG.concrete],
  },
  {
    idx: '02',
    titleEn: 'Timber',
    titleBn: 'কাঠ',
    descEn: 'Oak, walnut, teak and engineered boards finished with oils, not lacquers — surfaces that warm with touch and time.',
    descBn: 'ওক, আখরোট, সেগুন ও ইঞ্জিনিয়ার্ড বোর্ড — ল্যাকার নয়, তেলে সমাপ্ত; স্পর্শ ও সময়ে উষ্ণ হয়ে ওঠা পৃষ্ঠ।',
    img: IMG.kitchenWood,
    swatches: [IMG.kitchenWood, IMG.stairs, IMG.interiorWarm, IMG.hallway],
  },
  {
    idx: '03',
    titleEn: 'Metal & Glass',
    titleBn: 'ধাতু ও কাচ',
    descEn: 'Bronze, blackened steel and low-iron glass — precise junctions where weight meets lightness.',
    descBn: 'ব্রোঞ্জ, কালো ইস্পাত ও লো-আয়রন কাচ — যেখানে ভার আর হালকাতা নিখুঁতভাবে মেলে।',
    img: IMG.stair,
    swatches: [IMG.stair, IMG.lines, IMG.archDetail, IMG.facade1],
  },
  {
    idx: '04',
    titleEn: 'Textile',
    titleBn: 'বস্ত্র',
    descEn: 'Linen, wool and bouclé in mineral tones — acoustic softness layered quietly over architecture.',
    descBn: 'মিনারেল রঙের লিনেন, উল ও বুক্লে — স্থাপত্যের ওপর নীরবে বিছানো শব্দ-নিয়ন্ত্রণকারী নরম স্তর।',
    img: IMG.softInterior,
    swatches: [IMG.softInterior, IMG.loungeNeutral, IMG.interiorClass, IMG.reading],
  },
]

// ─────────────────── 1. AboutView ───────────────────

export function AboutView() {
  const t = useT()
  const lang = useApp((s) => s.lang)
  const { navigate } = useApp()
  const { data: settings } = useSettings()
  const headline = settings?.aboutHeadline || t('home.philosophy.title')

  return (
    <div>
      <PageHero
        image={IMG.atrium}
        eyebrow={lang === 'bn' ? 'আর্কোরা সম্পর্কে' : 'About ARCHORA'}
        title={t('about.title')}
        desc={t('brand.tagline')}
      />

      {/* Story */}
      <section className="pt-24 pb-24 md:pb-32">
        <Container>
          <div className="grid md:grid-cols-12 gap-10 md:gap-16">
            <div className="md:col-span-7">
              <Reveal>
                <Eyebrow>{lang === 'bn' ? 'আমাদের গল্প' : 'Our Story'}</Eyebrow>
              </Reveal>
              <Reveal delay={0.08}>
                <h2 className="font-display text-4xl md:text-5xl font-light leading-[1.12] tracking-tight text-foreground mt-6">
                  {headline}
                </h2>
              </Reveal>
            </div>
            <div className="md:col-span-5 md:pt-16">
              {STORY_PARAS.map((p, i) => (
                <Reveal key={i} delay={0.12 + i * 0.08}>
                  <p className="text-base md:text-lg leading-relaxed text-muted-foreground mb-6">{lang === 'bn' ? p.bn : p.en}</p>
                </Reveal>
              ))}
              <Reveal delay={0.3}>
                <div className="w-16 border-t border-gold" />
              </Reveal>
            </div>
          </div>
        </Container>
      </section>

      {/* Numbers band */}
      <section className="bg-charcoal py-20 md:py-28">
        <Container>
          <Reveal>
            <p className="eyebrow text-gold-soft">{lang === 'bn' ? 'সংখ্যায় আমাদের স্টুডিও' : 'The Studio in Numbers'}</p>
          </Reveal>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-x-8 gap-y-12 mt-12">
            {STATS.map((s, i) => (
              <Reveal key={s.key} delay={i * 0.08}>
                <p className="font-display text-5xl md:text-6xl font-light text-ivory leading-none">
                  <Counter value={s.value} suffix={s.suffix} />
                </p>
                <p className="eyebrow text-gold-soft mt-4">{t(s.key)}</p>
              </Reveal>
            ))}
          </div>
        </Container>
      </section>

      {/* Values */}
      <section className="py-24 md:py-32">
        <Container>
          <Reveal>
            <Eyebrow>{lang === 'bn' ? 'আমরা যা বিশ্বাস করি' : 'What We Believe'}</Eyebrow>
          </Reveal>
          <div className="grid md:grid-cols-3 gap-12 md:gap-16 mt-14">
            {VALUES.map((v, i) => (
              <Reveal key={v.titleEn} delay={i * 0.1}>
                <div className="border-t border-gold pt-8">
                  <h3 className="font-display text-2xl font-light text-foreground">{lang === 'bn' ? v.titleBn : v.titleEn}</h3>
                  <p className="mt-4 text-sm md:text-base leading-relaxed text-muted-foreground">{lang === 'bn' ? v.descBn : v.descEn}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </Container>
      </section>

      {/* Timeline */}
      <section className="py-24 md:py-32 bg-ivory-deep/50 dark:bg-secondary/30">
        <Container>
          <div className="grid md:grid-cols-12 gap-10 md:gap-16">
            <div className="md:col-span-4">
              <Reveal>
                <Eyebrow>{lang === 'bn' ? 'মাইলফলক' : 'Milestones'}</Eyebrow>
              </Reveal>
              <Reveal delay={0.08}>
                <h2 className="font-display text-4xl md:text-5xl font-light leading-[1.12] tracking-tight text-foreground mt-6">
                  {lang === 'bn' ? 'পাঁচ অধ্যায়ে বিশ বছর' : 'Twenty years in five chapters'}
                </h2>
              </Reveal>
            </div>
            <div className="md:col-span-8">
              <div className="border-l border-gold/40 pl-8 space-y-12">
                {TIMELINE.map((item, i) => (
                  <Reveal key={item.year} delay={i * 0.06}>
                    <div className="relative">
                      <span className="absolute -left-[37px] top-2 h-2.5 w-2.5 bg-gold rounded-sm" />
                      <p className="font-display text-2xl md:text-3xl font-light text-gold-deep dark:text-gold-soft">{item.year}</p>
                      <p className="mt-2 max-w-xl text-sm md:text-base leading-relaxed text-muted-foreground">{lang === 'bn' ? item.bn : item.en}</p>
                    </div>
                  </Reveal>
                ))}
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* Full-bleed image strip */}
      <section className="grid grid-cols-1 md:grid-cols-3">
        {[
          { img: IMG.sketch, alt: 'Hand sketching in the ARCHORA studio' },
          { img: IMG.site1, alt: 'ARCHORA architect inspecting a construction site' },
          { img: IMG.model, alt: 'Architectural study model in the workshop' },
        ].map((item) => (
          <div key={item.alt} className="relative h-[60vh] overflow-hidden img-zoom-wrap group">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={item.img}
              alt={item.alt}
              loading="lazy"
              className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-700"
            />
          </div>
        ))}
      </section>

      {/* CTA band */}
      <section className="bg-sand/50 py-20 md:py-24">
        <Container className="text-center">
          <Reveal>
            <h2 className="font-display text-3xl md:text-5xl font-light tracking-tight text-foreground">
              {lang === 'bn' ? 'আমাদের সাথে আপনার প্রকল্প শুরু করুন।' : 'Begin your project with us.'}
            </h2>
          </Reveal>
          <Reveal delay={0.1}>
            <GoldButton className="mt-10" onClick={() => navigate({ name: 'consultation' })}>
              {t('home.cta.button')}
            </GoldButton>
          </Reveal>
        </Container>
      </section>
    </div>
  )
}

// ─────────────────── 2. StudioView ───────────────────

export function StudioView() {
  const t = useT()
  const lang = useApp((s) => s.lang)
  const { navigate } = useApp()

  return (
    <div>
      <PageHero image={IMG.museum} eyebrow={t('nav.studio')} title={t('studio.title')} />

      {/* Intro split */}
      <section className="pt-24 pb-24 md:pb-32">
        <Container>
          <div className="grid md:grid-cols-12 gap-10 md:gap-16 items-center">
            <div className="md:col-span-6">
              <Reveal>
                <Eyebrow>{lang === 'bn' ? 'প্র্যাকটিস' : 'The Practice'}</Eyebrow>
              </Reveal>
              <Reveal delay={0.08}>
                <h2 className="font-display text-4xl md:text-5xl font-light leading-[1.12] tracking-tight text-foreground mt-6">
                  {lang === 'bn' ? 'এক স্টুডিও, তিন শহর, এক ডিজাইন-সংস্কৃতি।' : 'One studio, three cities, one design culture.'}
                </h2>
              </Reveal>
              <Reveal delay={0.16}>
                <p className="mt-6 text-base md:text-lg leading-relaxed text-muted-foreground">
                  {lang === 'bn'
                    ? 'আর্কোরা তিন শহরে এক স্টুডিও হিসেবে কাজ করে। ঢাকা আমাদের কারুশিল্প ও জলবায়ুর গোড়ায় ধরে রাখে; দুবাই বহন করে আমাদের মরু-আধুনিকতা; লন্ডন জুড়ে দেয় ইউরোপীয় প্রতিষ্ঠান ও উপকরণ গবেষণার সেতু। দল ভ্রমণ করে, ড্রয়িং ভ্রমণ করে — আর একটি ডিজাইন-সংস্কৃতি পুরো কাজকে ধরে রাখে।'
                    : 'ARCHORA works as one studio across three cities. Dhaka keeps us rooted in craft and climate; Dubai carries our desert modernism; London connects us to European institutions and materials research. Teams travel, drawings travel — and a single design culture holds the work together.'}
                </p>
              </Reveal>
            </div>
            <div className="md:col-span-6">
              <Reveal delay={0.12}>
                <div className="img-zoom-wrap aspect-[4/3]">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={IMG.drafting} alt="Architectural drafting tables at the ARCHORA studio" loading="lazy" className="w-full h-full object-cover" />
                </div>
              </Reveal>
            </div>
          </div>
        </Container>
      </section>

      {/* Offices */}
      <section className="pb-24 md:pb-32">
        <Container>
          <Reveal>
            <Eyebrow>{lang === 'bn' ? 'স্টুডিওতে আসুন' : 'Visit the Studios'}</Eyebrow>
          </Reveal>
          <div className="grid md:grid-cols-3 gap-10 mt-14">
            {OFFICES.map((o, i) => (
              <Reveal key={o.cityEn} delay={i * 0.1}>
                <div>
                  <div className="img-zoom-wrap aspect-[4/3]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={o.img} alt={`ARCHORA studio in ${o.cityEn}`} loading="lazy" className="w-full h-full object-cover" />
                  </div>
                  <h3 className="font-display text-2xl font-light text-foreground mt-6">{lang === 'bn' ? o.cityBn : o.cityEn}</h3>
                  <p className="flex items-start gap-2 text-sm leading-relaxed text-muted-foreground mt-3">
                    <MapPin size={15} className="mt-0.5 shrink-0 text-gold-deep dark:text-gold-soft" />
                    {o.address}
                  </p>
                  <p className="flex items-center gap-2 text-sm text-muted-foreground mt-2">
                    <Phone size={15} className="shrink-0 text-gold-deep dark:text-gold-soft" />
                    {o.phone}
                  </p>
                  <a
                    href={`mailto:${o.email}`}
                    className="flex items-center gap-2 text-sm text-gold-deep dark:text-gold-soft link-sweep mt-2 w-fit cursor-pointer"
                  >
                    <Mail size={15} className="shrink-0" />
                    {o.email}
                  </a>
                </div>
              </Reveal>
            ))}
          </div>
        </Container>
      </section>

      {/* Capabilities */}
      <section className="py-24 md:py-32 bg-ivory-deep/50 dark:bg-secondary/30">
        <Container>
          <Reveal>
            <Eyebrow>{lang === 'bn' ? 'সক্ষমতা' : 'Capabilities'}</Eyebrow>
          </Reveal>
          <Reveal delay={0.08}>
            <h2 className="font-display text-4xl md:text-5xl font-light leading-[1.12] tracking-tight text-foreground mt-6 max-w-2xl">
              {lang === 'bn' ? 'একটি দল, ছয়টি শাখা — ধারণা থেকে চাবি হস্তান্তর পর্যন্ত।' : 'One team, six disciplines — from first idea to final key.'}
            </h2>
          </Reveal>
          <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-10 mt-16">
            {CAPABILITIES.map((c, i) => (
              <Reveal key={c.titleEn} delay={(i % 3) * 0.08}>
                <div>
                  <div className="img-zoom-wrap aspect-[16/10]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={c.img} alt={c.titleEn} loading="lazy" className="w-full h-full object-cover" />
                  </div>
                  <h3 className="font-display text-xl font-light text-foreground mt-5">{lang === 'bn' ? c.titleBn : c.titleEn}</h3>
                  <p className="text-sm leading-relaxed text-muted-foreground mt-2">{lang === 'bn' ? c.descBn : c.descEn}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </Container>
      </section>

      {/* Awards strip */}
      <section className="bg-charcoal py-24 md:py-32">
        <Container>
          <Reveal>
            <p className="eyebrow text-gold-soft">{lang === 'bn' ? 'স্বীকৃতি' : 'Recognition'}</p>
          </Reveal>
          <div className="mt-12 divide-y divide-ivory/10 border-y border-ivory/10">
            {AWARDS.map((a, i) => (
              <Reveal key={a.year} delay={i * 0.06}>
                <div className="flex flex-col md:flex-row md:items-baseline md:justify-between gap-2 py-7">
                  <p className="font-display text-2xl md:text-3xl font-light text-gold-soft">{a.year}</p>
                  <p className="font-display text-xl md:text-2xl font-light text-ivory md:text-right">{lang === 'bn' ? a.bn : a.en}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </Container>
      </section>

      {/* Careers CTA */}
      <section className="py-20 md:py-24 border-t border-gold/20">
        <Container className="flex flex-col md:flex-row md:items-center md:justify-between gap-8">
          <Reveal>
            <p className="font-display text-2xl md:text-3xl font-light tracking-tight text-foreground max-w-xl">
              {lang === 'bn' ? 'অসাধারণ মন মিলে তৈরি করে অসাধারণ স্থাপনা। স্টুডিওতে যোগ দিন।' : 'Exceptional minds build exceptional places. Join the studio.'}
            </p>
          </Reveal>
          <Reveal delay={0.1}>
            <ArrowLink onClick={() => navigate({ name: 'careers' })}>{t('nav.careers')}</ArrowLink>
          </Reveal>
        </Container>
      </section>
    </div>
  )
}

// ─────────────────── 3. TeamView ───────────────────

export function TeamView() {
  const t = useT()
  const lang = useApp((s) => s.lang)
  const { navigate } = useApp()
  const { data, isLoading } = useTeam()
  const members = data ?? []

  return (
    <div>
      <PageHero
        image={IMG.lounge2}
        eyebrow={lang === 'bn' ? 'আমাদের মানুষ' : 'The People'}
        title={t('team.title')}
        desc={t('team.desc')}
      />

      <section className="pt-24 pb-24 md:pb-32">
        <Container>
          {isLoading ? (
            <PageLoader label={t('common.loading')} />
          ) : members.length === 0 ? (
            <EmptyState title={t('common.error')} />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-12 gap-x-8 gap-y-16">
              {members.map((m, i) => (
                <Reveal
                  key={m.id}
                  delay={(i % 3) * 0.08}
                  className={cn('sm:col-span-1', i < 2 ? 'md:col-span-6' : 'md:col-span-4')}
                >
                  <div className="group">
                    <div className="img-zoom-wrap aspect-[3/4]">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={m.photo} alt={pick(lang, m.name, m.nameBn)} loading="lazy" className="w-full h-full object-cover" />
                    </div>
                    <p className="eyebrow text-gold-deep dark:text-gold-soft mt-6">{pick(lang, m.role, m.roleBn)}</p>
                    <h3 className={cn('font-display font-light text-foreground mt-2', i < 2 ? 'text-3xl' : 'text-2xl')}>
                      {pick(lang, m.name, m.nameBn)}
                    </h3>
                    {pick(lang, m.bio, m.bioBn) && (
                      <p className="text-sm leading-relaxed text-muted-foreground mt-3">{pick(lang, m.bio, m.bioBn)}</p>
                    )}
                    {(m.email || m.linkedin) && (
                      <div className="flex items-center gap-3 mt-4">
                        {m.email && (
                          <a
                            href={`mailto:${m.email}`}
                            aria-label={`Email ${pick(lang, m.name, m.nameBn)}`}
                            className="p-2.5 -m-2.5 text-muted-foreground hover:text-gold-deep dark:hover:text-gold-soft transition-colors cursor-pointer"
                          >
                            <Mail size={18} />
                          </a>
                        )}
                        {m.linkedin && (
                          <a
                            href={m.linkedin}
                            target="_blank"
                            rel="noreferrer"
                            aria-label={`LinkedIn profile of ${pick(lang, m.name, m.nameBn)}`}
                            className="p-2.5 -m-2.5 text-muted-foreground hover:text-gold-deep dark:hover:text-gold-soft transition-colors cursor-pointer"
                          >
                            <Linkedin size={18} />
                          </a>
                        )}
                      </div>
                    )}
                  </div>
                </Reveal>
              ))}
            </div>
          )}
        </Container>
      </section>

      {/* Join CTA band */}
      <section className="bg-sand/50 py-20 md:py-24">
        <Container className="text-center">
          <Reveal>
            <h2 className="font-display text-3xl md:text-5xl font-light tracking-tight text-foreground">
              {lang === 'bn' ? 'আমরা পোর্টফোলিও নয়, মানুষ খুঁজি।' : 'We hire people, not portfolios.'}
            </h2>
          </Reveal>
          <Reveal delay={0.1}>
            <GoldButton className="mt-10" onClick={() => navigate({ name: 'careers' })}>
              {t('nav.careers')}
            </GoldButton>
          </Reveal>
        </Container>
      </section>
    </div>
  )
}

// ─────────────────── 4. ServicesView ───────────────────

export function ServicesView() {
  const t = useT()
  const lang = useApp((s) => s.lang)
  const { navigate } = useApp()
  const { data, isLoading } = useServices()
  const services = data ?? []

  const open = (slug: string) => navigate({ name: 'service', slug })

  return (
    <div>
      <PageHero
        image={IMG.blueprint}
        eyebrow={lang === 'bn' ? 'আমরা যা করি' : 'What We Do'}
        title={t('services.title')}
        desc={t('services.desc')}
      />

      <section className="pt-24 pb-24 md:pb-32">
        <Container>
          {isLoading ? (
            <PageLoader label={t('common.loading')} />
          ) : services.length === 0 ? (
            <EmptyState title={t('common.error')} />
          ) : (
            services.map((s, i) => {
              const imageFirst = i % 2 === 0
              const title = pick(lang, s.title, s.titleBn)
              return (
                <div key={s.slug} className="border-t border-gold/20 py-16 md:py-24">
                  <div className="grid md:grid-cols-12 gap-10 md:gap-16 items-center">
                    <div className={cn('md:col-span-7', imageFirst ? 'md:order-1' : 'md:order-2')}>
                      <Reveal>
                        <button
                          onClick={() => open(s.slug)}
                          aria-label={title}
                          className="block w-full img-zoom-wrap aspect-[16/10] cursor-pointer"
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={s.image || IMG.archDetail} alt={title} loading="lazy" className="w-full h-full object-cover" />
                        </button>
                      </Reveal>
                    </div>
                    <div className={cn('md:col-span-5', imageFirst ? 'md:order-2' : 'md:order-1')}>
                      <Reveal delay={0.08}>
                        <p className="font-display text-7xl font-light leading-none text-gold/40">{String(i + 1).padStart(2, '0')}</p>
                      </Reveal>
                      <Reveal delay={0.12}>
                        <h2 className="font-display text-3xl md:text-5xl font-light leading-[1.1] tracking-tight text-foreground mt-6">
                          {title}
                        </h2>
                      </Reveal>
                      <Reveal delay={0.16}>
                        <p className="text-base leading-relaxed text-muted-foreground mt-5">{pick(lang, s.excerpt, s.excerptBn)}</p>
                      </Reveal>
                      {s.priceFrom && (
                        <Reveal delay={0.2}>
                          <p className="mt-6 text-[11px] md:text-xs font-semibold uppercase tracking-[0.3em] text-gold-deep dark:text-gold-soft">
                            {t('services.priceFrom')} · {s.priceFrom}
                          </p>
                        </Reveal>
                      )}
                      <Reveal delay={0.24}>
                        <div className="mt-8">
                          <ArrowLink onClick={() => open(s.slug)}>{t('services.explore')}</ArrowLink>
                        </div>
                      </Reveal>
                    </div>
                  </div>
                </div>
              )
            })
          )}
        </Container>
      </section>

      {/* CTA band */}
      <section className="bg-sand/50 py-20 md:py-24">
        <Container className="text-center">
          <Reveal>
            <h2 className="font-display text-3xl md:text-5xl font-light tracking-tight text-foreground">{t('home.cta.title')}</h2>
          </Reveal>
          <Reveal delay={0.1}>
            <GoldButton className="mt-10" onClick={() => navigate({ name: 'consultation' })}>
              {t('home.cta.button')}
            </GoldButton>
          </Reveal>
        </Container>
      </section>
    </div>
  )
}

// ─────────────────── 5. ServiceDetailView ───────────────────

export function ServiceDetailView() {
  const t = useT()
  const lang = useApp((s) => s.lang)
  const { navigate } = useApp()
  const view = useApp((s) => s.view)
  const slug = view.name === 'service' ? view.slug : ''

  const { data: services, isLoading } = useServices()
  const service = (services ?? []).find((s) => s.slug === slug)

  const { data: allProjects, isLoading: projectsLoading } = useProjects({ limit: 100 })
  const pool = allProjects ?? []
  const featured = pool.filter((p) => p.isFeatured)
  const related = (featured.length >= 3 ? featured : pool).slice(0, 3)

  if (isLoading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <PageLoader label={t('common.loading')} />
      </div>
    )
  }

  if (!service) {
    return (
      <section className="pt-24 pb-32">
        <Container>
          <EmptyState
            title={lang === 'bn' ? 'এই সেবাটি খুঁজে পাওয়া যায়নি।' : 'This service could not be found.'}
            desc={lang === 'bn' ? 'সম্ভবত লিংকটি পুরনো হয়ে গেছে। আমাদের সব সেবা এক নজরে দেখুন।' : 'The link may be outdated. Browse all of our services instead.'}
          />
          <div className="flex justify-center mt-4">
            <ArrowLink onClick={() => navigate({ name: 'services' })}>{t('nav.services')}</ArrowLink>
          </div>
        </Container>
      </section>
    )
  }

  const title = pick(lang, service.title, service.titleBn)
  const descriptionParas = pick(lang, service.description, service.descriptionBn)
    .split('\n\n')
    .map((p) => p.trim())
    .filter(Boolean)
  const features = service.features ?? []
  const otherServices = (services ?? []).filter((s) => s.slug !== service.slug)

  return (
    <div>
      <PageHero
        image={service.image || IMG.archDetail}
        eyebrow={lang === 'bn' ? 'সেবা' : 'Service'}
        title={title}
        desc={pick(lang, service.excerpt, service.excerptBn) || undefined}
      />

      {/* Body grid */}
      <section className="pt-24 pb-24 md:pb-32">
        <Container>
          <div className="grid md:grid-cols-12 gap-12 md:gap-16">
            {/* Left: description + features */}
            <div className="md:col-span-7">
              <div className="space-y-6">
                {descriptionParas.map((p, i) => (
                  <Reveal key={i} delay={i * 0.06}>
                    <p className="text-base md:text-lg leading-relaxed text-muted-foreground">{p}</p>
                  </Reveal>
                ))}
              </div>

              {features.length > 0 && (
                <div className="mt-16">
                  <Reveal>
                    <Eyebrow>{lang === 'bn' ? 'কাজের পরিধি' : 'Scope of Work'}</Eyebrow>
                  </Reveal>
                  <div className="mt-8">
                    {features.map((f, i) => (
                      <Reveal key={`${f.title}-${i}`} delay={i * 0.05}>
                        <div className="flex gap-6 border-t border-gold/20 py-7">
                          <p className="font-display text-2xl font-light text-gold/60 leading-none pt-1">{String(i + 1).padStart(2, '0')}</p>
                          <div>
                            <h3 className="font-display text-xl font-light text-foreground">{f.title}</h3>
                            <p className="text-sm leading-relaxed text-muted-foreground mt-2">{f.desc}</p>
                          </div>
                        </div>
                      </Reveal>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Right: sticky engagement card */}
            <div className="md:col-span-5">
              <div className="md:sticky md:top-28">
                <Reveal delay={0.1}>
                  <div className="bg-card border border-border p-8">
                    <Eyebrow>{t('services.priceFrom')}</Eyebrow>
                    <p className="font-display text-3xl md:text-4xl font-light text-foreground mt-4">{service.priceFrom || '—'}</p>
                    <GoldButton className="w-full mt-8" onClick={() => navigate({ name: 'consultation' })}>
                      {t('services.requestService')}
                    </GoldButton>
                    {features.length > 0 && (
                      <div className="mt-10 border-t border-border pt-8">
                        <p className="eyebrow text-muted-foreground">{t('services.included')}</p>
                        <ul className="mt-5 space-y-3">
                          {features.map((f) => (
                            <li key={f.title} className="flex items-start gap-3 text-sm text-muted-foreground">
                              <span className="mt-[7px] h-1.5 w-1.5 shrink-0 bg-gold" />
                              {f.title}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                </Reveal>
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* Related projects */}
      {!projectsLoading && related.length > 0 && (
        <section className="py-24 md:py-32 border-t border-gold/20">
          <Container>
            <Reveal>
              <Eyebrow>{t('home.featured.eyebrow')}</Eyebrow>
            </Reveal>
            <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-8 mt-12">
              {related.map((p, i) => (
                <Reveal key={p.slug} delay={i * 0.08}>
                  <button onClick={() => navigate({ name: 'project', slug: p.slug })} className="block w-full text-left cursor-pointer group">
                    <div className="img-zoom-wrap aspect-[4/3]">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={p.coverImage} alt={pick(lang, p.title, p.titleBn)} loading="lazy" className="w-full h-full object-cover" />
                    </div>
                    {p.category && (
                      <p className="eyebrow text-gold-deep dark:text-gold-soft mt-5">{pick(lang, p.category.name, p.category.nameBn)}</p>
                    )}
                    <h3 className="font-display text-xl font-light text-foreground mt-2 group-hover:text-gold-deep dark:group-hover:text-gold-soft transition-colors">
                      {pick(lang, p.title, p.titleBn)}
                    </h3>
                  </button>
                </Reveal>
              ))}
            </div>
          </Container>
        </section>
      )}

      {/* Other services */}
      {otherServices.length > 0 && (
        <section className="py-16 md:py-24 border-t border-gold/20">
          <Container>
            <Reveal>
              <Eyebrow>{t('services.otherServices')}</Eyebrow>
            </Reveal>
            <div className="flex flex-wrap gap-x-10 gap-y-5 mt-8">
              {otherServices.map((s) => (
                <ArrowLink key={s.slug} onClick={() => navigate({ name: 'service', slug: s.slug })}>
                  {pick(lang, s.title, s.titleBn)}
                </ArrowLink>
              ))}
            </div>
          </Container>
        </section>
      )}
    </div>
  )
}

// ─────────────────── 6. ProcessView ───────────────────

export function ProcessView() {
  const t = useT()
  const lang = useApp((s) => s.lang)
  const { navigate } = useApp()

  return (
    <div>
      <PageHero
        image={IMG.drafting}
        eyebrow={lang === 'bn' ? 'আমরা যেভাবে কাজ করি' : 'How We Work'}
        title={t('process.title')}
        desc={t('process.desc')}
      />

      <div className="pt-24">
        {PHASES.map((phase, i) => {
          const numberFirst = i % 2 === 0
          return (
            <div key={phase.num} className={cn('py-16 md:py-20', i % 2 === 1 && 'bg-ivory-deep/50 dark:bg-secondary/30')}>
              <Container>
                <div className="grid md:grid-cols-12 gap-10 md:gap-16">
                  <div className={cn('md:col-span-5 md:sticky md:top-28 md:self-start', numberFirst ? 'md:order-1' : 'md:order-2')}>
                    <Reveal>
                      <p className="font-display text-8xl md:text-9xl font-light leading-none text-outline">{phase.num}</p>
                      <p className="eyebrow text-gold-deep dark:text-gold-soft mt-8">{lang === 'bn' ? phase.durBn : phase.durEn}</p>
                    </Reveal>
                  </div>
                  <div className={cn('md:col-span-7', numberFirst ? 'md:order-2' : 'md:order-1')}>
                    <Reveal delay={0.08}>
                      <h2 className="font-display text-3xl font-light tracking-tight text-foreground">
                        {lang === 'bn' ? phase.titleBn : phase.titleEn}
                      </h2>
                    </Reveal>
                    <Reveal delay={0.14}>
                      <p className="mt-5 max-w-xl text-base md:text-lg leading-relaxed text-muted-foreground">
                        {lang === 'bn' ? phase.descBn : phase.descEn}
                      </p>
                    </Reveal>
                  </div>
                </div>
              </Container>
            </div>
          )
        })}
      </div>

      {/* Promise band */}
      <section className="bg-charcoal py-20 md:py-28">
        <Container className="text-center">
          <Reveal>
            <p className="eyebrow text-gold-soft">{lang === 'bn' ? 'প্রতিশ্রুতি' : 'The Promise'}</p>
          </Reveal>
          <Reveal delay={0.08}>
            <h2 className="font-display text-3xl md:text-5xl font-light leading-[1.15] tracking-tight text-ivory max-w-3xl mx-auto mt-6">
              {lang === 'bn'
                ? 'প্রথম স্কেচ থেকে শেষ চাবি পর্যন্ত — আপনার প্রকল্পের পুরো যাত্রায় একজন পার্টনার।'
                : 'One partner leads your project from first sketch to final key.'}
            </h2>
          </Reveal>
          <Reveal delay={0.16}>
            <GoldButton
              className="mt-10 bg-gold text-charcoal hover:bg-gold-soft"
              onClick={() => navigate({ name: 'consultation' })}
            >
              {t('nav.consultation')}
            </GoldButton>
          </Reveal>
        </Container>
      </section>
    </div>
  )
}

// ─────────────────── 7. MaterialsView ───────────────────

export function MaterialsView() {
  const t = useT()
  const lang = useApp((s) => s.lang)
  const { navigate } = useApp()

  return (
    <div>
      <PageHero
        image={IMG.materialBoard}
        eyebrow={lang === 'bn' ? 'লাইব্রেরি' : 'Library'}
        title={t('materials.title')}
        desc={t('materials.desc')}
      />

      {/* Material families */}
      <section className="pt-24 pb-24 md:pb-32">
        <Container>
          <div className="space-y-24 md:space-y-32">
            {FAMILIES.map((f, i) => {
              const imageFirst = i % 2 === 0
              return (
                <div key={f.idx} className="grid md:grid-cols-12 gap-10 md:gap-16 items-start">
                  <div className={cn('md:col-span-6', imageFirst ? 'md:order-1' : 'md:order-2')}>
                    <Reveal>
                      <div className="img-zoom-wrap aspect-[4/3]">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={f.img} alt={lang === 'bn' ? f.titleBn : f.titleEn} loading="lazy" className="w-full h-full object-cover" />
                      </div>
                    </Reveal>
                  </div>
                  <div className={cn('md:col-span-6', imageFirst ? 'md:order-2' : 'md:order-1')}>
                    <Reveal>
                      <Eyebrow>{lang === 'bn' ? `উপকরণ ${f.idx}` : `Material ${f.idx}`}</Eyebrow>
                    </Reveal>
                    <Reveal delay={0.08}>
                      <h2 className="font-display text-3xl font-light tracking-tight text-foreground mt-4">
                        {lang === 'bn' ? f.titleBn : f.titleEn}
                      </h2>
                    </Reveal>
                    <Reveal delay={0.12}>
                      <p className="mt-4 max-w-xl text-base leading-relaxed text-muted-foreground">{lang === 'bn' ? f.descBn : f.descEn}</p>
                    </Reveal>
                    <Reveal delay={0.16}>
                      <div className="grid grid-cols-4 gap-3 md:gap-4 mt-8">
                        {f.swatches.map((sw, j) => (
                          <div key={j} className="img-zoom-wrap aspect-square">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={sw}
                              alt={`${lang === 'bn' ? f.titleBn : f.titleEn} sample ${j + 1}`}
                              loading="lazy"
                              className="w-full h-full object-cover"
                            />
                          </div>
                        ))}
                      </div>
                    </Reveal>
                  </div>
                </div>
              )
            })}
          </div>
        </Container>
      </section>

      {/* Specification note band */}
      <section className="pb-24 md:pb-32">
        <Container>
          <Reveal>
            <div className="max-w-3xl mx-auto border border-gold/40 bg-sand/40 dark:bg-secondary/40 px-8 py-14 md:px-16 text-center">
              <p className="font-display text-2xl md:text-3xl font-light leading-snug tracking-tight text-foreground">
                {lang === 'bn'
                  ? 'প্রতিটি নির্দিষ্ট উপকরণ আমাদের স্টুডিও লাইব্রেরিতে নমুনায়ন, পরীক্ষা ও সংরক্ষিত হয়। অনুমোদনের আগেই ক্লায়েন্টরা বাস্তব মক-আপ হাতে পান।'
                  : 'Every specified material is sampled, tested and archived in our studio library. Clients receive physical mock-ups before approval.'}
              </p>
              <div className="mt-8 flex justify-center">
                <ArrowLink onClick={() => navigate({ name: 'contact' })}>{t('nav.contact')}</ArrowLink>
              </div>
            </div>
          </Reveal>
        </Container>
      </section>
    </div>
  )
}
