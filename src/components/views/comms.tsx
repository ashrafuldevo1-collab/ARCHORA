'use client'

import { Fragment, useRef, useState, type ReactNode } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useQuery } from '@tanstack/react-query'
import { toast } from 'sonner'
import { Check, Clock, Image as ImageIcon, Loader2, MapPin, ShieldAlert, ShieldCheck, X } from 'lucide-react'
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { apiFetch, ArrowLink, Eyebrow, EmptyState, GoldButton, PageLoader, Reveal } from '@/components/app/primitives'
import { useApp } from '@/lib/store'
import { useT } from '@/lib/i18n'
import { IMG } from '@/lib/images'
import { cn } from '@/lib/utils'
import type { QuotationDTO } from '@/lib/types'

// ─────────────────────────── Shared bits ───────────────────────────

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const PHONE_RE = /^[+\d\s()-]{6,20}$/

const ASSURANCES: [string, string][] = [
  ['Response within one business day', 'এক কর্মদিবসের মধ্যে প্রতিক্রিয়া'],
  ['NDA available on request', 'অনুরোধে NDA সুবিধা'],
  ['No obligation, no pressure', 'কোনো বাধ্যবাধকতা নেই, কোনো চাপ নেই'],
]

const PROJECT_TYPES = ['Residential Villa', 'Private Residence', 'Commercial', 'Hospitality', 'Interior Only', 'Landscape Only', '3D Visualization', 'Other']
const PROPERTY_TYPES = ['Private plot', 'Apartment', 'Existing building', 'Commercial plot', 'Other']
const BUDGETS = ['Under USD 100k', 'USD 100k–250k', 'USD 250k–500k', 'USD 500k–1M', 'USD 1M+', 'Prefer not to say']

const OFFICES: { city: [string, string]; area: [string, string]; lines: string[]; phone: string; email: string; img: string }[] = [
  { city: ['Dhaka', 'ঢাকা'], area: ['Banani', 'বনানী'], lines: ['House 27, Road 11', 'Banani, Dhaka 1213'], phone: '+880 1711 000 000', email: 'dhaka@archora.design', img: IMG.courtyard },
  { city: ['Dubai', 'দুবাই'], area: ['Downtown', 'ডাউনটাউন'], lines: ['Level 14, Boulevard Plaza', 'Downtown Dubai'], phone: '+971 4 555 0123', email: 'dubai@archora.design', img: IMG.tower },
  { city: ['London', 'লন্ডন'], area: ['Camden', 'ক্যামডেন'], lines: ['48 Perren Street', 'Camden, NW5'], phone: '+44 20 7946 0958', email: 'london@archora.design', img: IMG.minimal },
]

const DIRECT_EMAILS: [string, string][] = [
  ['contact.newBusiness', 'studio@archora.design'],
  ['contact.careersEmail', 'careers@archora.design'],
  ['contact.press', 'press@archora.design'],
]

interface FaqEntry { q: [string, string]; a: [string, string] }

const FAQS: FaqEntry[] = [
  {
    q: ['What does a project with ARCHORA cost?', 'আর্কোরার সাথে একটি প্রকল্পের খরচ কত?'],
    a: [
      'Architecture fees typically start at USD 40 per sq ft and interior design at USD 35 per sq ft, depending on scope and complexity. A private villa usually carries design fees from USD 250,000 including engineering documentation. After an initial consultation we prepare a fixed, transparent fee proposal — no open-ended hourly billing.',
      'স্থাপত্য ফি সাধারণত স্কয়ার ফুট প্রতি ৪০ ডলার এবং ইন্টেরিয়র ডিজাইনের ফি ৩৫ ডলার থেকে শুরু, যা প্রকল্পের পরিধি ও জটিলতার ওপর নির্ভর করে। প্রাইভেট ভিলার ডিজাইন ফি সাধারণত ২৫০,০০০ ডলার থেকে শুরু (প্রকৌশল ডকুমেন্টেশনসহ)। প্রাথমিক পরামর্শের পর আমরা নির্দিষ্ট ও স্বচ্ছ ফি প্রস্তাবনা প্রস্তুত করি — কোনো অনির্দিষ্ট ঘণ্টাভিত্তিক বিলিং নয়।',
    ],
  },
  {
    q: ['How long does a villa take from concept to completion?', 'ধারণা থেকে সম্পন্ন করতে একটি ভিলায় কত সময় লাগে?'],
    a: [
      'Most private villas take 14 to 24 months from concept design to handover, including authority approvals and construction. Detailed design and documentation account for roughly the first third of that period; we share a stage-by-stage schedule before any work begins.',
      'বেশিরভাগ প্রাইভেট ভিলা ধারণা থেকে হস্তান্তর পর্যন্ত ১৪ থেকে ২৪ মাস সময় নেয়, যার মধ্যে কর্তৃপক্ষের অনুমোদন ও নির্মাণ অন্তর্ভুক্ত। বিস্তারিত ডিজাইন ও ডকুমেন্টেশন প্রায় প্রথম এক-তৃতীয়াংশ সময় নেয়; কাজ শুরুর আগেই আমরা ধাপে ধাপে সময়সূচি শেয়ার করি।',
    ],
  },
  {
    q: ['Do you work internationally?', 'আপনারা কি আন্তর্জাতিকভাবে কাজ করেন?'],
    a: [
      'Yes. Our studios in Dhaka, Dubai and London deliver projects in twelve countries. Design development, documentation and visualisation run remote-first, with site visits and supervision phases scheduled locally at key milestones.',
      'হ্যাঁ। ঢাকা, দুবাই ও লন্ডনের আমাদের স্টুডিওগুলো বারোটি দেশে প্রকল্প পরিচালনা করে। ডিজাইন উন্নয়ন, ডকুমেন্টেশন ও ভিজ্যুয়ালাইজেশন রিমোট-প্রথম ভিত্তিতে পরিচালিত হয়, আর গুরুত্বপূর্ণ ধাপে সাইট ভিজিট ও তত্ত্বাবধান স্থানীয়ভাবে নির্ধারিত হয়।',
    ],
  },
  {
    q: ['Can you renovate our existing home?', 'আপনারা কি আমাদের বিদ্যমান বাড়ি সংস্কার করতে পারেন?'],
    a: [
      'Yes — renovation and heritage restoration are a dedicated practice within the studio. We begin with a measured survey and structural assessment, then design carefully around what exists, preserving original character where it matters.',
      'হ্যাঁ — সংস্কার ও ঐতিহ্য পুনরুদ্ধার আমাদের স্টুডিওর একটি পৃথক শাখা। আমরা পরিমাপভিত্তিক সমীক্ষা ও কাঠামোগত মূল্যায়ন দিয়ে শুরু করি, তারপর বিদ্যমান কাঠামোর প্রতি যত্নশীল হয়ে ডিজাইন করি এবং গুরুত্বপূর্ণ জায়গায় মূল বৈশিষ্ট্য সংরক্ষণ করি।',
    ],
  },
  {
    q: ['How do consultations work?', 'পরামর্শের প্রক্রিয়া কীভাবে কাজ করে?'],
    a: [
      'Submit the consultation form and a senior architect will call you within one business day. We then arrange a site visit or a meeting at one of our studios, followed by a written proposal covering scope, fees and timeline.',
      'পরামর্শ ফর্ম জমা দিন, এক কর্মদিবসের মধ্যে আমাদের একজন সিনিয়র স্থপতি আপনাকে কল করবেন। এরপর আমরা সাইট ভিজিট বা আমাদের স্টুডিওতে সাক্ষাৎ আয়োজন করি, এবং পরিধি, ফি ও সময়সূচি নিয়ে লিখিত প্রস্তাবনা পাঠাই।',
    ],
  },
  {
    q: ['Who owns the design?', 'ডিজাইনের মালিকানা কার?'],
    a: [
      'Full intellectual property of the design transfers to the client upon final payment. The studio retains the right to publish completed work in its portfolio and press features unless the project is under a confidentiality agreement.',
      'চূড়ান্ত পেমেন্টের পর ডিজাইনের সম্পূর্ণ মেধাস্বত্ব ক্লায়েন্টের কাছে হস্তান্তরিত হয়। গোপনীয়তা চুক্তির আওতায় না থাকলে স্টুডিও সম্পন্ন কাজ তার পোর্টফোলিও ও প্রেসে প্রকাশের অধিকার রাখে।',
    ],
  },
  {
    q: ['Do you take on small projects?', 'আপনারা কি ছোট প্রকল্প নেন?'],
    a: [
      'Yes. While full architectural commissions typically begin with larger residences, our interior studio takes on projects from 2,000 sq ft — apartments, penthouses and boutique commercial spaces.',
      'হ্যাঁ। পূর্ণাঙ্গ স্থাপত্য প্রকল্প সাধারণত বড় বাসভবন থেকে শুরু হলেও, আমাদের ইন্টেরিয়র স্টুডিও ২,০০০ বর্গফুট থেকে প্রকল্প নেয় — অ্যাপার্টমেন্ট, পেন্টহাউস ও বুটিক বাণিজ্যিক স্পেস।',
    ],
  },
  {
    q: ['How are payments structured?', 'পেমেন্ট কীভাবে সাজানো থাকে?'],
    a: [
      'Fees are split across three milestones — 40% on commencement, 30% at design freeze and 30% at handover. Construction costs are managed against a transparent bill of quantities that you approve before any commitment is made.',
      'ফি তিনটি ধাপে বিভক্ত — শুরুতে ৪০%, ডিজাইন চূড়ান্তকরণে ৩০% এবং হস্তান্তরে ৩০%। নির্মাণ ব্যয় একটি স্বচ্ছ বিল অব কোয়ান্টিটির বিপরীতে পরিচালিত হয়, যা আপনি যেকোনো প্রতিশ্রুতির আগে অনুমোদন করেন।',
    ],
  },
]

