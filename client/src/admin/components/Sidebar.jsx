import { useRef, useState } from "react";
import { Avatar } from "./Avatar";
import { Button, Eyebrow, Icon } from "./ui";

const links = [{
  page: "dashboard",
  title: "Dashboard",
  short: "Home",
  icon: "grid"
}, {
  page: "create-scenario",
  title: "Create Scenario",
  short: "Create",
  icon: "spark"
}, {
  page: "scenarios",
  title: "Scenario Library",
  short: "Library",
  icon: "file"
}, {
  page: "students",
  title: "Student Performance",
  short: "Students",
  icon: "users"
}, {
  page: "analysis",
  title: "Analysis",
  short: "Analysis",
  icon: "chart"
}];

export function AdminLayout({
  active,
  teacher,
  shield,
  navigate,
  children
}) {
  const [override, setOverride] = useState(null);
  const compact = override ?? teacher.compact;
  const [menu, setMenu] = useState(false);
  const menuButton = useRef(null);
  const main = useRef(null);
  const select = p => {
    setMenu(false);
    navigate(p);
    requestAnimationFrame(() => main.current?.focus({
      preventScroll: true
    }));
  };
  const title = links.find(l => l.page === active)?.title ?? (active === "settings" ? "Settings" : undefined);
  function navItems(mobile) {
    return links.map(l => <button key={l.page} onClick={() => select(l.page)} title={l.title} aria-label={l.title} aria-current={active === l.page ? "page" : undefined} className={`relative flex min-h-11 w-full items-center gap-3 rounded-[10px] text-left text-sm font-semibold ${active === l.page ? "bg-[#304987] text-white before:absolute before:inset-y-2 before:left-0 before:w-[3px] before:rounded-r before:bg-mission" : "text-[#dce7ff] hover:bg-[#263d74]"} ${compact && !mobile ? "justify-center px-1" : "px-3"}`}>
      <span className={active === l.page ? "text-mission" : ""}><Icon name={l.icon} size={19} /></span><span className={compact && !mobile ? "sr-only" : ""}>{l.title}</span>
    </button>);
  }
  return <div className={`admin-theme min-h-dvh bg-paper text-command lg:grid ${compact ? "lg:grid-cols-[76px_minmax(0,1fr)]" : "lg:grid-cols-[226px_minmax(0,1fr)]"}`}>
    <aside className="sticky top-0 hidden h-dvh flex-col overflow-y-auto bg-command px-3 py-5 text-white lg:flex">
      <button aria-label="DevSprint home" onClick={() => select("dashboard")} className={`flex min-h-14 items-center gap-2.5 rounded-xl px-2 text-left ${compact ? "justify-center" : ""}`}>{shield}
        <span className={compact ? "sr-only" : ""}><strong className="block font-display text-[29px] leading-none font-bold tracking-[.06em]">DEVSPRINT</strong><span className="text-sm font-semibold text-[#bdcef3]">Teacher workspace</span></span>
      </button>
      <div className="mx-1 mt-4 border-t border-[#3b5184]" />
      <div className={`px-2 pt-5 pb-2 text-[#bdcef3] ${compact ? "sr-only" : ""}`}><Eyebrow>Workspace</Eyebrow></div>
      <nav aria-label="Desktop navigation" className={`grid gap-1 ${compact ? "mt-4" : ""}`}>{navItems(false)}</nav>
      <div className="mt-auto pt-5"><button onClick={() => select("settings")} aria-label="Open teacher settings" className={`flex min-h-14 w-full items-center gap-2 rounded-xl border border-[#435a90] bg-[#253968] p-2 text-left ${compact ? "justify-center" : ""}`}><Avatar name={teacher.name} gold /><span className={compact ? "sr-only" : "min-w-0"}><strong className="block truncate text-sm">{teacher.name || "—"}</strong><span className="block truncate text-sm text-[#dce7ff]">{teacher.role || "—"}</span></span></button></div>
    </aside>
    <div className="min-w-0">
      <header className="sticky top-0 z-20 border-b border-line bg-white">
        <div className="mx-auto flex min-h-16 max-w-[1500px] items-center gap-2.5 px-4 sm:px-7">
          <Button ref={menuButton} className="size-11 !p-0 lg:hidden" aria-expanded={menu} aria-controls="mobile-nav" aria-label={menu ? "Close navigation" : "Open navigation"} onClick={() => setMenu(v => !v)}><Icon name={menu ? "close" : "menu"} /></Button>
          <Button className="hidden size-11 !p-0 lg:inline-flex" aria-label={compact ? "Expand sidebar" : "Collapse sidebar"} aria-expanded={!compact} onClick={() => setOverride(!compact)}><Icon name="panel" size={18} /></Button>
          <div className="flex min-w-0 items-center gap-2 text-sm font-bold"><span className="hidden text-inkmuted sm:inline">Teacher workspace</span><span className="hidden text-inkmuted sm:inline"><Icon name="chevron" size={14} /></span>{title}</div>
          <div className="ml-auto flex shrink-0 items-center gap-2">
            <a href="/admin.html" aria-label="Log out and return to login preview" title="Return to login preview" className="inline-flex min-h-11 items-center gap-1.5 rounded-[10px] border border-line px-2 text-sm font-semibold text-inkmuted hover:bg-paper hover:text-command sm:px-3">
              <Icon name="logout" size={17} /><span>Log out</span>
            </a>
            <button aria-label="Teacher profile" onClick={() => select("settings")} className="grid size-11 place-items-center rounded-xl"><Avatar name={teacher.name} /></button>
          </div>
        </div>
        {menu && <nav aria-label="Mobile navigation" id="mobile-nav" onKeyDown={e => {
          if (e.key === "Escape") {
            setMenu(false);
            menuButton.current?.focus();
          }
        }} className="absolute inset-x-0 top-full grid gap-1 border-b border-royal bg-command p-3 shadow-xl lg:hidden">{navItems(true)}</nav>}
      </header>
      <main ref={main} tabIndex={-1} className="mx-auto max-w-[1500px] px-4 pt-5 pb-24 focus:outline-none sm:px-7 sm:pt-6 lg:pb-8">{children}</main>
    </div>
    <nav aria-label="Quick mobile navigation" className="fixed inset-x-0 bottom-0 z-20 grid grid-cols-5 border-t border-[#425989] bg-command px-1 pb-[max(3px,env(safe-area-inset-bottom))] text-white lg:hidden">
      {links.map(l => <button key={l.page} aria-current={active === l.page ? "page" : undefined} onClick={() => select(l.page)} className={`flex min-h-14 flex-col items-center justify-center gap-0.5 rounded-lg text-xs font-bold sm:text-sm ${active === l.page ? "bg-royal text-mission" : "text-[#dce7ff]"}`}><Icon name={l.icon} size={18} />{l.short}</button>)}
    </nav>
  </div>;
}
