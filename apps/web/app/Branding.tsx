'use client';
import {useEffect} from 'react';
export default function Branding(){useEffect(()=>{document.documentElement.style.setProperty('--brand-blue','#1B5E8A');document.documentElement.style.setProperty('--brand-blue-dark','#0D3A5C');document.documentElement.style.setProperty('--brand-green','#27A96C');document.documentElement.style.setProperty('--brand-gold','#C8860A')},[]);return null}