interface LegalSection { heading: string; body: string[] }

const PRIVACY_EN: LegalSection[] = [
  {
    heading: 'Information we collect',
    body: [
      'When you submit a consultation request we collect your name, phone number, email address and the project details you choose to share — including property type, approximate size, location, budget range and preferred consultation date. If you attach reference images, those files are stored in our private media storage and linked to your request.',
      'Server-level technical logs (IP address, timestamps) are kept briefly for security and abuse prevention only.',
    ],
  },
  {
    heading: 'How we use it',
    body: [
      'Your information is used solely to respond to your inquiry, prepare fee proposals, schedule consultations and deliver commissioned work. We never sell, rent or share your personal data with advertising networks.',
    ],
  },
  {
    heading: 'Client portal data isolation',
    body: [
      'Each client portal account is strictly isolated. Authenticated clients can access only their own projects, milestones, documents, quotations and notifications. Studio staff access client data exclusively through audited administrative interfaces.',
    ],
  },
  {
    heading: 'Cookies & preferences',
    body: [
      'We store only what makes the site work for you: your language preference, your light or dark theme choice, and a single session cookie for authenticated portals. No advertising, analytics or third-party tracking cookies are used anywhere on this site.',
    ],
  },
  {
    heading: 'File security',
    body: [
      'Uploaded files live in private storage outside the public web root. Files are delivered only through expiring, signed media routes and are never publicly indexed or hot-linkable.',
    ],
  },
  {
    heading: 'Data retention & deletion requests',
    body: [
      'We retain your data while your project relationship is active and for as long as law and professional indemnity requirements demand. You may request a copy or deletion of your data at any time by writing to privacy@archora.design; verified requests are completed within 30 days.',
    ],
  },
  {
    heading: 'Third-party services',
    body: [
      'Static imagery is delivered through a reputable image CDN. We do not embed advertising scripts, social trackers or behavioural profiling services on this site.',
    ],
  },
  {
    heading: 'Contact',
    body: [
      'For any privacy question or request, contact our data steward at privacy@archora.design, or write to the studio: House 27, Road 11, Banani, Dhaka 1213.',
    ],
  },
]

const PRIVACY_BN: LegalSection[] = [
  {
    heading: 'আমরা যে তথ্য সংগ্রহ করি',
    body: [
      'পরামর্শের অনুরোধ জমা দেওয়ার সময় আমরা আপনার নাম, ফোন নম্বর, ইমেইল ঠিকানা এবং আপনার শেয়ার করা প্রকল্পের তথ্য সংগ্রহ করি — যার মধ্যে সম্পত্তির ধরন, আনুমানিক আয়তন, অবস্থান, বাজেট পরিসর ও পছন্দের পরামর্শ তারিখ অন্তর্ভুক্ত। আপনি রেফারেন্স ছবি সংযুক্ত করলে সেগুলো আমাদের প্রাইভেট মিডিয়া স্টোরেজে সংরক্ষিত হয় এবং আপনার অনুরোধের সাথে যুক্ত থাকে।',
      'নিরাপত্তা ও অপব্যবহার প্রতিরোধের জন্য সার্ভার-স্তরের কারিগরি লগ (আইপি ঠিকানা, টাইমস্ট্যাম্প) সাময়িকভাবে রাখা হয়।',
    ],
  },
  {
    heading: 'তথ্য যেভাবে ব্যবহার করি',
    body: [
      'আপনার তথ্য শুধুমাত্র আপনার অনুরোধের উত্তর দিতে, ফি প্রস্তাবনা প্রস্তুত করতে, পরামর্শের সময় নির্ধারণ করতে ও অনুমোদিত কাজ সম্পন্ন করতে ব্যবহৃত হয়। আমরা কখনোই আপনার ব্যক্তিগত তথ্য বিজ্ঞাপন নেটওয়ার্কে বিক্রি, ইজারা বা শেয়ার করি না।',
    ],
  },
  {
    heading: 'ক্লায়েন্ট পোর্টাল ডেটা পৃথকীকরণ',
    body: [
      'প্রতিটি ক্লায়েন্ট পোর্টাল অ্যাকাউন্ট কঠোরভাবে পৃথক। অনুমোদিত ক্লায়েন্ট শুধুমাত্র নিজের প্রকল্প, মাইলস্টোন, ডকুমেন্ট, কোটেশন ও নোটিফিকেশন দেখতে পারেন। স্টুডিও কর্মীরা ক্লায়েন্ট ডেটা শুধু নিরীক্ষণযোগ্য অ্যাডমিন ইন্টারফেসের মাধ্যমে ব্যবহার করেন।',
    ],
  },
  {
    heading: 'কুকিজ ও পছন্দসমূহ',
    body: [
      'আমরা শুধু সাইট চালু রাখার জন্য প্রয়োজনীয় জিনিস সংরক্ষণ করি: আপনার ভাষা পছন্দ, লাইট বা ডার্ক থিম নির্বাচন এবং অনুমোদিত পোর্টালের জন্য একটি সেশন কুকি। এই সাইটের কোথাও কোনো বিজ্ঞাপন, অ্যানালিটিকস বা থার্ড-পার্টি ট্র্যাকিং কুকি ব্যবহার করা হয় না।',
    ],
  },
  {
    heading: 'ফাইল নিরাপত্তা',
    body: [
      'আপলোড করা ফাইলগুলো পাবলিক ওয়েব রুটের বাইরে প্রাইভেট স্টোরেজে রাখা হয়। ফাইল শুধুমাত্র মেয়াদসীমিত, সাইনড মিডিয়া রুটের মাধ্যমে সরবরাহ করা হয় এবং কখনো পাবলিকলি ইনডেক্সড বা হট-লিংকযোগ্য নয়।',
    ],
  },
  {
    heading: 'ডেটা সংরক্ষণ ও মুছে ফেলার অনুরোধ',
    body: [
      'আপনার প্রকল্প-সম্পর্ক চলমান থাকা পর্যন্ত এবং আইন ও পেশাদার দায়বদ্ধতার প্রয়োজন অনুযায়ী আমরা আপনার ডেটা সংরক্ষণ করি। যেকোনো সময় privacy@archora.design-এ লিখে আপনি আপনার ডেটার কপি বা মুছে ফেলার অনুরোধ করতে পারেন; যাচাইকৃত অনুরোধ ৩০ দিনের মধ্যে সম্পন্ন করা হয়।',
    ],
  },
  {
    heading: 'থার্ড-পার্টি সেবা',
    body: [
      'স্ট্যাটিক ছবিগুলো একটি সুপ্রতিষ্ঠিত ইমেজ CDN-এর মাধ্যমে সরবরাহ করা হয়। এই সাইটে আমরা বিজ্ঞাপন স্ক্রিপ্ট, সোশ্যাল ট্র্যাকার বা বিহেভিয়ারাল প্রোফাইলিং সেবা ব্যবহার করি না।',
    ],
  },
  {
    heading: 'যোগাযোগ',
    body: [
      'গোপনীয়তা সংক্রান্ত যেকোনো প্রশ্ন বা অনুরোধের জন্য privacy@archora.design-এ যোগাযোগ করুন অথবা স্টুডিওতে লিখুন: বাড়ি ২৭, রোড ১১, বনানী, ঢাকা ১২১৩।',
    ],
  },
]

