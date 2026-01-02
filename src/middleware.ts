import { clerkMiddleware, createRouteMatcher } from '@clerk/nextjs/server'
import { NextRequest, NextResponse } from 'next/server'

const isPublicRoute = createRouteMatcher([
  '/',
  '/sign-in(.*)',
  '/sign-up(.*)', 
  '/api/webhook(.*)',
  '/api/share(.*)',
  '/onboarding(.*)',
  '/share(.*)',
]);

export default clerkMiddleware(async (auth, req: NextRequest) => {
  const { userId } = await auth()

  // Si la ruta es pÃºblica, deja pasar
  if (isPublicRoute(req)) {
    return NextResponse.next()
  }

  // Si la ruta es privada y no hay usuario, puedes devolver 401 o dejar que Clerk maneje el acceso
  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  // Si hay usuario y la ruta es privada, deja pasar
  return NextResponse.next()
})

export const config = {
  matcher: [
    '/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)',
    '/(api|trpc)(.*)',
  ],
}

