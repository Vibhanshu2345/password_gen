"use client"
import React from 'react'
import Link from 'next/link'
import { useSession, signOut } from 'next-auth/react'

function Navbar() {
  const { data: session, status } = useSession()
  console.log("User session:", session)
  
  const handleLogout = async () => {
    await signOut({ redirect: false })
    window.location.href = '/'
  }  
  return (
    <nav className="fixed top-0 left-0 right-0 bg-black/80 backdrop-blur-xl border-b border-teal-500/5 z-50">
      <div className="max-w-[1400px] mx-auto px-6 py-4 flex justify-between items-center">
        <Link href="/" className="flex items-center gap-3 text-white no-underline">
          <div className="w-10 h-10 border border-teal-400 rounded-xl flex items-center justify-center text-teal-400 bg-teal-400/5 text-xl">
            🔒
          </div>
          <span className="text-xl font-extrabold tracking-tight">PassCracker</span>
        </Link>
        
        <div className="hidden md:flex gap-10 text-gray-400 text-sm">
          <a href="#problem" className="hover:text-teal-400 transition-colors no-underline">Problem</a>
          <a href="#objectives" className="hover:text-teal-400 transition-colors no-underline">Objectives</a>
          <a href="#architecture" className="hover:text-teal-400 transition-colors no-underline">Architecture</a>
          <a href="#methodology" className="hover:text-teal-400 transition-colors no-underline">Methodology</a>
          <a href="#team" className="hover:text-teal-400 transition-colors no-underline">Team</a>
        </div>
        
        {status === 'authenticated' ? (
          <div className="flex items-center gap-3">
            <Link href="/profile" className="bg-teal-400/10 text-teal-400 px-5 py-2.5 rounded-lg font-bold text-sm hover:bg-teal-400/20 transition-all no-underline border border-teal-400/30">
              Profile
            </Link>
            <button 
              onClick={handleLogout}
              className="bg-red-500/10 text-red-400 px-5 py-2.5 rounded-lg font-bold text-sm hover:bg-red-500/20 transition-all border border-red-400/30"
            >
              Logout
            </button>
          </div>
        ) : (
          <Link href="/sign-in" className="bg-teal-400 text-black px-7 py-2.5 rounded-lg font-bold text-sm hover:bg-teal-300 transition-all no-underline">
            Try Analyzer
          </Link>
        )}
      </div>
    </nav>
  )
}

export default Navbar