const TERMS_EN: LegalSection[] = [
  {
    heading: 'Services scope',
    body: [
      'ARCHORA provides architecture, interior design, landscape design and 3D visualisation services as defined in each signed proposal. Any change to scope is agreed in writing before additional work begins.',
    ],
  },
  {
    heading: 'Proposals & validity',
    body: [
      'Fee proposals are valid for 30 days from the date of issue. Beyond that period, fees, consultant costs and schedules may be revised to reflect current conditions.',
    ],
  },
  {
    heading: 'Payments',
    body: [
      'Design fees follow three milestones — 40% on commencement, 30% at design freeze and 30% at handover of final documentation. Construction-phase services are invoiced per the approved schedule. Work may be paused while an invoice remains overdue.',
    ],
  },
  {
    heading: 'Intellectual property',
    body: [
      'Upon final payment, full intellectual property of the commissioned design transfers to the client, including the documents required to build. The studio retains the right to publish completed work in its portfolio and press unless agreed otherwise in writing. Pre-existing tools, libraries and detail systems remain studio property.',
    ],
  },
  {
    heading: 'Client responsibilities',
    body: [
      'Clients provide accurate site information, legal documents and survey data, and approve deliverables at each stage within a reasonable time. Delays in inputs or approvals shift the schedule accordingly.',
    ],
  },
  {
    heading: 'Revisions policy',
    body: [
      'Each design stage includes two rounds of major revisions. Additional revision rounds or fundamental redesigns requested after a stage has been approved are quoted separately.',
    ],
  },
  {
    heading: 'Confidentiality',
    body: [
      'Both parties keep all project, financial and personal information confidential. A mutual NDA is available on request before any sensitive material is exchanged.',
    ],
  },
  {
    heading: 'Liability limits',
    body: [
      'Our liability is limited to the professional fees paid for the affected stage. The studio is not liable for contractors’ construction work, indirect or consequential losses, or events beyond its reasonable control.',
    ],
  },
  {
    heading: 'Governing law',
    body: [
      'These terms are governed by the laws of Bangladesh. Disputes are first addressed through good-faith negotiation; unresolved matters fall under the jurisdiction of the courts of Dhaka.',
    ],
  },
  {
    heading: 'Contact',
    body: [
      'Questions about these terms can be sent to studio@archora.design or to our Banani studio address.',
    ],
  },
]

const TERMS_BN: LegalSection[] = [
  {
    heading: 'সেবার পরিধি',
    body: [
      'আর্কোরা প্রতিটি স্বাক্ষরিত প্রস্তাবনায় বর্ণিত পরিধি অনুযায়ী স্থাপত্য, ইন্টেরিয়র ডিজাইন, ল্যান্ডস্কেপ ডিজাইন ও 3D ভিজ্যুয়ালাইজেশন সেবা দেয়। পরিধির যেকোনো পরিবর্তন অতিরিক্ত কাজ শুরুর আগে লিখিতভাবে সম্মত হয়।',
    ],
  },
  {
    heading: 'প্রস্তাবনা ও বৈধতা',
    body: [
      'ফি প্রস্তাবনা ইস্যুর তারিখ থেকে ৩০ দিন পর্যন্ত বৈধ। সেই সময়সীমার পর ফি, কনসালট্যান্ট ব্যয় ও সময়সূচি বর্তমান পরিস্থিতি অনুযায়ী সংশোধন করা হতে পারে।',
    ],
  },
  {
    heading: 'পেমেন্ট',
    body: [
      'ডিজাইন ফি তিনটি ধাপ অনুসরণ করে — শুরুতে ৪০%, ডিজাইন চূড়ান্তকরণে ৩০% এবং চূড়ান্ত ডকুমেন্টেশন হস্তান্তরে ৩০%। নির্মাণ-পর্বের সেবা অনুমোদিত সময়সূচি অনুযায়ী ইনভয়েস করা হয়। ইনভয়েস বকেয়া থাকাকালীন কাজ স্থগিত রাখা হতে পারে।',
    ],
  },
  {
    heading: 'মেধাস্বত্ব',
    body: [
      'চূড়ান্ত পেমেন্টের পর অনুমোদিত ডিজাইনের সম্পূর্ণ মেধাস্বত্ব, নির্মাণে প্রয়োজনীয় ডকুমেন্টসহ, ক্লায়েন্টের কাছে হস্তান্তরিত হয়। লিখিত অন্য সম্মতি না থাকলে স্টুডিও সম্পন্ন কাজ পোর্টফোলিও ও প্রেসে প্রকাশের অধিকার রাখে। পূর্বে বিদ্যমান টুল, লাইব্রেরি ও ডিটেইল সিস্টেম স্টুডিওর সম্পদ থাকে।',
    ],
  },
  {
    heading: 'ক্লায়েন্টের দায়িত্ব',
    body: [
      'ক্লায়েন্ট সঠিক সাইট তথ্য, আইনি ডকুমেন্ট ও সমীক্ষা ডেটা সরবরাহ করেন এবং যুক্তিসঙ্গত সময়ে প্রতিটি ধাপের ডেলিভারেবল অনুমোদন করেন। ইনপুট বা অনুমোদনে বিলম্ব হলে সময়সূচি সেই অনুযায়ী পিছিয়ে যায়।',
    ],
  },
  {
    heading: 'রিভিশন নীতিমালা',
    body: [
      'প্রতিটি ডিজাইন ধাপে দুই ধাপের গুরুত্বপূর্ণ রিভিশন অন্তর্ভুক্ত। ধাপ অনুমোদনের পর অতিরিক্ত রিভিশন বা মৌলিক পুনর্ডিজাইনের অনুরোধ পৃথকভাবে মূল্যায়ন করা হয়।',
    ],
  },
  {
    heading: 'গোপনীয়তা',
    body: [
      'উভয় পক্ষ প্রকল্প, আর্থিক ও ব্যক্তিগত সব তথ্য গোপন রাখে। কোনো সংবেদনশীল তথ্য বিনিময়ের আগে অনুরোধে পারস্পরিক NDA প্রদান করা হয়।',
    ],
  },
  {
    heading: 'দায়বদ্ধতার সীমাবদ্ধতা',
    body: [
      'আমাদের দায়বদ্ধতা প্রভাবিত ধাপের জন্য প্রদত্ত পেশাদার ফি-র মধ্যে সীমাবদ্ধ। ঠিকাদারদের নির্মাণ কাজ, পরোক্ষ বা ফলাফলগত ক্ষতি, অথবা যুক্তিসঙ্গত নিয়ন্ত্রণের বাইরের ঘটনার জন্য স্টুডিও দায়ী নয়।',
    ],
  },
  {
    heading: 'প্রযোজ্য আইন',
    body: [
      'এই শর্তাবলী বাংলাদেশের আইন দ্বারা নিয়ন্ত্রিত। মতবিরোধ প্রথমে সুইচ্ছাভিত্তিক আলোচনার মাধ্যমে সমাধানের চেষ্টা করা হয়; অমীমাংসিত বিষয় ঢাকার আদালতের এখতিয়ারভুক্ত।',
    ],
  },
  {
    heading: 'যোগাযোগ',
    body: [
      'এই শর্তাবলী সংক্রান্ত প্রশ্ন studio@archora.design-এ অথবা আমাদের বনানী স্টুডিও ঠিকানায় পাঠানো যেতে পারে।',
    ],
  },
]

