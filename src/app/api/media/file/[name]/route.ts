import { readFile } from 'fs/promises'
import path from 'path'
import { fail } from '@/lib/api-helpers'
import { getSession, verifyFileSignature } from '@/lib/auth'

const UPLOAD_DIR = path.join(process.cwd(), 'db', 'uploads')

const MIME: Record<string, string> = {
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
  gif: 'image/gif',
  pdf: 'application/pdf',
}

// Uploaded files are private by default:
// accessible with a valid session OR a signed temporary URL (?exp=&sig=)
export async function GET(
  req: Request,
  { params }: { params: Promise<{ name: string }> }
) {
  const { name } = await params
  const safeName = path.basename(name) // prevents path traversal
  const ext = safeName.split('.').pop()?.toLowerCase() || ''
  if (!MIME[ext]) return fail('Unsupported file type', 400)

  const url = new URL(req.url)
  const exp = url.searchParams.get('exp')
  const sig = url.searchParams.get('sig')

  let authorized = false
  if (exp && sig) {
    authorized = verifyFileSignature(safeName, exp, sig)
  } else {
    authorized = !!getSession(req)
  }
  if (!authorized) return fail('Not authorized to access this file', 403)

  try {
    const buffer = await readFile(path.join(UPLOAD_DIR, safeName))
    return new Response(new Uint8Array(buffer), {
      headers: {
        'Content-Type': MIME[ext],
        'Cache-Control': 'private, max-age=3600',
        'X-Content-Type-Options': 'nosniff',
      },
    })
  } catch {
    return fail('File not found', 404)
  }
}
