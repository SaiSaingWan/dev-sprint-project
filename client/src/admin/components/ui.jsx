import { useEffect, useRef } from "react";
const paths = {
  grid: "M3 3h7v7H3zm11 0h7v7h-7zM3 14h7v7H3zm11 0h7v7h-7z",
  file: "M6 3h8l4 4v14H6zM14 3v5h4M9 12h6m-6 4h6",
  users: "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2m20 0v-2a4 4 0 0 0-3-4M13 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0zM17 3a4 4 0 0 1 0 8",
  spark: "M12 2l2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5zM20 2v4M18 4h4",
  check: "m4 12 5 5L20 6",
  arrow: "M4 12h15m-6-6 6 6-6 6",
  back: "M20 12H5m6 6-6-6 6-6",
  chevron: "m9 6 6 6-6 6",
  plus: "M12 5v14M5 12h14",
  clock: "M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0zM12 6v6l4 2",
  chart: "M3 3v18h18M8 16v-4m5 4V7m5 9V4",
  settings: "M4 7h16M4 17h16M8 4v6m8 4v6",
  search: "M16 10a6 6 0 1 1-12 0 6 6 0 0 1 12 0zm-2 4 6 6",
  close: "m6 6 12 12M18 6 6 18",
  upload: "M8 13l6-6a3 3 0 0 1 4 4l-8 8a5 5 0 0 1-7-7l8-8",
  eye: "M2 12s4-7 10-7 10 7 10 7-4 7-10 7-10-7-10-7zm13 0a3 3 0 1 1-6 0 3 3 0 0 1 6 0z",
  menu: "M4 6h16M4 12h16M4 18h16",
  target: "M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0zm-5 0a5 5 0 1 1-10 0 5 5 0 0 1 10 0zm-5 0h.01",
  calendar: "M4 6h16v15H4zM8 3v6m8-6v6M4 11h16",
  flag: "M5 21V4m0 1c4-4 10 4 14 0v10c-4 4-10-4-14 0",
  refresh: "M20 8a8 8 0 1 0 .5 7M20 3v5h-5",
  panel: "M3 5h18v14H3zm6 0v14m7-10-3 3 3 3",
  logout: "M10 17l5-5-5-5M15 12H3m9-9h7a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-7"
};
export function Icon({
  name,
  size = 20
}) {
  return <svg aria-hidden="true" className="shrink-0" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d={paths[name]} /></svg>;
}
export const field = "min-h-11 w-full min-w-0 rounded-[10px] border border-[#becbea] bg-white px-3 py-2.5 text-sm text-command placeholder:text-inkmuted";
export function Field({
  label,
  children
}) {
  return <label className="grid min-w-0 gap-1.5 text-sm font-semibold">{label}{children}</label>;
}
export function Button({
  tone = "plain",
  className = "",
  ...props
}) {
  return <button type="button" className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-[10px] border px-3.5 text-sm font-bold motion-safe:transition-colors disabled:opacity-55 ${{
    plain: "border-[#c9d6ee] bg-white text-command hover:bg-ice",
    navy: "border-transparent bg-command text-white hover:bg-royal",
    gold: "border-transparent bg-mission text-command hover:bg-[#ffd06b]",
    danger: "border-transparent bg-[#9f3143] text-white hover:bg-[#822638]"
  }[tone]} ${className}`} {...props} />;
}
export function Card({
  children,
  className = ""
}) {
  return <section className={`min-w-0 rounded-2xl border border-line bg-white shadow-[0_2px_6px_#19295709] ${className}`}>{children}</section>;
}
export function Tag({
  children,
  variant = "blue"
}) {
  return <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold ${{
    blue: "bg-[#e7eefc] text-royal",
    green: "bg-[#e2efe8] text-[#245940]",
    gold: "bg-[#fff0cc] text-[#745013]",
    red: "bg-[#fbe7ea] text-[#8f3042]"
  }[variant]}`}>{children}</span>;
}
export function Eyebrow({
  children
}) {
  return <p className="text-sm font-bold tracking-[.13em] uppercase">{children}</p>;
}
export function Heading({
  label,
  title,
  description,
  action
}) {
  return <header className="mb-5 flex flex-wrap items-end justify-between gap-3"><div><div className="text-royal"><Eyebrow>{label}</Eyebrow></div><h1 className="mt-1 font-display text-4xl/none font-bold sm:text-5xl/none">{title}</h1>{description && <p className="mt-2 text-[15px] text-inkmuted">{description}</p>}</div>{action}</header>;
}
export function Empty({
  title,
  children
}) {
  return <div className="p-6 text-center sm:p-10"><div className="mx-auto mb-2.5 grid size-11 place-items-center rounded-xl bg-ice text-royal"><Icon name="file" /></div><h3 className="font-display text-2xl font-bold">{title}</h3><div className="mt-1 text-sm text-inkmuted">{children}</div></div>;
}
export function Modal({
  title,
  children,
  close,
  wide = false
}) {
  const ref = useRef(null);
  useEffect(() => {
    const node = ref.current;
    const opener = document.activeElement;
    node?.showModal();
    return () => {
      node?.close();
      if (opener?.isConnected) opener.focus();
    };
  }, []);
  return <dialog ref={ref} aria-label={title} onCancel={e => {
    e.preventDefault();
    close();
  }} onClick={e => {
    if (e.target === ref.current) close();
  }} className={`m-auto max-h-[90dvh] w-[calc(100%-2rem)] overflow-auto rounded-2xl border border-line bg-white text-command shadow-2xl backdrop:bg-command/65 ${wide ? "max-w-3xl" : "max-w-lg"}`}>
    <div className="p-4 sm:p-6"><div className="mb-4 flex items-center justify-between gap-2"><h2 className="font-display text-3xl font-bold">{title}</h2><Button aria-label="Close dialog" onClick={close} className="size-11 shrink-0 !p-0"><Icon name="close" /></Button></div>{children}</div>
  </dialog>;
}
