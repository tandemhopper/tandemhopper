'use client'
import {useEffect,useRef} from 'react'

export default function ReportViewCounter({slug}){
  const counted=useRef(null)
  useEffect(()=>{
    if(!slug||navigator.globalPrivacyControl||navigator.doNotTrack==='1'||window.doNotTrack==='1')return
    let timer
    function schedule(){
      clearTimeout(timer)
      if(document.hidden||counted.current===slug)return
      timer=setTimeout(()=>{
        if(document.hidden||counted.current===slug)return
        counted.current=slug
        fetch('/api/report-view',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({slug}),credentials:'omit',keepalive:true}).catch(()=>{})
      },2000)
    }
    schedule()
    document.addEventListener('visibilitychange',schedule)
    return ()=>{clearTimeout(timer);document.removeEventListener('visibilitychange',schedule)}
  },[slug])
  return null
}
