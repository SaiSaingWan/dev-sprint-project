

export function HeroIllustration({
  shield
}) {
  return <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 right-0 hidden w-[43%] items-center justify-center overflow-hidden sm:flex">
    <svg viewBox="0 0 460 220" className="absolute h-full w-full max-w-[460px]" preserveAspectRatio="xMidYMid slice" fill="none">
      <defs><pattern id="grid-hero" width="24" height="24" patternUnits="userSpaceOnUse"><path d="M24 0H0v24" stroke="#a7b9eb" strokeOpacity=".17" /></pattern></defs>
      <path d="M42 0H460V220H0Z" fill="url(#grid-hero)" />
      {[44, 67, 90, 115].map(r => <circle key={r} cx="255" cy="110" r={r} stroke="#a9bced" strokeOpacity=".5" strokeDasharray={r === 90 ? "3 5" : undefined} />)}
      <path d="M120 110h270M255 0v220m-85-25L340 25M170 25l170 170M100 70V48h22m266 0h22v22M100 150v22h22m266 0h22v-22" stroke="#a7b9eb" strokeOpacity=".55" />
      <path d="m255 51 49 24v37c0 29-17 47-49 61-32-14-49-32-49-61V75z" fill="#263e7b" stroke="#a7b9eb" strokeWidth="1.5" />
      <circle cx="337" cy="84" r="4" fill="#F8BD43" /><circle cx="184" cy="153" r="3" fill="#abc2fb" /><circle cx="273" cy="42" r="3" fill="#abc2fb" />
      <path d="M114 24h28m-28 5h13m232 162h32m-14 5h14" stroke="#F8BD43" strokeWidth="2" strokeLinecap="round" />
    </svg>
    <span className="relative left-[5.4%] scale-[1.6]">{shield}</span>
  </div>;
}
