import rootPackage from "../../../package.json";
import { SITE_NAME } from "@/lib/site";

export const Footer = () => {
  const year = new Date().getFullYear();

  return (
    <footer className="text-sm text-text-muted border-t border-line py-5">
      <div className="flex flex-row flex-wrap gap-y-2 justify-between mx-auto max-w-6xl px-4">
        <div className="flex flex-row gap-x-4">
          <p>Powered by <a href="https://www.igdb.com/" target="_blank" className="font-semibold hover:text-text-primary transition">IGDB</a></p>
          <p>Made by <a href="https://michael.cafe" target="_blank" className="font-semibold hover:text-text-primary transition">Michael</a></p>
          <a href="https://github.com/mcomatas/Ditherd" target="_blank" className="hover:text-text-primary transition">Source</a>
        </div>
        <div className="flex flex-row gap-x-4">
          <p>© {year} {SITE_NAME}</p>
          <p>v{rootPackage.version}</p>
        </div>
      </div>
    </footer>
  )
}
