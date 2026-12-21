import { notFound } from "next/navigation";
import SunoApp from "../../components/SunoApp";
import {pages,pageMetadata} from "../../lib/seo";
export const dynamicParams = false;
export function generateStaticParams(){return pages.map(p=>({slug:p.slug}));}
export async function generateMetadata({params}:{params:Promise<{slug:string}>}){
  const {slug}=await params;const page=pages.find(p=>p.slug===slug);
  if(!page)notFound();
  return pageMetadata(page.title+" | Suno Likho",page.description,"/"+page.slug+"/",page.lang);
}
export default async function PracticePage({params}:{params:Promise<{slug:string}>}){
  const {slug}=await params;const page=pages.find(p=>p.slug===slug);
  if(!page)notFound();
  return <SunoApp landing={page}/>;
}
