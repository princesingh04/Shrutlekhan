import type { Metadata, Viewport } from "next";
import { mainTitle, mainDescription, siteUrl, pageMetadata } from "../lib/seo";
import "./globals.css";
export const metadata: Metadata = {
  ...pageMetadata(mainTitle,mainDescription,"/"),
  metadataBase:new URL(siteUrl),
  applicationName:"Suno Likho",
  icons:{icon:"/icon.svg"},
  robots:{index:true,follow:true},
};
export const viewport:Viewport={themeColor:"#f8faff",colorScheme:"light",width:"device-width",initialScale:1};
export default function RootLayout({children}:{children:React.ReactNode}){
  return <html lang="en"><body>{children}</body></html>;
}
