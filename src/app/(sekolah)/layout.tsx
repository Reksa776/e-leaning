import '@/app/globals.css'
import Footer from '@/components/home/footer'
import NavbarMain from '@/components/home/navbar-main'
import { ReactNode } from 'react'


export default function SekolahLayout({ children }: { children: ReactNode }) {
    return (
        <html lang="id">
            <body className="min-h-screen flex flex-col">
                <NavbarMain />
                <main className="flex-1">{children}</main>
                <Footer />
            </body>
        </html>
    )
}