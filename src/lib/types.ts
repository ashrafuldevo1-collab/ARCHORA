// Shared TypeScript types used by frontend views

export interface ProjectImageDTO {
  id: string
  url: string
  caption?: string | null
  captionBn?: string | null
  type: string // GALLERY | RENDER | BEFORE | AFTER | CONSTRUCTION
  order: number
}

export interface ProjectDTO {
  id: string
  slug: string
  title: string
  titleBn?: string | null
  categoryId?: string | null
  category?: { id: string; slug: string; name: string; nameBn?: string | null } | null
  location?: string | null
  clientName?: string | null
  clientPrivate: boolean
  description?: string | null
  descriptionBn?: string | null
  concept?: string | null
  conceptBn?: string | null
  completionDate?: string | null
  size?: string | null
  status: string
  coverImage: string
  videoUrl?: string | null
  specs?: { label: string; value: string }[] | null
  isFeatured: boolean
  images?: ProjectImageDTO[]
}

export interface ServiceDTO {
  id: string
  slug: string
  title: string
  titleBn?: string | null
  excerpt?: string | null
  excerptBn?: string | null
  description?: string | null
  descriptionBn?: string | null
  image?: string | null
  icon?: string | null
  features?: { title: string; desc: string }[] | null
  priceFrom?: string | null
}

export interface TeamMemberDTO {
  id: string
  name: string
  nameBn?: string | null
  role: string
  roleBn?: string | null
  bio?: string | null
  bioBn?: string | null
  photo: string
  email?: string | null
  linkedin?: string | null
  instagram?: string | null
  isFeatured: boolean
}

export interface TestimonialDTO {
  id: string
  clientName: string
  clientRole?: string | null
  clientCompany?: string | null
  projectRef?: string | null
  rating: number
  quote: string
  quoteBn?: string | null
  photo?: string | null
  isFeatured?: boolean
}

export interface BlogPostDTO {
  id: string
  slug: string
  title: string
  titleBn?: string | null
  excerpt?: string | null
  excerptBn?: string | null
  content?: string | null
  contentBn?: string | null
  cover?: string | null
  author: string
  category: string
  tags?: string | null
  readMinutes: number
  publishedAt: string
}

export interface CategoryDTO {
  id: string
  slug: string
  name: string
  nameBn?: string | null
}

export interface ConsultationDTO {
  id: string
  ref: string
  name: string
  phone: string
  email: string
  projectType: string
  propertyType?: string | null
  size?: string | null
  location?: string | null
  budget?: string | null
  preferredDate?: string | null
  message?: string | null
  refImages?: string[] | null
  status: string
  adminNotes?: string | null
  assignedTo?: { id: string; name: string } | null
  appointment?: { scheduledAt: string; mode: string; meetingNote?: string | null } | null
  createdAt: string
}

export interface QuotationItemDTO {
  id: string
  description: string
  detail?: string | null
  quantity: number
  unit: string
  unitPrice: number
  total: number
  order: number
}

export interface QuotationDTO {
  id: string
  quoteNumber: string
  title: string
  client?: { id: string; name: string; email: string; company?: string | null } | null
  consultationId?: string | null
  projectId?: string | null
  project?: { title: string; slug: string; coverImage: string } | null
  projectScope?: string | null
  timeline?: string | null
  validUntil?: string | null
  subtotal: number
  taxRate: number
  discount: number
  total: number
  currency: string
  status: string
  terms?: string | null
  noteToClient?: string | null
  accessToken: string
  sentAt?: string | null
  viewedAt?: string | null
  respondedAt?: string | null
  createdAt: string
  items: QuotationItemDTO[]
}

export interface ClientProjectDTO {
  id: string
  role: string
  progress: number
  startedAt?: string | null
  dueDate?: string | null
  project: ProjectDTO
  milestones: {
    id: string
    title: string
    titleBn?: string | null
    description?: string | null
    dueDate?: string | null
    completedAt?: string | null
    status: string
    order: number
  }[]
  documents: { id: string; name: string; url: string; type: string; uploadedAt: string }[]
}

export interface ClientOverviewDTO {
  profile: {
    id: string
    name: string
    email: string
    phone?: string | null
    company?: string | null
    address?: string | null
    avatarUrl?: string | null
  }
  consultations: ConsultationDTO[]
  clientProjects: ClientProjectDTO[]
  quotations: QuotationDTO[]
  notifications: {
    id: string
    title: string
    body?: string | null
    type: string
    read: boolean
    link?: string | null
    createdAt: string
  }[]
}

export interface AdminStatsDTO {
  totalProjects: number
  activeProjects: number
  completedProjects: number
  newInquiries: number
  pendingConsultations: number
  totalClients: number
  totalQuotations: number
  acceptedQuotations: number
  pipelineValue: number
  quotationBreakdown: { status: string; count: number }[]
  recentActivity: { id: string; action: string; entity?: string | null; detail?: string | null; userEmail?: string | null; createdAt: string }[]
  consultationTrend: { month: string; count: number }[]
  newsletterSubscribers?: number
}

export interface SettingsDTO {
  heroTitle?: string
  heroSubtitle?: string
  heroImage?: string
  aboutHeadline?: string
  contactEmail?: string
  contactPhone?: string
  contactAddress?: string
  seoTitle?: string
  seoDescription?: string
  logoText?: string
  [key: string]: string | undefined
}
