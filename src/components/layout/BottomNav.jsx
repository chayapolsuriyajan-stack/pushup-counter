import { NavLink } from "react-router-dom";
import { House, Barbell, ClockCounterClockwise, GearSix } from "@phosphor-icons/react";
import s from "./BottomNav.module.css";

const TABS = [
  { to: "/", label: "Home", Icon: House, end: true },
  { to: "/workout", label: "Workout", Icon: Barbell },
  { to: "/history", label: "History", Icon: ClockCounterClockwise },
  { to: "/settings", label: "Settings", Icon: GearSix },
];

export default function BottomNav() {
  return (
    <nav className={s.nav}>
      {TABS.map(({ to, label, Icon, end }) => (
        <NavLink
          key={to}
          to={to}
          end={end}
          className={({ isActive }) => (isActive ? `${s.item} ${s.itemActive}` : s.item)}
        >
          {({ isActive }) => (
            <>
              <span className={s.iconWrap}>
                <Icon weight={isActive ? "fill" : "regular"} />
              </span>
              <span>{label}</span>
            </>
          )}
        </NavLink>
      ))}
    </nav>
  );
}
