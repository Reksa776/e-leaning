import { withAuth } from "next-auth/middleware"

export default withAuth({
  callbacks: {
    authorized: ({ token }) => !!token, // hanya izinkan user login
  },
  pages: {
    signIn: "/signin", // arahkan ke /signin custom
  },
})

export const config = {
  matcher: ["/dashboard/:path*"], // hanya dashboard yg butuh auth
}