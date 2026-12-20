'use client';
import {useEffect,useState} from 'react';
/** Read the single theme preference already maintained by the NOVA home page. */
export function useNovaTheme(){
 const [theme,setTheme]=useState<'dark'|'light'>('dark');
 useEffect(()=>{const sync=()=>{try{setTheme(localStorage.getItem('nova-theme')==='light'?'light':'dark');}catch{}};sync();window.addEventListener('storage',sync);return()=>window.removeEventListener('storage',sync);},[]);
 return theme;
}
