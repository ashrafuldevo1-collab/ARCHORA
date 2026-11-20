import { writeFile } from 'fs/promises'
import path from 'path'
import { randomBytes } from 'crypto'
import { ok, fail, guardCsrf, requireClient } from '@/lib/api-helpers'
import { db } from '@/lib/db'
import { getSession, sanitizeFileName } from '@/lib/auth'
import { rateLimit, clientIp } from '@/lib/rate-limit'

const UPLOAD_DIR = path.join(process.cwd(), 'db', 'uploads')
const ALLOWED = ['image/jpeg', 'image/png', 'image/webp', 'image/gif']
const MAX_SIZE = 5 * 1024 * 1024

export async function POST(req: Request) {
  const csrf = guardCsrf(req)
  if (csrf) return csrf

  const session = getSession(req)
  if (!session) return fail('Authentication required', 401)

  const limited = rateLimit(`upload:${clientIp(req)}`, 20, 60 * 60 * 1000)
  if (!limited.allowed) return fail('Upload limit reached, try later', 429)

  try {
    const form = await req.formData()
    const file = form.get('file')
    if (!(file instanceof File)) return fail('No file provided')
    if (!ALLOWED.includes(file.type)) return fail('Only JPG, PNG, WEBP or GIF images are allowed')
    if (file.size > MAX_SIZE) return fail('File exceeds 5MB limit')

    const ext = file.type === 'image/png' ? 'png' : file.type === 'image/webp' ? 'webp' : file.type === 'image/gif' ? 'gif' : 'jpg'
    const name = `${Date.now()}-${randomBytes(6).toString('hex')}.${ext}`
    const bytes = Buffer.from(await file.arrayBuffer())
    await writeFile(path.join(UPLOAD_DIR, name), bytes)

    const url = `/api/media/file/${name}`
    await db.mediaLibrary.upsert({
      where: { url },
      create: { url, title: sanitizeFileName(file.name), source: 'UPLOAD', folder: 'uploads' },
      update: {},
    })

    return ok({ url, name }, { status: 201 })
  } catch (e) {
    console.error(e)
    return fail('Upload failed', 500)
  }
}
