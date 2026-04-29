'use client'
import React, { useEffect } from 'react'
import Link from 'next/link'

function Content() {
  useEffect(() => {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('opacity-100', 'translate-y-0')
          entry.target.classList.remove('opacity-0', 'translate-y-8')
        }
      })
    }, { threshold: 0.1 })

    document.querySelectorAll('section').forEach(section => {
      observer.observe(section)
    })

    return () => observer.disconnect()
  }, [])

  return (
    <div className="min-h-screen bg-black text-white relative overflow-hidden">
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute top-0 left-0 w-full h-full opacity-30">
          <div className="absolute top-[20%] left-[10%] w-[500px] h-[500px] bg-teal-500 rounded-full blur-[150px] opacity-20" />
          <div className="absolute bottom-[20%] right-[10%] w-[500px] h-[500px] bg-purple-500 rounded-full blur-[150px] opacity-20" />
        </div>
      </div>

      <div className="relative z-10">
        {/* Navigation */}
     

        {/* Hero Section */}
        <section className="min-h-screen flex items-center justify-center text-center px-4 pt-16">
          <div className="max-w-6xl mx-auto">
            <h1 className="text-6xl md:text-7xl lg:text-8xl font-black mb-6 leading-[0.95] tracking-tight">
              <span className="text-teal-400">Password</span>
              <br/>
              <span className="text-white">Cracking &</span>
              <br/>
              <span className="bg-gradient-to-r from-purple-400 via-blue-400 to-teal-400 bg-clip-text text-transparent">Strength Analyzer</span>
            </h1>
            
            <p className="text-lg text-gray-400 mb-10 max-w-4xl mx-auto leading-relaxed">
              A comprehensive network security project demonstrating password vulnerabilities and strengthening user authentication practices through real-time analysis
            </p>
            
            <div className="flex gap-4 justify-center mb-12">
              <Link href="/generate" className="bg-teal-400 text-black px-10 py-4 rounded-xl font-bold hover:bg-teal-300 transition-all no-underline">
                🔒 Analyze Password
              </Link>
              <Link href="#demo" className="border-2 border-purple-500 text-purple-400 px-10 py-4 rounded-xl font-bold hover:bg-purple-500/10 transition-all no-underline">
                🔐 View Demo
              </Link>
            </div>

            {/* Terminal */}
            <div className="bg-gradient-to-br from-gray-900 to-black border border-teal-500/10 rounded-2xl p-6 max-w-3xl mx-auto backdrop-blur-sm shadow-2xl">
              <div className="flex gap-2 mb-6">
                <div className="w-3 h-3 rounded-full bg-red-500" />
                <div className="w-3 h-3 rounded-full bg-yellow-500" />
                <div className="w-3 h-3 rounded-full bg-green-500" />
                <span className="ml-auto text-gray-500 text-sm font-mono">password-analyzer.exe</span>
              </div>
              <div className="text-left font-mono text-base space-y-3">
                <div>
                  <span className="text-teal-400">➜</span>{' '}
                  <span className="text-gray-500">analyzing_password</span>{' '}
                  <span className="text-gray-400">("**********")</span>
                </div>
                <div className="text-teal-400">⚡ Entropy: 45.2 bits</div>
                <div className="text-yellow-500">⚠ Estimated crack time: 3 days</div>
                <div>
                  <span className="text-teal-400">$</span>{' '}
                  <span className="animate-pulse">_</span>
                </div>
              </div>
            </div>

            <div className="mt-16 text-teal-400 text-xs uppercase tracking-widest animate-bounce">
              SCROLL TO EXPLORE ↓
            </div>
          </div>
        </section>

        {/* Problem Section */}
        <section id="problem" className="py-20 px-4 opacity-0 translate-y-8 transition-all duration-700">
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-16">
              <span className="inline-block px-4 py-1.5 border border-red-500/30 rounded-full text-red-400 text-xs font-bold uppercase tracking-wider mb-6 bg-red-500/5">
                THE CHALLENGE
              </span>
              <h2 className="text-5xl lg:text-6xl font-black mb-6 tracking-tight">
                The Problem <span className="bg-gradient-to-r from-teal-400 to-blue-500 bg-clip-text text-transparent">We're Solving</span>
              </h2>
              <p className="text-xl text-gray-400 max-w-4xl mx-auto leading-relaxed">
                Passwords protect our digital lives, yet most users choose weak, predictable combinations that hackers easily exploit using brute force and dictionary attacks.
              </p>
            </div>
            
            <div className="grid md:grid-cols-2 gap-5 max-w-6xl mx-auto">
              {[
                { 
                  icon: '⚠️', 
                  title: 'Weak Password Epidemic', 
                  desc: 'Most users choose predictable passwords like "123456" or "password" that are cracked within seconds.',
                  color: 'red',
                  num: '01'
                },
                { 
                  icon: '🔍', 
                  title: 'Limited Analysis Tools', 
                  desc: 'Current password checkers provide only basic strength ratings without showing actual vulnerability.',
                  color: 'yellow',
                  num: '02'
                },
                { 
                  icon: '📚', 
                  title: 'Lack of Education', 
                  desc: 'No proper tools demonstrate how quickly passwords can be cracked, leaving users unaware of real risks.',
                  color: 'purple',
                  num: '03'
                },
                { 
                  icon: '🚨', 
                  title: 'Rising Breach Risk', 
                  desc: 'Increased data breaches and identity theft due to poor password practices across all user demographics.',
                  color: 'teal',
                  num: '04'
                }
              ].map((item, i) => (
                <div 
                  key={i} 
                  className="relative bg-gradient-to-br from-gray-900/50 to-black/50 border border-gray-800/50 rounded-3xl p-10 hover:border-teal-500/20 hover:-translate-y-2 transition-all duration-300 group overflow-hidden"
                >
                  <div className={`w-16 h-16 rounded-2xl flex items-center justify-center text-3xl mb-6 bg-${item.color}-500/10 border border-${item.color}-500/10`}>
                    {item.icon}
                  </div>
                  <div className="absolute top-8 right-8 text-[120px] font-black text-white/[0.02] leading-none select-none">
                    {item.num}
                  </div>
                  <h3 className="text-2xl font-bold mb-4 text-white">{item.title}</h3>
                  <p className="text-gray-400 leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Objectives Section */}
        <section id="objectives" className="py-20 px-4 opacity-0 translate-y-8 transition-all duration-700">
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-16">
              <span className="inline-block px-4 py-1.5 border border-teal-500/30 rounded-full text-teal-400 text-xs font-bold uppercase tracking-wider mb-6 bg-teal-500/5">
                OUR MISSION
              </span>
              <h2 className="text-5xl lg:text-6xl font-black mb-6 tracking-tight">
                Project <span className="bg-gradient-to-r from-teal-400 to-blue-500 bg-clip-text text-transparent">Objectives</span>
              </h2>
            </div>
            
            <div className="grid md:grid-cols-3 gap-5 max-w-6xl mx-auto">
              {[
                { 
                  icon: '📊', 
                  label: 'OBJECTIVE 01',
                  title: 'Develop Password Strength Analyzer', 
                  desc: 'Test passwords against multiple security criteria and calculate estimated crack time with precision.',
                  color: 'teal',
                  num: '01'
                },
                { 
                  icon: '🔓', 
                  label: 'OBJECTIVE 02',
                  title: 'Implement Cracking Simulation', 
                  desc: 'Demonstrate dictionary attacks, brute force methods, and hybrid approaches in real-time.',
                  color: 'purple',
                  num: '02'
                },
                { 
                  icon: '💡', 
                  label: 'OBJECTIVE 03',
                  title: 'Provide Security Recommendations', 
                  desc: 'Offer actionable suggestions for creating stronger, more secure password combinations.',
                  color: 'yellow',
                  num: '03'
                }
              ].map((item, i) => (
                <div 
                  key={i} 
                  className={`relative bg-gradient-to-br from-gray-900/50 to-black/50 border-t-2 border-${item.color}-500 rounded-3xl p-10 hover:-translate-y-2 transition-all duration-300 overflow-hidden`}
                >
                  <div className={`w-16 h-16 border border-${item.color}-500 rounded-2xl flex items-center justify-center text-3xl mb-6 bg-${item.color}-500/5 text-${item.color}-400`}>
                    {item.icon}
                  </div>
                  <div className="text-xs text-gray-500 uppercase tracking-wider mb-4 font-semibold">{item.label}</div>
                  <h3 className="text-2xl font-bold mb-4 text-white">{item.title}</h3>
                  <p className="text-gray-400 leading-relaxed">{item.desc}</p>
                  <div className="absolute bottom-8 right-8 text-[150px] font-black text-white/[0.02] leading-none select-none">
                    {item.num}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Architecture Section */}
        <section id="architecture" className="py-20 px-4 opacity-0 translate-y-8 transition-all duration-700">
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-16">
              <h2 className="text-5xl lg:text-6xl font-black mb-6 tracking-tight">
                System <span className="bg-gradient-to-r from-purple-400 to-pink-500 bg-clip-text text-transparent">Architecture</span>
              </h2>
              <p className="text-xl text-gray-400 max-w-4xl mx-auto">
                A streamlined pipeline that analyzes, tests, and reports on password security in real-time.
              </p>
            </div>
            
            <div className="grid md:grid-cols-4 gap-5 max-w-6xl mx-auto relative">
              {/* Connecting arrows - hidden on mobile */}
              <div className="hidden md:block absolute top-1/2 left-[calc(25%-1.5rem)] w-12 h-0.5 bg-gradient-to-r from-teal-500 to-transparent -translate-y-1/2 z-0">
                <div className="absolute right-0 top-1/2 -translate-y-1/2 w-0 h-0 border-l-[8px] border-l-teal-500 border-y-[4px] border-y-transparent" />
              </div>
              <div className="hidden md:block absolute top-1/2 left-[calc(50%-1.5rem)] w-12 h-0.5 bg-gradient-to-r from-green-500 to-transparent -translate-y-1/2 z-0">
                <div className="absolute right-0 top-1/2 -translate-y-1/2 w-0 h-0 border-l-[8px] border-l-green-500 border-y-[4px] border-y-transparent" />
              </div>
              <div className="hidden md:block absolute top-1/2 left-[calc(75%-1.5rem)] w-12 h-0.5 bg-gradient-to-r from-purple-500 to-transparent -translate-y-1/2 z-0">
                <div className="absolute right-0 top-1/2 -translate-y-1/2 w-0 h-0 border-l-[8px] border-l-purple-500 border-y-[4px] border-y-transparent" />
              </div>
              
              {[
                { icon: '🔑', step: 'STEP 01', title: 'Password Input', desc: 'User enters password for analysis and testing', color: 'teal', iconColor: 'text-teal-400', bgColor: 'bg-teal-500/10', borderColor: 'border-teal-500' },
                { icon: '🛡️', step: 'STEP 02', title: 'Strength Analysis', desc: 'Checks complexity, entropy calculation, and crack time estimation', color: 'green', iconColor: 'text-green-400', bgColor: 'bg-green-500/10', borderColor: 'border-green-500' },
                { icon: '⚙️', step: 'STEP 03', title: 'Cracking Simulation', desc: 'Runs brute force and dictionary algorithms to demonstrate vulnerabilities', color: 'purple', iconColor: 'text-purple-400', bgColor: 'bg-purple-500/10', borderColor: 'border-purple-500' },
                { icon: '📄', step: 'STEP 04', title: 'Security Report', desc: 'Provides security score and improvement recommendations', color: 'yellow', iconColor: 'text-yellow-400', bgColor: 'bg-yellow-500/10', borderColor: 'border-yellow-500' }
              ].map((item, i) => (
                <div 
                  key={i} 
                  className="bg-gradient-to-br from-gray-900/50 to-black/50 border border-gray-800/50 rounded-3xl p-8 text-center hover:border-teal-500/20 hover:-translate-y-2 transition-all duration-300 relative z-10"
                >
                  <div className="text-xs text-gray-500 uppercase tracking-wider mb-6 font-semibold">{item.step}</div>
                  <div className={`w-24 h-24 mx-auto border ${item.borderColor} rounded-2xl flex items-center justify-center text-5xl mb-6 ${item.bgColor} ${item.iconColor}`}>
                    {item.icon}
                  </div>
                  <h3 className="text-xl font-bold mb-3 text-white">{item.title}</h3>
                  <p className="text-gray-400 text-sm leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>

            {/* System Log */}
            <div className="bg-gradient-to-br from-gray-900 to-black border border-teal-500/10 rounded-2xl p-6 mt-12 max-w-5xl mx-auto">
              <div className="flex gap-2 mb-6">
                <div className="w-3 h-3 rounded-full bg-red-500" />
                <div className="w-3 h-3 rounded-full bg-yellow-500" />
                <div className="w-3 h-3 rounded-full bg-green-500" />
                <span className="ml-auto text-gray-500 text-sm font-mono">system-architecture.log</span>
              </div>
              <div className="font-mono text-sm space-y-2">
                <div><span className="text-gray-500">[INFO]</span> <span className="text-teal-400">Password module</span> initialized</div>
                <div><span className="text-gray-500">[INFO]</span> <span className="text-green-400">Entropy calculator</span> loaded</div>
                <div><span className="text-gray-500">[INFO]</span> <span className="text-purple-400">Dictionary database</span> connected (14.3M entries)</div>
                <div><span className="text-gray-500">[INFO]</span> <span className="text-yellow-400">Report generator</span> ready</div>
                <div><span className="text-green-500">[SUCCESS]</span> All systems operational</div>
              </div>
            </div>
          </div>
        </section>

        {/* Methodology Section */}
        <section id="methodology" className="py-20 px-4 opacity-0 translate-y-8 transition-all duration-700">
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-16">
              <span className="inline-block px-4 py-1.5 border border-teal-500/30 rounded-full text-teal-400 text-xs font-bold uppercase tracking-wider mb-6 bg-teal-500/5">
                UNDER THE HOOD
              </span>
              <h2 className="text-5xl lg:text-6xl font-black mb-6 tracking-tight">
                Technical <span className="bg-gradient-to-r from-teal-400 to-green-500 bg-clip-text text-transparent">Methodology</span>
              </h2>
            </div>
            
            <div className="grid md:grid-cols-2 gap-10 max-w-6xl mx-auto">
              {/* Data & Algorithms */}
              <div>
                <h3 className="text-3xl font-bold mb-8 flex items-center gap-4">
                  <div className="w-12 h-12 rounded-2xl flex items-center justify-center text-2xl bg-teal-500/10 text-teal-400 border border-teal-500/10">
                    💾
                  </div>
                  Data & Algorithms
                </h3>
                <div className="space-y-3">
                  {[
                    { icon: '💾', text: 'RockYou wordlists for dictionary attacks' },
                    { icon: '🔢', text: 'Entropy formula for strength calculation' },
                    { icon: '⚡', text: 'Brute force combination testing' },
                    { icon: '🧩', text: 'Hybrid pattern recognition' }
                  ].map((item, i) => (
                    <div 
                      key={i}
                      className="bg-gradient-to-r from-gray-900/50 to-black/50 border border-gray-800/50 rounded-2xl p-6 flex items-center gap-5 hover:border-teal-500/20 hover:translate-x-2 transition-all duration-300"
                    >
                      <div className="w-14 h-14 rounded-xl flex items-center justify-center text-2xl bg-teal-500/10 text-teal-400 flex-shrink-0 border border-teal-500/10">
                        {item.icon}
                      </div>
                      <span className="text-white font-medium">{item.text}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Implementation */}
              <div>
                <h3 className="text-3xl font-bold mb-8 flex items-center gap-4">
                  <div className="w-12 h-12 rounded-2xl flex items-center justify-center text-2xl bg-purple-500/10 text-purple-400 border border-purple-500/10">
                    ⚙️
                  </div>
                  Implementation
                </h3>
                <div className="space-y-3">
                  {[
                    { icon: '⏱️', text: 'Time complexity evaluation' },
                    { icon: '📊', text: 'Crack speed measurement' },
                    { icon: '🖥️', text: 'User interface integration' },
                    { icon: '⚙️', text: 'Backend algorithm optimization' }
                  ].map((item, i) => (
                    <div 
                      key={i}
                      className="bg-gradient-to-r from-gray-900/50 to-black/50 border border-gray-800/50 rounded-2xl p-6 flex items-center gap-5 hover:border-purple-500/20 hover:translate-x-2 transition-all duration-300"
                    >
                      <div className="w-14 h-14 rounded-xl flex items-center justify-center text-2xl bg-purple-500/10 text-purple-400 flex-shrink-0 border border-purple-500/10">
                        {item.icon}
                      </div>
                      <span className="text-white font-medium">{item.text}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Outcomes Section */}
        <section id="outcomes" className="py-20 px-4 opacity-0 translate-y-8 transition-all duration-700">
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-16">
              <span className="inline-block px-4 py-1.5 border border-yellow-500 rounded-full text-yellow-400 text-xs font-bold uppercase tracking-wider mb-6 bg-yellow-500/5">
                RESULTS
              </span>
              <h2 className="text-5xl lg:text-6xl font-black mb-6 tracking-tight">
                Expected <span className="bg-gradient-to-r from-teal-400 to-green-500 bg-clip-text text-transparent">Outcomes</span>
              </h2>
            </div>
            
            <div className="grid md:grid-cols-3 gap-6 max-w-6xl mx-auto">
              {/* Attack Demonstration Card */}
              <div className="relative bg-gradient-to-br from-red-500 via-orange-500 to-yellow-500 rounded-[2rem] p-[1px] hover:-translate-y-2 transition-all duration-300 group">
                <div className="bg-black rounded-[2rem] p-10 text-center h-full">
                  <div className="w-28 h-28 mx-auto rounded-2xl bg-gradient-to-br from-red-500/20 via-orange-500/20 to-yellow-500/20 flex items-center justify-center text-5xl mb-6 backdrop-blur-sm">
                    👁️
                  </div>
                  <h3 className="text-2xl font-bold mb-5 text-white">Attack Demonstration</h3>
                  <p className="text-gray-300 leading-relaxed">
                    Real-time visualization of how attackers crack weak passwords using various methods and techniques.
                  </p>
                </div>
              </div>

              {/* Accurate Analysis Card */}
              <div className="relative bg-gradient-to-br from-teal-500 via-cyan-500 to-blue-500 rounded-[2rem] p-[1px] hover:-translate-y-2 transition-all duration-300 group">
                <div className="bg-black rounded-[2rem] p-10 text-center h-full">
                  <div className="w-28 h-28 mx-auto rounded-2xl bg-gradient-to-br from-teal-500/20 via-cyan-500/20 to-blue-500/20 flex items-center justify-center text-5xl mb-6 backdrop-blur-sm">
                    🎯
                  </div>
                  <h3 className="text-2xl font-bold mb-5 text-white">Accurate Analysis</h3>
                  <p className="text-gray-300 leading-relaxed">
                    Precise strength scoring with detailed recommendations for creating uncrackable password combinations.
                  </p>
                </div>
              </div>

              {/* User Awareness Card */}
              <div className="relative bg-gradient-to-br from-purple-500 via-fuchsia-500 to-pink-500 rounded-[2rem] p-[1px] hover:-translate-y-2 transition-all duration-300 group">
                <div className="bg-black rounded-[2rem] p-10 text-center h-full">
                  <div className="w-28 h-28 mx-auto rounded-3xl bg-gradient-to-br from-purple-500/20 via-fuchsia-500/20 to-pink-500/20 flex items-center justify-center text-5xl mb-6 backdrop-blur-sm">
                    🎓
                  </div>
                  <h3 className="text-2xl font-bold mb-5 text-white">User Awareness</h3>
                  <p className="text-gray-300 leading-relaxed">
                    Increased understanding of secure password practices through interactive learning and practical demonstration.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Applications Section */}
        <section id="applications" className="py-20 px-4 opacity-0 translate-y-8 transition-all duration-700">
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-16">
              <span className="inline-block px-4 py-1.5 border border-purple-500/30 rounded-full text-purple-400 text-xs font-bold uppercase tracking-wider mb-6 bg-purple-500/5">
                USE CASES
              </span>
              <h2 className="text-5xl lg:text-6xl font-black mb-6 tracking-tight">
                Real-World <span className="bg-gradient-to-r from-purple-400 to-blue-500 bg-clip-text text-transparent">Applications</span>
              </h2>
            </div>
            
            <div className="grid md:grid-cols-2 gap-5 max-w-6xl mx-auto">
              {[
                { 
                  icon: '🎓', 
                  title: 'Cybersecurity Training', 
                  desc: 'Professional development and awareness programs for security teams and IT professionals.',
                  color: 'teal'
                },
                { 
                  icon: '🏫', 
                  title: 'Educational Institutions', 
                  desc: 'Practical learning tool for computer science and cybersecurity curriculum implementation.',
                  color: 'green'
                },
                { 
                  icon: '👤', 
                  title: 'Individual Users', 
                  desc: 'Personal security checkups and password strength verification for everyday digital protection.',
                  color: 'purple'
                },
                { 
                  icon: '💼', 
                  title: 'Corporate Security', 
                  desc: 'Enterprise password policy enforcement and employee security awareness initiatives.',
                  color: 'yellow'
                }
              ].map((item, i) => (
                <div 
                  key={i} 
                  className="bg-gradient-to-br from-gray-900/50 to-black/50 border border-gray-800/50 rounded-3xl p-10 flex gap-6 hover:border-teal-500/20 hover:-translate-y-2 transition-all duration-300"
                >
                  <div className={`w-20 h-20 rounded-2xl flex items-center justify-center text-4xl flex-shrink-0 bg-${item.color}-500/10 text-${item.color}-400 border border-${item.color}-500/10`}>
                    {item.icon}
                  </div>
                  <div>
                    <h3 className="text-2xl font-bold mb-3 text-white">{item.title}</h3>
                    <p className="text-gray-400 leading-relaxed">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Impact Section */}
        <section id="impact" className="py-20 px-4 opacity-0 translate-y-8 transition-all duration-700">
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-16">
              <span className="inline-block px-4 py-1.5 border border-red-500/30 rounded-full text-red-400 text-xs font-bold uppercase tracking-wider mb-6 bg-red-500/5">
                THE REALITY
              </span>
              <h2 className="text-5xl lg:text-6xl font-black mb-6 tracking-tight">
                Securing Our <span className="bg-gradient-to-r from-teal-400 to-blue-500 bg-clip-text text-transparent">Digital Future</span>
              </h2>
              <p className="text-xl text-gray-400 max-w-4xl mx-auto leading-relaxed">
                Weak passwords remain a leading cause of data breaches worldwide. This project creates a powerful awareness tool with real-time cracking simulation, ensuring users adopt stronger authentication practices.
              </p>
            </div>
            
            <div className="grid md:grid-cols-3 gap-5 max-w-6xl mx-auto">
              {[
                { 
                  icon: '📈', 
                  number: '81%', 
                  title: 'Breach Factor', 
                  desc: 'Data breaches caused by weak passwords',
                  color: 'red'
                },
                { 
                  icon: '👥', 
                  number: '2.9B', 
                  title: 'Stolen Records', 
                  desc: 'Personal records compromised',
                  color: 'yellow'
                },
                { 
                  icon: '⏱️', 
                  number: '18s', 
                  title: 'Average Crack Time', 
                  desc: 'For common 8-character passwords',
                  color: 'teal'
                }
              ].map((item, i) => (
                <div 
                  key={i} 
                  className={`relative bg-gradient-to-br from-gray-900/50 to-black/50 border-t-2 border-${item.color}-500 rounded-3xl p-12 text-center hover:-translate-y-2 transition-all duration-300 overflow-hidden`}
                >
                  <div className={`w-20 h-20 mx-auto rounded-2xl flex items-center justify-center text-4xl mb-6 bg-${item.color}-500/10 text-${item.color}-400 border border-${item.color}-500/10`}>
                    {item.icon}
                  </div>
                  <div className={`text-7xl font-black mb-4 text-${item.color}-400`}>
                    {item.number}
                  </div>
                  <h3 className="text-2xl font-bold mb-2 text-white">{item.title}</h3>
                  <p className="text-gray-400">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Advantages Section */}
        <section id="advantages" className="py-20 px-4 opacity-0 translate-y-8 transition-all duration-700">
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-16">
              <span className="inline-block px-4 py-1.5 border border-teal-500/30 rounded-full text-teal-400 text-xs font-bold uppercase tracking-wider mb-6 bg-teal-500/5">
                WHY IT MATTERS
              </span>
              <h2 className="text-5xl lg:text-6xl font-black mb-6 tracking-tight">
                Key <span className="bg-gradient-to-r from-teal-400 to-green-500 bg-clip-text text-transparent">Advantages</span>
              </h2>
            </div>
            
            <div className="grid md:grid-cols-3 gap-5 max-w-6xl mx-auto">
              {[
                { 
                  icon: '📚', 
                  title: 'Dual Functionality', 
                  desc: 'Combines password analysis with cracking simulation in one comprehensive tool.',
                  color: 'teal'
                },
                { 
                  icon: '📖', 
                  title: 'Educational Impact', 
                  desc: 'Serves as both security tool and awareness platform for better password practices.',
                  color: 'green'
                },
                { 
                  icon: '📈', 
                  title: 'Scalable Solution', 
                  desc: 'Extensible to enterprise-level password policies and organizational security frameworks.',
                  color: 'purple'
                }
              ].map((item, i) => (
                <div 
                  key={i} 
                  className="bg-gradient-to-br from-gray-900/50 to-black/50 border border-gray-800/50 rounded-3xl p-10 text-center hover:border-teal-500/20 hover:-translate-y-2 transition-all duration-300"
                >
                  <div className={`w-24 h-24 mx-auto rounded-2xl border-2 border-${item.color}-500 flex items-center justify-center text-5xl mb-6 bg-${item.color}-500/5 text-${item.color}-400`}>
                    {item.icon}
                  </div>
                  <h3 className="text-2xl font-bold mb-4 text-white">{item.title}</h3>
                  <p className="text-gray-400 leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Team Section */}
        <section id="team" className="py-20 px-4 pb-32 opacity-0 translate-y-8 transition-all duration-700">
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-16">
              <span className="inline-block px-4 py-1.5 border border-teal-500/30 rounded-full text-teal-400 text-xs font-bold uppercase tracking-wider mb-6 bg-teal-500/5">
                THE TEAM
              </span>
              <h2 className="text-5xl lg:text-6xl font-black mb-6 tracking-tight">
                Meet Our <span className="bg-gradient-to-r from-teal-400 to-blue-500 bg-clip-text text-transparent">Team Members</span>
              </h2>
              <p className="text-xl text-gray-400">
                Supervisor: <strong className="text-teal-400">Afsaruddin Khan Sir</strong>
              </p>
            </div>
            
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-5">
              {[
                { name: 'Arun Rajput', id: '2215000358' },
                { name: 'Deepanshu', id: '2215000561' },
                { name: 'Ronit Sharma', id: '2215001496' },
                { name: 'Sakeel Khan', id: '2215001538' },
                { name: 'Sudheer Kumar', id: '2215001789' },
                { name: 'Vibhanshu', id: '2215001937' }
              ].map((member, i) => (
                <div 
                  key={i} 
                  className="bg-gradient-to-br from-gray-900/50 to-black/50 border border-gray-800/50 rounded-3xl p-8 text-center hover:border-teal-500/20 hover:-translate-y-2 transition-all duration-300"
                >
                  <div className="w-24 h-24 mx-auto border-4 border-teal-400 rounded-full flex items-center justify-center text-5xl mb-6 bg-teal-400/10 text-teal-400 relative">
                    👤
                    <div className="absolute bottom-1 right-1 w-4 h-4 bg-green-500 rounded-full border-4 border-black" />
                  </div>
                  <h3 className="text-lg font-bold mb-1 text-white">{member.name}</h3>
                  <p className="text-gray-400 text-sm">{member.id}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}

export default Content