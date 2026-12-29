import { NavLink } from "react-router-dom";
import { useState } from "react";
import Logo from "./Logo";

export default function Sidebar({
  items,
  roleLabel,
  mobileOpen,
  onMobileClose,
  desktopPinnedOpen,
}) {
  const [hovered, setHovered] = useState(false);
  const expanded = mobileOpen || desktopPinnedOpen || hovered;

  return (
    <>
      {mobileOpen && (
        <button
          aria-label="Fermer le menu"
          onClick={onMobileClose}
          className="fixed inset-0 z-40 bg-ink-900/40 backdrop-blur-sm lg:hidden"
        />
      )}
      <aside
        id="dashboard-sidebar"
        aria-label={roleLabel}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        className={`fixed bottom-0 left-0 top-16 z-50 flex w-72 flex-col border-r border-mist-200 bg-white p-3 shadow-lift transition-[width,transform] duration-300 ease-in-out
          ${mobileOpen ? "translate-x-0" : "-translate-x-full"}
          lg:sticky lg:top-0 lg:bottom-auto lg:h-screen lg:translate-x-0 lg:shadow-none
          ${expanded ? "lg:w-64" : "lg:w-[72px]"}`}
      >
        <div className={`flex h-11 items-center ${expanded ? "justify-start px-1" : "justify-center"}`}>
          <Logo
            withTagline={expanded}
            compact={!expanded}
            onClick={onMobileClose}
          />
        </div>

        <span
          aria-hidden={!expanded}
          className={`mt-5 overflow-hidden whitespace-nowrap px-2 font-mono-tag text-[10px] uppercase tracking-widest text-ink-300 transition-all duration-200 ${
            expanded ? "max-h-6 opacity-100" : "max-h-0 opacity-0 lg:mt-0"
          }`}
        >
          {roleLabel}
        </span>

        <nav aria-label="Navigation du tableau de bord" className="mt-3 flex flex-1 flex-col gap-1 overflow-y-auto">
          {items.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={onMobileClose}
              aria-label={item.label}
              title={item.label}
              className={({ isActive }) =>
                `group relative flex h-11 shrink-0 items-center rounded-xl text-sm font-medium transition-colors ${
                  expanded ? "gap-3 px-3.5" : "justify-center px-0"
                } ${
                  isActive
                    ? "bg-primary-50 text-primary-700"
                    : "text-ink-700 hover:bg-mist"
                }`
              }
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute left-0 top-2 h-7 w-1 rounded-r-full bg-primary-600"
                    />
                  )}
                  <item.icon size={20} className="shrink-0" aria-hidden="true" />
                  <span
                    aria-hidden={!expanded}
                    className={`min-w-0 flex-1 overflow-hidden whitespace-nowrap transition-all duration-200 ${
                      expanded ? "translate-x-0 opacity-100" : "max-w-0 -translate-x-1 opacity-0"
                    }`}
                  >
                    {item.label}
                  </span>
                  {item.badge > 0 && expanded && (
                    <span className="ml-auto rounded-full bg-primary-700 px-2 text-xs font-semibold text-white">
                      {item.badge > 99 ? "99+" : item.badge}
                    </span>
                  )}
                  {item.badge > 0 && !expanded && (
                    <span
                      aria-label={`${item.badge} éléments non lus`}
                      className="absolute right-1 top-1 h-2.5 w-2.5 rounded-full border-2 border-white bg-primary-600"
                    />
                  )}
                </>
              )}
            </NavLink>
          ))}
        </nav>
      </aside>
    </>
  );
}