// ─────────────────────────── ConsultationView ───────────────────────────

interface ConsultForm {
  fullName: string
  phone: string
  email: string
  projectType: string
  propertyType: string
  size: string
  location: string
  budget: string
  preferredDate: string
  message: string
}

const emptyForm: ConsultForm = {
  fullName: '',
  phone: '',
  email: '',
  projectType: '',
  propertyType: '',
  size: '',
  location: '',
  budget: '',
  preferredDate: '',
  message: '',
}

function AssuranceList({ dark = false }: { dark?: boolean }) {
  const lang = useApp((s) => s.lang)
  return (
    <ul className="space-y-3">
      {ASSURANCES.map(([en, bn]) => (
        <li key={en} className={cn('flex items-start gap-3 text-sm leading-relaxed', dark ? 'text-ivory/75' : 'text-muted-foreground')}>
          <Check size={15} className="mt-0.5 shrink-0 text-gold-deep dark:text-gold-soft" />
          <span>{lang === 'bn' ? bn : en}</span>
        </li>
      ))}
    </ul>
  )
}

function FormField({
  id,
  label,
  required,
  optional,
  error,
  children,
}: {
  id: string
  label: string
  required?: boolean
  optional?: string
  error?: string
  children: ReactNode
}) {
  return (
    <div className="space-y-2">
      <div className="flex items-baseline justify-between gap-3">
        <Label htmlFor={id} className="text-[11px] font-medium uppercase tracking-[0.18em] text-muted-foreground">
          {label}
          {required && <span className="ml-1 text-gold-deep dark:text-gold-soft">*</span>}
        </Label>
        {optional && !required && <span className="text-[10px] uppercase tracking-[0.15em] text-muted-foreground/60">{optional}</span>}
      </div>
      {children}
      {error && <p className="text-destructive text-xs">{error}</p>}
    </div>
  )
}

