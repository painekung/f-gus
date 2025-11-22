import Image from "next/image";
import SearchBar from "@/components/SearchBar";
import DroneContainer from "@/components/drones/DroneContainer"


export default function Home() {
  return (
    <div className="flex h-full flex-col">
      {/* img-bg */}
      <Image src="/imgs/ด.jpg" alt="Background Image" width={1920} height={1080} className="w-full h-auto fixed -z-10 top-0 right-0 left-0" />
      <SearchBar/>
      <DroneContainer/>
  
    </div>  
  );
}
       