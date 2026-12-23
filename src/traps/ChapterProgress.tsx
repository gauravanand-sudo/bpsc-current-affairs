"use client";
import {useState,useEffect} from "react";
import {readStudy,EMPTY} from "./study-store";
export default function ChapterProgress({ids}:{ids:string[]}){const [study,setStudy]=useState(EMPTY);useEffect(()=>{const update=()=>setStudy(readStudy());update();window.addEventListener("storage",update);window.addEventListener("pageshow",update);return()=>{window.removeEventListener("storage",update);window.removeEventListener("pageshow",update)}},[]);return <>{ids.filter(id=>study.results[id]).length}/{ids.length} attempted</>}