export function ConsultationView() {
  const t = useT()
  const lang = useApp((s) => s.lang)
  const [step, setStep] = useState(1)
  const [form, setForm] = useState<ConsultForm>(emptyForm)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [uploaded, setUploaded] = useState<string[]>([])
  const [uploading, setUploading] = useState(false)
  const [uploadError, setUploadError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [done, setDone] = useState(false)
  const [refNo, setRefNo] = useState<string | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)

  const errRequired = lang === 'bn' ? 'এই ঘরটি আবশ্যক' : 'This field is required'
  const errEmail = lang === 'bn' ? 'একটি সঠিক ইমেইল ঠিকানা দিন' : 'Enter a valid email address'
  const errPhone = lang === 'bn' ? 'একটি সঠিক ফোন নম্বর দিন' : 'Enter a valid phone number'
  const errTooMany = lang === 'bn' ? 'সর্বোচ্চ ৪টি ছবি যুক্ত করা যাবে' : 'You can attach up to 4 images'
  const errTooBig = lang === 'bn' ? 'প্রতিটি ফাইল সর্বোচ্চ ৫MB হতে হবে' : 'Each file must be under 5MB'

  const setField = (key: keyof ConsultForm, value: string) => {
    setForm((f) => ({ ...f, [key]: value }))
    if (errors[key]) {
      setErrors((e) => {
        const next = { ...e }
        delete next[key]
        return next
      })
    }
  }

  const validateStep = (s: number): boolean => {
    const e: Record<string, string> = {}
    if (s === 1) {
      if (!form.fullName.trim()) e.fullName = errRequired
      if (!form.phone.trim()) e.phone = errRequired
      else if (!PHONE_RE.test(form.phone.trim())) e.phone = errPhone
      if (!form.email.trim()) e.email = errRequired
      else if (!EMAIL_RE.test(form.email.trim())) e.email = errEmail
    }
    if (s === 2 && !form.projectType) e.projectType = errRequired
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const goNext = () => {
    if (!validateStep(step)) return
    setStep((s) => Math.min(3, s + 1))
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const goBack = () => {
    setErrors({})
    setStep((s) => Math.max(1, s - 1))
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const onFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return
    setUploadError(null)
    const room = 4 - uploaded.length
    const list = Array.from(files).slice(0, Math.max(0, room))
    if (files.length > room) setUploadError(errTooMany)
    if (list.length === 0) return
    setUploading(true)
    for (const file of list) {
      if (file.size > 5 * 1024 * 1024) {
        setUploadError(errTooBig)
        continue
      }
      try {
        const fd = new FormData()
        fd.append('file', file)
        // apiFetch posts FormData with same-origin credentials and no Content-Type header (browser sets multipart)
        const res = await apiFetch<{ url: string; name: string }>('/api/upload', { method: 'POST', body: fd })
        setUploaded((prev) => (prev.includes(res.url) ? prev : [...prev, res.url]))
      } catch (err) {
        const msg = err instanceof Error ? err.message : t('common.error')
        toast.error(msg)
        setUploadError(msg)
      }
    }
    setUploading(false)
    if (fileRef.current) fileRef.current.value = ''
  }

  const doSubmit = async () => {
    setSubmitting(true)
    setSubmitError(null)
    try {
      const res = await apiFetch<{ id: string; ref: string }>('/api/consultations', {
        method: 'POST',
        body: JSON.stringify({
          name: form.fullName.trim(),
          phone: form.phone.trim(),
          email: form.email.trim(),
          projectType: form.projectType,
          propertyType: form.propertyType || undefined,
          size: form.size.trim() || undefined,
          location: form.location.trim() || undefined,
          budget: form.budget || undefined,
          preferredDate: form.preferredDate || undefined,
          message: form.message.trim() || undefined,
          refImages: uploaded,
        }),
      })
      setRefNo(res.ref)
      setDone(true)
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } catch (err) {
      const msg = err instanceof Error ? err.message : t('common.error')
      toast.error(msg)
      setSubmitError(msg)
    } finally {
      setSubmitting(false)
    }
  }

  const reset = () => {
    setForm(emptyForm)
    setUploaded([])
    setErrors({})
    setUploadError(null)
    setSubmitError(null)
    setStep(1)
    setDone(false)
    setRefNo(null)
  }

  const inputCls = 'h-12 rounded-none cursor-text'
  const triggerCls = 'w-full h-12 rounded-none cursor-pointer'

  return (
    <section className="pt-28 pb-24 md:pb-32">
      <div className="max-w-[1440px] mx-auto px-5 md:px-10">
        <div className="grid lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Left column — editorial panel (simplified on mobile) */}
          <div className="lg:col-span-5 w-full">
            <div className="lg:hidden">
              <Reveal>
                <Eyebrow>{lang === 'bn' ? 'পরামর্শ' : 'Consultation'}</Eyebrow>
                <h1 className="font-display text-4xl font-light leading-[1.1] tracking-tight mt-4">{t('consult.title')}</h1>
                <p className="mt-4 text-muted-foreground leading-relaxed">{t('consult.desc')}</p>
              </Reveal>
              <Reveal delay={0.1} className="mt-8">
                <AssuranceList />
              </Reveal>
            </div>

            <aside className="hidden lg:block sticky top-24 bg-charcoal dark:bg-charcoal-soft text-ivory p-10">
              <p className="eyebrow text-gold-soft">{lang === 'bn' ? 'পরামর্শ' : 'Consultation'}</p>
              <h1 className="font-display text-4xl font-light leading-[1.12] tracking-tight mt-4">{t('consult.title')}</h1>
              <p className="mt-4 text-sm leading-relaxed text-ivory/70">{t('consult.desc')}</p>
              <div className="border-t border-gold/30 mt-8 pt-8">
                <AssuranceList dark />
              </div>
              <div className="img-zoom-wrap aspect-[4/3] mt-10 overflow-hidden border border-gold/20">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={IMG.penthouse} alt="Penthouse interior designed by ARCHORA" loading="lazy" className="w-full h-full object-cover" />
              </div>
            </aside>
          </div>

          {/* Right column — form / success */}
          <div className="lg:col-span-7 w-full">
            {done && refNo ? (
              <Reveal>
                <div className="max-w-xl py-10">
                  <div className="h-16 w-16 rounded-full border border-gold/60 bg-gold/10 flex items-center justify-center text-gold-deep dark:text-gold-soft">
                    <Check size={26} />
                  </div>
                  <h2 className="font-display text-3xl md:text-4xl font-light tracking-tight mt-6">{t('consult.successTitle')}</h2>
                  <p className="text-muted-foreground leading-relaxed mt-4">{t('consult.successBody')}</p>
                  <div className="border-t border-gold/30 mt-8 pt-6">
                    <p className="text-[11px] uppercase tracking-[0.2em] text-muted-foreground">{t('consult.ref')}</p>
                    <p className="font-display text-4xl mt-2 text-gold-deep dark:text-gold-soft">{refNo}</p>
                  </div>
                  <GoldButton className="mt-10" onClick={reset}>
                    {t('consult.newRequest')}
                  </GoldButton>
                </div>
              </Reveal>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault()
                  if (step < 3) {
                    if (validateStep(step)) goNext()
                  } else {
                    doSubmit()
                  }
                }}
              >
                {/* Step indicator */}
                <div className="flex items-start">
                  {[1, 2, 3].map((n, i) => (
                    <Fragment key={n}>
                      {i > 0 && (
                        <div
                          className={cn(
                            'h-px flex-1 mt-[22px] mx-3 md:mx-4 max-w-24 transition-colors duration-500',
                            step > n ? 'bg-gold' : 'bg-border'
                          )}
                        />
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          if (n < step) {
                            setErrors({})
                            setStep(n)
                          }
                        }}
                        className="flex flex-col items-center cursor-pointer"
                        aria-label={t(`consult.step${n}`)}
                      >
                        <span
                          className={cn(
                            'flex h-11 w-11 items-center justify-center border font-display text-lg transition-all duration-500',
                            step === n
                              ? 'border-gold bg-gold/15 text-gold-deep dark:text-gold-soft'
                              : step > n
                                ? 'border-gold/60 text-gold-deep dark:text-gold-soft'
                                : 'border-border text-muted-foreground/60'
                          )}
                        >
                          {step > n ? <Check size={16} /> : n}
                        </span>
                        <span
                          className={cn(
                            'mt-2.5 text-[9px] md:text-[10px] uppercase tracking-[0.16em] hidden sm:block whitespace-nowrap',
                            step === n ? 'text-foreground' : 'text-muted-foreground'
                          )}
                        >
                          {t(`consult.step${n}`)}
                        </span>
                      </button>
                    </Fragment>
                  ))}
                </div>

                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={step}
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -12 }}
                    transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                  >
                    {step === 1 && (
                      <div className="grid sm:grid-cols-2 gap-6 mt-12">
                        <div className="sm:col-span-2">
                          <FormField id="fullName" label={t('consult.fullName')} required error={errors.fullName}>
                            <Input
                              id="fullName"
                              type="text"
                              autoComplete="name"
                              value={form.fullName}
                              onChange={(e) => setField('fullName', e.target.value)}
                              className={inputCls}
                              placeholder={lang === 'bn' ? 'আপনার পূর্ণ নাম' : 'Your full name'}
                            />
                          </FormField>
                        </div>
                        <FormField id="phone" label={t('consult.phone')} required error={errors.phone}>
                          <Input
                            id="phone"
                            type="tel"
                            autoComplete="tel"
                            value={form.phone}
                            onChange={(e) => setField('phone', e.target.value)}
                            className={inputCls}
                            placeholder="+880 1XXX XXXXXX"
                          />
                        </FormField>
                        <FormField id="email" label={t('consult.email')} required error={errors.email}>
                          <Input
                            id="email"
                            type="email"
                            autoComplete="email"
                            value={form.email}
                            onChange={(e) => setField('email', e.target.value)}
                            className={inputCls}
                            placeholder="you@example.com"
                          />
                        </FormField>
                      </div>
                    )}

                    {step === 2 && (
                      <div className="grid sm:grid-cols-2 gap-6 mt-12">
                        <div className="sm:col-span-2">
                          <FormField id="projectType" label={t('consult.projectType')} required error={errors.projectType}>
                            <Select value={form.projectType || undefined} onValueChange={(v) => setField('projectType', v)}>
                              <SelectTrigger id="projectType" className={triggerCls}>
                                <SelectValue placeholder={t('consult.selectType')} />
                              </SelectTrigger>
                              <SelectContent>
                                {PROJECT_TYPES.map((pt) => (
                                  <SelectItem key={pt} value={pt} className="cursor-pointer">
                                    {pt}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </FormField>
                        </div>
                        <FormField id="propertyType" label={t('consult.propertyType')} optional={t('common.optional')}>
                          <Select value={form.propertyType || undefined} onValueChange={(v) => setField('propertyType', v)}>
                            <SelectTrigger id="propertyType" className={triggerCls}>
                              <SelectValue placeholder={t('consult.selectProperty')} />
                            </SelectTrigger>
                            <SelectContent>
                              {PROPERTY_TYPES.map((pt) => (
                                <SelectItem key={pt} value={pt} className="cursor-pointer">
                                  {pt}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </FormField>
                        <FormField id="size" label={t('consult.size')} optional={t('common.optional')}>
                          <Input
                            id="size"
                            type="text"
                            value={form.size}
                            onChange={(e) => setField('size', e.target.value)}
                            className={inputCls}
                            placeholder="e.g. 8,000 sq ft"
                          />
                        </FormField>
                        <div className="sm:col-span-2">
                          <FormField id="location" label={t('consult.location')} optional={t('common.optional')}>
                            <Input
                              id="location"
                              type="text"
                              value={form.location}
                              onChange={(e) => setField('location', e.target.value)}
                              className={inputCls}
                              placeholder={lang === 'bn' ? 'শহর, দেশ' : 'City, Country'}
                            />
                          </FormField>
                        </div>
                        <FormField id="budget" label={t('consult.budget')} optional={t('common.optional')}>
                          <Select value={form.budget || undefined} onValueChange={(v) => setField('budget', v)}>
                            <SelectTrigger id="budget" className={triggerCls}>
                              <SelectValue placeholder={t('consult.selectBudget')} />
                            </SelectTrigger>
                            <SelectContent>
                              {BUDGETS.map((b) => (
                                <SelectItem key={b} value={b} className="cursor-pointer">
                                  {b}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </FormField>
                        <FormField id="preferredDate" label={t('consult.preferredDate')} optional={t('common.optional')}>
                          <Input
                            id="preferredDate"
                            type="date"
                            value={form.preferredDate}
                            onChange={(e) => setField('preferredDate', e.target.value)}
                            className={cn(inputCls, 'dark:[color-scheme:dark]')}
                          />
                        </FormField>
                      </div>
                    )}

                    {step === 3 && (
                      <div className="mt-12 space-y-8">
                        <FormField id="message" label={t('consult.message')} optional={t('common.optional')}>
                          <Textarea
                            id="message"
                            rows={5}
                            value={form.message}
                            onChange={(e) => setField('message', e.target.value)}
                            className="rounded-none min-h-[140px] cursor-text"
                            placeholder={lang === 'bn'
                              ? 'আপনার সাইট, প্রোগ্রাম, পছন্দ ও যেকোনো অনুপ্রেরণা সম্পর্কে বলুন।'
                              : 'Tell us about your site, program, preferences and any inspirations.'}
                          />
                        </FormField>

                        <div>
                          <FormField id="refImages" label={t('consult.refImages')}>
                            <input
                              ref={fileRef}
                              type="file"
                              accept="image/jpeg,image/png,image/webp,image/gif"
                              multiple
                              className="hidden"
                              onChange={(e) => onFiles(e.target.files)}
                            />
                            <button
                              type="button"
                              onClick={() => fileRef.current?.click()}
                              disabled={uploading || uploaded.length >= 4}
                              className="inline-flex items-center gap-3 border border-charcoal/60 dark:border-gold px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.2em] transition-colors hover:bg-gold/10 disabled:opacity-50 cursor-pointer disabled:cursor-not-allowed"
                            >
                              {uploading ? <Loader2 size={15} className="animate-spin" /> : <ImageIcon size={15} />}
                              {uploading
                                ? (lang === 'bn' ? 'আপলোড হচ্ছে…' : 'Uploading…')
                                : (lang === 'bn' ? 'ছবি যুক্ত করুন' : 'Attach Images')}
                            </button>
                            <p className="text-xs text-muted-foreground mt-3">{t('consult.uploadHint')}</p>
                            {uploadError && <p className="text-destructive text-xs mt-2">{uploadError}</p>}
                          </FormField>
                          {uploaded.length > 0 && (
                            <div className="flex flex-wrap gap-4 mt-5">
                              {uploaded.map((url) => (
                                <div key={url} className="relative">
                                  <div className="w-24 h-24 overflow-hidden border border-border">
                                    {/* eslint-disable-next-line @next/next/no-img-element */}
                                    <img src={url} alt="Reference upload" loading="lazy" className="w-full h-full object-cover" />
                                  </div>
                                  <button
                                    type="button"
                                    onClick={() => setUploaded((prev) => prev.filter((u) => u !== url))}
                                    className="absolute -top-3 -right-3 h-11 w-11 flex items-center justify-center rounded-full bg-charcoal text-ivory shadow-md cursor-pointer hover:bg-destructive transition-colors"
                                    aria-label={lang === 'bn' ? 'ছবি সরান' : 'Remove image'}
                                  >
                                    <X size={15} />
                                  </button>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </motion.div>
                </AnimatePresence>

                {/* Buttons */}
                <div className="mt-12 flex items-center flex-wrap gap-4">
                  {step > 1 && (
                    <button
                      type="button"
                      onClick={goBack}
                      className="border border-charcoal/60 dark:border-gold px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.2em] transition-colors hover:bg-charcoal hover:text-ivory dark:hover:bg-gold dark:hover:text-charcoal cursor-pointer"
                    >
                      {t('consult.back')}
                    </button>
                  )}
                  <div className="ml-auto">
                    {step < 3 ? (
                      <GoldButton type="button" onClick={goNext}>
                        {t('consult.next')}
                      </GoldButton>
                    ) : (
                      <GoldButton type="submit" disabled={submitting}>
                        {submitting && <Loader2 size={15} className="animate-spin" />}
                        {submitting ? t('consult.sending') : t('consult.submit')}
                      </GoldButton>
                    )}
                  </div>
                </div>
                {submitError && <p className="text-destructive text-xs mt-4">{submitError}</p>}
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}

// ─────────────────────────── ContactView ───────────────────────────

export function ContactView() {
  const t = useT()
  const lang = useApp((s) => s.lang)
  const navigate = useApp((s) => s.navigate)

  return (
    <section className="pt-28 pb-0">
      {/* Top band */}
      <div className="max-w-[1440px] mx-auto px-5 md:px-10">
        <Reveal>
          <Eyebrow>{lang === 'bn' ? 'যোগাযোগ' : 'Contact'}</Eyebrow>
          <h1 className="font-display text-5xl md:text-6xl font-light leading-[1.05] tracking-tight mt-5">{t('contact.title')}</h1>
          <p className="mt-6 max-w-xl text-base md:text-lg leading-relaxed text-muted-foreground">{t('contact.desc')}</p>
        </Reveal>

        {/* Offices */}
        <div className="py-20 md:py-28">
          <Eyebrow>{t('contact.offices')}</Eyebrow>
          <div className="grid md:grid-cols-3 gap-10 md:gap-8 mt-10">
            {OFFICES.map((o, i) => (
              <Reveal key={o.email} delay={i * 0.08}>
                <div className="group">
                  <div className="img-zoom-wrap aspect-[4/3] overflow-hidden border border-border">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={o.img}
                      alt={`${lang === 'bn' ? o.city[1] : o.city[0]} studio — ARCHORA`}
                      loading="lazy"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <h2 className="font-display text-2xl font-light mt-6">{lang === 'bn' ? o.city[1] : o.city[0]}</h2>
                  <p className="text-[10px] uppercase tracking-[0.22em] text-gold-deep dark:text-gold-soft mt-1.5">{lang === 'bn' ? o.area[1] : o.area[0]}</p>
                  <div className="mt-4 space-y-1 text-sm text-muted-foreground">
                    {o.lines.map((line) => (
                      <p key={line}>{line}</p>
                    ))}
                  </div>
                  <div className="mt-4 text-sm">
                    <a
                      href={`tel:${o.phone.replace(/\s/g, '')}`}
                      className="link-sweep inline-block py-1 text-foreground cursor-pointer"
                    >
                      {o.phone}
                    </a>
                  </div>
                  <div className="text-sm">
                    <a
                      href={`mailto:${o.email}`}
                      className="link-sweep text-gold-deep dark:text-gold-soft inline-block py-1 cursor-pointer"
                    >
                      {o.email}
                    </a>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>

        {/* Split info band */}
        <div className="grid md:grid-cols-2 gap-14 md:gap-16 border-t border-gold/30 py-16 md:py-24">
          <Reveal>
            <div className="flex items-center gap-3">
              <Clock size={14} className="text-gold-deep dark:text-gold-soft" />
              <Eyebrow>{t('contact.hours')}</Eyebrow>
            </div>
            <p className="font-display text-2xl md:text-3xl font-light mt-5">{t('contact.hoursValue')}</p>
            <p className="mt-4 text-sm leading-relaxed text-muted-foreground max-w-sm">
              {lang === 'bn'
                ? 'এই সময়ের বাইরে অনুরোধে ব্যক্তিগত অ্যাপয়েন্টমেন্ট করা যেতে পারে।'
                : 'Private appointments outside these hours can be arranged on request.'}
            </p>
          </Reveal>
          <Reveal delay={0.1}>
            <Eyebrow>{lang === 'bn' ? 'সরাসরি ইমেইল' : 'Direct Lines'}</Eyebrow>
            <div className="mt-8">
              {DIRECT_EMAILS.map(([key, addr]) => (
                <div key={addr} className="flex flex-wrap items-baseline justify-between gap-2 border-b border-border py-4">
                  <span className="text-xs uppercase tracking-[0.18em] text-muted-foreground">{t(key)}</span>
                  <a href={`mailto:${addr}`} className="link-sweep text-gold-deep dark:text-gold-soft text-sm font-medium py-1 cursor-pointer">
                    {addr}
                  </a>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </div>

      {/* Map placeholder — full bleed, elegant */}
      <Reveal>
        <div className="relative w-full aspect-[4/3] md:aspect-[21/9] bg-sand/60 dark:bg-secondary/40 border-y border-border flex flex-col items-center justify-center gap-5">
          <MapPin size={22} className="text-gold-deep dark:text-gold-soft" strokeWidth={1.5} />
          <span className="text-[11px] md:text-xs uppercase tracking-[0.35em] text-muted-foreground">Dhaka · Dubai · London</span>
          <span className="absolute bottom-5 text-[10px] uppercase tracking-[0.2em] text-muted-foreground/70">
            {lang === 'bn' ? 'অ্যাপয়েন্টমেন্টে সাক্ষাৎ' : 'Visits by appointment'}
          </span>
        </div>
      </Reveal>

      {/* CTA */}
      <div className="py-20 md:py-28 text-center">
        <Reveal>
          <Eyebrow className="text-center">{lang === 'bn' ? 'পরবর্তী ধাপ' : 'Next Step'}</Eyebrow>
          <div className="mt-7 flex justify-center">
            <GoldButton onClick={() => navigate({ name: 'consultation' })}>{t('nav.consultation')}</GoldButton>
          </div>
        </Reveal>
      </div>
    </section>
  )
}

// ─────────────────────────── FaqView ───────────────────────────

export function FaqView() {
  const t = useT()
  const lang = useApp((s) => s.lang)
  const navigate = useApp((s) => s.navigate)

  return (
    <section className="pt-28 pb-24 md:pb-32">
      <div className="max-w-3xl mx-auto px-5 md:px-10">
        <Reveal>
          <Eyebrow>{lang === 'bn' ? 'প্রশ্নোত্তর' : 'FAQ'}</Eyebrow>
          <h1 className="font-display text-4xl md:text-5xl font-light leading-[1.08] tracking-tight mt-5">{t('faq.title')}</h1>
          <p className="mt-5 text-base leading-relaxed text-muted-foreground">{t('faq.desc')}</p>
        </Reveal>

        <Reveal delay={0.12} className="mt-14">
          <div className="border-t border-border">
            <Accordion type="single" collapsible>
              {FAQS.map((f, i) => (
                <AccordionItem key={f.q[0]} value={`faq-${i}`}>
                  <AccordionTrigger className="font-display text-lg md:text-xl font-light text-left hover:no-underline py-6 gap-4 cursor-pointer [&>svg]:text-gold-deep dark:[&>svg]:text-gold-soft [&>svg]:shrink-0">
                    <span className="flex items-baseline gap-4">
                      <span className="font-display text-sm text-gold/50 dark:text-gold-soft/50 tabular-nums">{String(i + 1).padStart(2, '0')}</span>
                      <span>{lang === 'bn' ? f.q[1] : f.q[0]}</span>
                    </span>
                  </AccordionTrigger>
                  <AccordionContent className="text-[15px] text-muted-foreground leading-relaxed pb-7">
                    <div className="max-w-xl">{lang === 'bn' ? f.a[1] : f.a[0]}</div>
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </Reveal>

        <Reveal delay={0.1} className="mt-20">
          <div className="border-t border-gold/30 pt-14 text-center">
            <h2 className="font-display text-3xl md:text-4xl font-light tracking-tight">
              {lang === 'bn' ? 'আরও কিছু জানতে চান?' : 'Still curious?'}
            </h2>
            <p className="mt-3 text-sm text-muted-foreground">
              {lang === 'bn' ? 'আমাদের স্টুডিও আপনার প্রশ্নের উত্তর দিতে প্রস্তুত।' : 'Our studio is one message away from an answer.'}
            </p>
            <div className="mt-7 flex justify-center">
              <ArrowLink onClick={() => navigate({ name: 'contact' })}>
                {lang === 'bn' ? 'স্টুডিওতে যোগাযোগ করুন' : 'Contact the Studio'}
              </ArrowLink>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  )
}

// ─────────────────────────── Legal (Privacy + Terms) ───────────────────────────

function LegalLayout({ title, updated, sections }: { title: string; updated: string; sections: LegalSection[] }) {
  return (
    <section className="pt-28 pb-24 md:pb-32">
      <div className="max-w-3xl mx-auto px-5 md:px-10">
        <Reveal>
          <Eyebrow>ARCHORA</Eyebrow>
          <h1 className="font-display text-4xl md:text-5xl font-light leading-[1.08] tracking-tight mt-5">{title}</h1>
          <p className="mt-5 text-[11px] uppercase tracking-[0.2em] text-muted-foreground">{updated}</p>
        </Reveal>
        <div className="mt-10 border-t border-gold/30" />
        {sections.map((s, i) => (
          <Reveal key={s.heading} delay={Math.min(i * 0.03, 0.18)} className="mt-10">
            <article>
              <div className="flex items-baseline gap-4">
                <span className="font-display text-2xl text-gold/40 tabular-nums">{String(i + 1).padStart(2, '0')}</span>
                <h2 className="font-display text-2xl font-light tracking-tight">{s.heading}</h2>
              </div>
              {s.body.map((p, j) => (
                <p key={j} className="mt-4 text-[15px] text-muted-foreground leading-relaxed">
                  {p}
                </p>
              ))}
            </article>
          </Reveal>
        ))}
      </div>
    </section>
  )
}

export function PrivacyView() {
  const t = useT()
  const lang = useApp((s) => s.lang)
  return (
    <LegalLayout
      title={t('footer.privacy')}
      updated={lang === 'bn' ? 'সর্বশেষ হালনাগাদ: জুন ২০২৪' : 'Last updated: June 2024'}
      sections={lang === 'bn' ? PRIVACY_BN : PRIVACY_EN}
    />
  )
}

export function TermsView() {
  const t = useT()
  const lang = useApp((s) => s.lang)
  return (
    <LegalLayout
      title={t('footer.terms')}
      updated={lang === 'bn' ? 'সর্বশেষ হালনাগাদ: জুন ২০২৪' : 'Last updated: June 2024'}
      sections={lang === 'bn' ? TERMS_BN : TERMS_EN}
    />
  )
}

// ─────────────────────────── QuotationTokenView ───────────────────────────

interface QuotationTokenDTO extends Omit<QuotationDTO, 'client'> {
  expired: boolean
  client: { name: string; company: string | null } | null
}

export function QuotationTokenView() {
  const t = useT()
  const lang = useApp((s) => s.lang)
  const view = useApp((s) => s.view)
  const navigate = useApp((s) => s.navigate)
  const token = view.name === 'quotation' ? view.token : undefined

  const [responded, setResponded] = useState<'ACCEPTED' | 'DECLINED' | null>(null)
  const [responding, setResponding] = useState(false)

  const { data, isLoading, isError } = useQuery<QuotationTokenDTO>({
    queryKey: ['quotation', token],
    queryFn: () => apiFetch<QuotationTokenDTO>(`/api/quotations/${token}`),
    enabled: !!token,
    retry: false,
    refetchOnWindowFocus: false,
  })

  const respond = async (response: 'ACCEPTED' | 'DECLINED') => {
    if (!token || responding) return
    setResponding(true)
    try {
      const res = await apiFetch<{ status: string; alreadyResponded?: boolean }>(`/api/quotations/${token}`, {
        method: 'POST',
        body: JSON.stringify({ response }),
      })
      setResponded(res.status === 'DECLINED' ? 'DECLINED' : 'ACCEPTED')
    } catch (err) {
      const msg = err instanceof Error ? err.message : t('common.error')
      toast.error(msg)
    } finally {
      setResponding(false)
    }
  }

  if (isLoading) {
    return (
      <section className="pt-28">
        <PageLoader label={t('common.loading')} />
      </section>
    )
  }

  if (isError || !data || !token) {
    return (
      <section className="pt-40 pb-24">
        <div className="max-w-[1440px] mx-auto px-5 md:px-10">
          <EmptyState
            icon={<ShieldAlert size={30} />}
            title={t('quote.invalidLink')}
            desc={lang === 'bn' ? 'লিংকটি যাচাই করুন অথবা সরাসরি স্টুডিওতে যোগাযোগ করুন।' : 'Please check the link or contact the studio directly.'}
          />
          <div className="flex justify-center mt-2">
            <ArrowLink onClick={() => navigate({ name: 'home' })}>{t('nav.home')}</ArrowLink>
          </div>
        </div>
      </section>
    )
  }

  const expiredFlag = data.expired === true || data.status === 'EXPIRED'
  const canRespond = !responded && !expiredFlag && (data.status === 'SENT' || data.status === 'VIEWED')

  const money = (n: number) =>
    new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: data.currency || 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    }).format(n)

  const fmtDate = (iso?: string | null) =>
    iso
      ? new Date(iso).toLocaleDateString(lang === 'bn' ? 'bn-BD' : 'en-GB', { day: 'numeric', month: 'long', year: 'numeric' })
      : '—'

  const taxAmount = data.subtotal * (data.taxRate / 100)

  return (
    <section className="pt-28 pb-24">
      {/* Security bar */}
      <div className="border-y border-border bg-sand/50 dark:bg-secondary/40 py-3">
        <p className="flex items-center justify-center gap-2 px-5 text-[10px] md:text-[11px] uppercase tracking-[0.22em] text-muted-foreground">
          <ShieldCheck size={14} className="text-gold-deep dark:text-gold-soft" />
          {t('quote.secured')}
        </p>
      </div>

      <div className="max-w-4xl mx-auto px-5 md:px-10 mt-10 md:mt-14">
        <Reveal>
          <div className="bg-card border border-border p-8 md:p-12">
            {/* Header */}
            <div className="flex flex-wrap items-start justify-between gap-6">
              <div>
                <p className="font-display text-xl tracking-[0.2em] text-foreground">ARCHORA</p>
                <p className="text-[10px] uppercase tracking-[0.25em] text-muted-foreground mt-1.5">
                  {lang === 'bn' ? 'স্থাপত্য ও ইন্টেরিয়র স্টুডিও' : 'Architecture & Interior Studio'}
                </p>
              </div>
              <div className="sm:text-right">
                <p className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">{t('quote.number')}</p>
                <p className="font-display text-lg mt-1.5">{data.quoteNumber}</p>
              </div>
            </div>

            <h1 className="font-display text-3xl md:text-4xl font-light leading-[1.12] tracking-tight mt-10">{data.title}</h1>

            {/* Prepared for / dates */}
            <div className="grid gap-8 sm:grid-cols-2 border-y border-border py-7 mt-8">
              <div>
                <p className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">{t('quote.preparedFor')}</p>
                <p className="font-display text-2xl font-light mt-2.5">{data.client?.name ?? '—'}</p>
                {data.client?.company && <p className="text-sm text-muted-foreground mt-1">{data.client.company}</p>}
              </div>
              <div className="sm:text-right">
                <p className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">{t('quote.date')}</p>
                <p className="text-sm mt-2.5">{fmtDate(data.createdAt)}</p>
                <p className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground mt-5">{t('quote.validUntil')}</p>
                <p className={cn('text-sm mt-2.5', expiredFlag && 'text-destructive')}>{fmtDate(data.validUntil)}</p>
              </div>
            </div>

            {/* Scope & timeline */}
            {(data.projectScope || data.timeline) && (
              <div className="grid gap-10 md:grid-cols-2 mt-10">
                {data.projectScope && (
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">{t('quote.scope')}</p>
                    <p className="mt-3.5 text-[15px] leading-relaxed text-foreground/85">{data.projectScope}</p>
                  </div>
                )}
                {data.timeline && (
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">{t('quote.timeline')}</p>
                    <p className="mt-3.5 text-[15px] leading-relaxed text-foreground/85">{data.timeline}</p>
                  </div>
                )}
              </div>
            )}

            {/* Items */}
            {data.items.length > 0 && (
              <div className="mt-12">
                <p className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">{t('quote.items')}</p>
                <div className="mt-5">
                  <div className="grid grid-cols-[1fr_auto] md:grid-cols-[1fr_100px_120px_130px] gap-4 pb-3 border-b border-foreground/20 dark:border-white/20 text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
                    <span>{t('quote.item')}</span>
                    <span className="hidden md:block text-right">{t('quote.qty')}</span>
                    <span className="hidden md:block text-right">{t('quote.unitPrice')}</span>
                    <span className="text-right">{t('quote.amount')}</span>
                  </div>
                  {data.items.map((it) => (
                    <div key={it.id} className="grid grid-cols-[1fr_auto] md:grid-cols-[1fr_100px_120px_130px] gap-4 items-baseline py-5 border-b border-border">
                      <div>
                        <p className="text-[15px] font-medium text-foreground">{it.description}</p>
                        {it.detail && <p className="text-sm text-muted-foreground mt-1">{it.detail}</p>}
                      </div>
                      <p className="hidden md:block text-sm tabular-nums text-right text-muted-foreground">
                        {it.quantity} {it.unit}
                      </p>
                      <p className="hidden md:block text-sm tabular-nums text-right text-muted-foreground">{money(it.unitPrice)}</p>
                      <p className="text-[15px] font-medium tabular-nums text-right">{money(it.total)}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Totals */}
            <div className="mt-10 md:w-72 md:ml-auto space-y-2.5 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">{t('quote.subtotal')}</span>
                <span className="tabular-nums">{money(data.subtotal)}</span>
              </div>
              {data.taxRate > 0 && (
                <div className="flex justify-between">
                  <span className="text-muted-foreground">
                    {t('quote.tax')} ({data.taxRate}%)
                  </span>
                  <span className="tabular-nums">{money(taxAmount)}</span>
                </div>
              )}
              {data.discount > 0 && (
                <div className="flex justify-between">
                  <span className="text-muted-foreground">{t('quote.discount')}</span>
                  <span className="tabular-nums text-destructive">-{money(data.discount)}</span>
                </div>
              )}
              <div className="flex items-baseline justify-between border-t border-gold/40 pt-4 mt-4">
                <span className="text-[11px] uppercase tracking-[0.2em] text-muted-foreground">{t('quote.total')}</span>
                <span className="font-display text-3xl font-light text-gold-deep dark:text-gold-soft tabular-nums">{money(data.total)}</span>
              </div>
              <p className="text-right text-[10px] uppercase tracking-[0.2em] text-muted-foreground">{data.currency}</p>
            </div>

            {/* Note from studio */}
            {data.noteToClient && (
              <div className="mt-12 border-l-2 border-gold bg-sand/40 dark:bg-secondary/30 p-6">
                <p className="text-[10px] uppercase tracking-[0.2em] text-gold-deep dark:text-gold-soft">{t('quote.note')}</p>
                <p className="mt-3.5 font-display text-lg font-light italic leading-relaxed text-foreground/85">{data.noteToClient}</p>
              </div>
            )}

            {/* Terms */}
            {data.terms && (
              <div className="mt-10 border-t border-border pt-8">
                <p className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">{t('quote.terms')}</p>
                <p className="mt-3.5 whitespace-pre-line text-sm leading-relaxed text-muted-foreground">{data.terms}</p>
              </div>
            )}

            {/* Response actions / banners */}
            <div className="mt-12 border-t border-border pt-10">
              {responded !== null && (
                <div className="border border-gold/50 bg-gold/10 p-6">
                  <div className="flex items-center gap-4">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-gold/60 text-gold-deep dark:text-gold-soft">
                      <Check size={18} />
                    </span>
                    <div>
                      <p className="font-display text-xl font-light">{t('quote.respondedTitle')}</p>
                      <p className="text-sm text-muted-foreground mt-1">{t('quote.respondedBody')}</p>
                    </div>
                  </div>
                </div>
              )}

              {responded === null && data.status === 'ACCEPTED' && (
                <div className="flex items-center gap-3 border border-gold/50 bg-gold/10 px-5 py-4 text-sm text-gold-deep dark:text-gold-soft">
                  <Check size={18} />
                  {t('quote.accepted')}
                </div>
              )}

              {responded === null && data.status === 'DECLINED' && (
                <div className="flex items-center gap-3 border border-border bg-muted px-5 py-4 text-sm text-muted-foreground">
                  <X size={18} />
                  {t('quote.declined')}
                </div>
              )}

              {responded === null && expiredFlag && (
                <div className="flex items-center gap-3 border border-border bg-muted px-5 py-4 text-sm text-muted-foreground">
                  <Clock size={18} />
                  {t('quote.expired')}
                </div>
              )}

              {canRespond && (
                <div className="flex flex-wrap items-center gap-4">
                  <GoldButton onClick={() => respond('ACCEPTED')} disabled={responding}>
                    {responding && <Loader2 size={15} className="animate-spin" />}
                    {t('quote.accept')}
                  </GoldButton>
                  <button
                    type="button"
                    onClick={() => respond('DECLINED')}
                    disabled={responding}
                    className="border border-charcoal/60 dark:border-gold px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.2em] transition-colors hover:bg-charcoal hover:text-ivory dark:hover:bg-gold dark:hover:text-charcoal disabled:opacity-50 cursor-pointer disabled:cursor-not-allowed"
                  >
                    {t('quote.decline')}
                  </button>
                </div>
              )}
            </div>
          </div>
        </Reveal>

        {/* Small print */}
        <p className="text-xs text-muted-foreground text-center leading-relaxed mt-8 max-w-md mx-auto">
          {lang === 'bn'
            ? 'এই লিংক ব্যক্তিগত এবং শুধু দেখার জন্য। আপনি এই প্রস্তাবনা খোলার বিষয়টি স্টুডিওকে জানানো হয়েছে।'
            : 'This link is personal and view-only. The studio has been notified when you open this proposal.'}
        </p>
      </div>
    </section>
  )
}
