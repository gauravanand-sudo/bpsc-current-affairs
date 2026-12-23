import type {MetadataRoute} from "next";
import {siteURL} from "@/traps/catalog";
export default function robots():MetadataRoute.Robots{return process.env.VERCEL_ENV==="preview"?{rules:{userAgent:"*",disallow:"/"}}:{rules:{userAgent:"*",allow:"/"},sitemap:siteURL+"/sitemap.xml"}}
