import React from 'react'
import Image from 'next/image';
const Navbar = () => {
  return (
   <header className="bg-gradient-to-t from-transparent to-black/94 px-10 py-6 ">
      <div className="flex w-full items-center justify-between">
        {/* Logo */}
        <div className="flex items-center">
          <h1 className="text-3xl font-bold">
            <span className="text-white">DRONES</span>
            <span className="text-yellow-400">ACS</span>
          </h1>
        </div>
        
        {/* Right side: Language and Profile */}
        <div className="flex items-center gap-4">
          {/* Language selector */}
        
          
          {/* Profile image */}
          <div className="relative w-12 h-12 rounded-full overflow-hidden border-2 border-white/20 hover:border-yellow-400 transition-all cursor-pointer">
            <Image 
              src="/imgs/profile.jpg" 
              alt="Profile" 
              fill
              className="object-cover"  
            />
          </div>
        </div>
      </div>
    </header>
  ) 
}

export default Navbar