const glyph={
 compass:'<circle cx="12" cy="12" r="9"/><path d="m16.6 7.4-2.8 6.4-6.4 2.8 2.8-6.4z"/><circle cx="12" cy="12" r=".6"/>',
 book:'<path d="M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14"/>',
 catalog:'<path d="M3 4h4v16H3zm6 0h4v16H9zm6 1 3-1 4 15-3 1zM3 8h4m2 8h4"/>',
 journal:'<path d="M6 20V4a1 1 0 0 1 1-1h12v18H7zM4 7h4m-4 5h4m-4 5h4M12 3v8l2-1.5 2 1.5V3"/>',
 help:'<circle cx="12" cy="12" r="9"/><path d="M9 9c0-4 6-4 6 0 0 2-3 2-3 5M12 17v.25"/>',
 sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>',
 moon:'<path d="M20.4 14.5A9 9 0 0 1 9.5 3.6a9 9 0 1 0 10.9 10.9Z"/>',
 off:'<path d="M11 4 6 9H3v6h3l5 5zm5 5 6 6m-6 0 6-6"/>',
 sound:'<path d="M11 4 6 9H3v6h3l5 5zm4 4c2 2 2 6 0 8m3-11c4 4 4 10 0 14"/>',
 left:'<path d="m14 6-6 6 6 6"/>',right:'<path d="m10 6 6 6-6 6"/>',close:'<path d="M5 5l14 14M5 19 19 5"/>',
 check:'<path d="M4 12l5 5L20 6"/>', external:'<path d="M14 4h6v6m0-6L10 14m10 0v6H4V4h6"/>',
 diamond:'<path d="M12 2 3 12l9 10 9-10zM2 12h20M12 2v20"/>',
 location:'<path d="M19 10q0 5-7 12Q5 15 5 10a7 7 0 0 1 14 0Z"/><circle cx="12" cy="10" r="2.5"/>',
 home:'<path d="m2 11 10-8 10 8M5 9v12h5v-7h4v7h5V9"/>',
 map:'<path d="m2 6 7-3 6 3 7-3v15l-7 3-6-3-7 3zM9 3v15m6-12v15"/>',
 seal:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="6"/><path d="m12 6 2 4 4 2-4 2-2 4-2-4-4-2 4-2z"/>',
 pin:'<path d="M6 21V3h12v18l-6-5Z"/>',
 mouse:'<rect x="5" y="2" width="14" height="20" rx="7"/><path d="M12 6v4"/>',
 leaf:'<path d="M12 21v-6M5 14c-6-8 2-12 7-9 5-3 13 1 7 9-2 2-5 3-7 7-2-4-5-5-7-7zM12 7v8m0-4L9 9m3 5 4-3"/>',
 lotus:'<path d="M12 19C6 14 7 9 12 3c5 6 6 11 0 16Zm0 0C6 19 3 14 3 7q3 0 5.6 3.1M12 19c6 0 9-5 9-12q-3 0-5.6 3.1M4 12l-3-1c0 5 4 10 11 10s11-5 11-10l-3 1"/>',
 pen:'<path d="M21 3Q9 3 7 12l-1 5 5-1 5-5h-3l5-2ZM3 21l10-10"/>',
 stone:'<path d="M6 20V6l6-4 6 4v14M4 21h16M9 9h6m-6 4h6m-6 4h4"/>',
 tower:'<path d="M2 21h20M4 18h16M6 15h12M7 15a5 5 0 0 1 10 0M9 9h6m-5-3h4m-2-4v7M6 18v3m12-3v3"/>',
 scroll:'<path d="M5 19h13a2 2 0 0 0 2-2v-1H8v1c0 3-5 3-5 0V6a2 2 0 0 1 2-2h14M17 16V6c0-3 5-3 5 0v2h-5M7 8h6M7 12h6"/>',
 star:'<path d="M12 1Q13 11 23 12 13 13 12 23 11 13 1 12 11 11 12 1Z"/>'
}
export const icon=(name,size=20)=>'<svg aria-hidden="true" viewBox="0 0 24 24" height="'+size+'" width="'+size+'" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round">'+(glyph[name]||glyph.star)+'</svg>'
export const lotus='<svg class="sigil" viewBox="0 0 70 66" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linejoin="round" aria-hidden="true"><path d="M35 52Q16 32 35 7Q54 32 35 52ZM35 52Q11 48 11 16Q19 18 26 25M35 52Q59 48 59 16Q51 18 44 25M35 52Q13 60 3 30L14 34M35 52Q57 60 67 30L56 34M18 57Q35 62 52 57M27 63h16M35 42V20"/><path fill="currentColor" d="M35 1l2 2-2 2-2-2zM20 10l1 2-1 2-1-2zM50 10l1 2-1 2-1-2z"/></svg>'

