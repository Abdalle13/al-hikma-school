import { NavLink } from "react-router-dom";
import { useDispatch } from "react-redux";
import {
  LayoutDashboard,
  Users,
  School,
  BookOpen,
  Briefcase,
  CalendarRange,
  ClipboardCheck,
  GraduationCap,
  Award,
  Wallet,
  CalendarClock,
  Megaphone,
  FileText,
  BarChart3,
  Settings,
  LogOut,
} from "lucide-react";
import { cn } from "../../utils/formatter.js";
import { Brand } from "../ui/Brand.jsx";
import { logout } from "../../redux/slices/authSlice.js";

// Structured navigation sections for Admin
const adminNavSections = [
  {
    title: "Overview",
    items: [
      { label: "Dashboard", icon: LayoutDashboard, to: "/admin" },
    ],
  },
  {
    title: "Management",
    items: [
      { label: "Students", icon: GraduationCap, to: "/admin/students" },
      { label: "Teachers", icon: Briefcase, to: "/admin/staff" },
      { label: "Users & Accounts", icon: Users, to: "/admin/users" },
    ],
  },
  {
    title: "Academics",
    items: [
      { label: "Subjects", icon: BookOpen, to: "/admin/subjects" },
      { label: "Classes", icon: School, to: "/admin/classes" },
      { label: "Terms", icon: CalendarRange, to: "/admin/terms" },
      { label: "Timetable", icon: CalendarClock, to: "/admin/timetable" },
    ],
  },
  {
    title: "Admissions & Exams",
    items: [
      { label: "Applications", icon: FileText, to: "/admin/applications" },
      { label: "Attendance", icon: ClipboardCheck, to: "/admin/attendance" },
      { label: "Exams", icon: Award, to: "/admin/exams" },
      { label: "Report cards", icon: GraduationCap, to: "/admin/report-cards" },
    ],
  },
  {
    title: "Finance & Admin",
    items: [
      { label: "Fees", icon: Wallet, to: "/admin/fees" },
      { label: "Announcements", icon: Megaphone, to: "/admin/announcements" },
      { label: "Reports", icon: BarChart3, to: "/admin/reports" },
      { label: "Settings", icon: Settings, to: "/admin/settings" },
    ],
  },
];

const nonAdminModules = {
  teacher: [
    { label: "Attendance", icon: ClipboardCheck, to: "/teacher/attendance" },
    { label: "Exams and marks", icon: GraduationCap, to: "/teacher/exams" },
    { label: "Timetable", icon: CalendarClock, to: "/teacher/timetable" },
    { label: "Announcements", icon: Megaphone, to: "/teacher/announcements" },
  ],
  parent: [
    { label: "Attendance", icon: ClipboardCheck },
    { label: "Report cards", icon: GraduationCap },
    { label: "Fees", icon: Wallet },
    { label: "Announcements", icon: Megaphone },
  ],
  student: [
    { label: "Timetable", icon: CalendarClock, to: "/student/timetable" },
    { label: "Grades", icon: GraduationCap, to: "/student/grades" },
    { label: "Attendance", icon: ClipboardCheck, to: "/student/attendance" },
    { label: "Fees", icon: Wallet, to: "/student/fees" },
    { label: "News", icon: Megaphone, to: "/student/news" },
  ],
};

const itemClass = ({ isActive }) =>
  cn(
    "group relative flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition-colors",
    isActive ? "bg-primary/10 text-primary font-semibold" : "text-muted hover:bg-surface-2 hover:text-fg"
  );

const activeBar = (isActive) =>
  cn(
    "absolute left-0 top-1/2 h-5 w-1 -translate-y-1/2 rounded-r-full bg-primary transition-opacity",
    isActive ? "opacity-100" : "opacity-0"
  );

export function PortalSidebar({ role = "admin", basePath = "/admin", onNavigate }) {
  const dispatch = useDispatch();

  return (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center border-b border-border px-5">
        <Brand to={basePath} />
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-4">
        {role === "admin" ? (
          adminNavSections.map((section, idx) => (
            <div key={section.title || idx} className="space-y-1">
              {section.title && (
                <p className="px-3 text-[11px] font-semibold uppercase tracking-wider text-muted/60">
                  {section.title}
                </p>
              )}
              <ul className="flex flex-col gap-0.5">
                {section.items.map((m) => {
                  const Icon = m.icon;
                  const isDashboard = m.to === basePath;
                  return (
                    <NavLink
                      key={m.label}
                      to={m.to}
                      end={isDashboard}
                      onClick={onNavigate}
                      className={itemClass}
                    >
                      {({ isActive }) => (
                        <>
                          <span className={activeBar(isActive)} aria-hidden="true" />
                          <Icon className="h-4 w-4 shrink-0" />
                          <span>{m.label}</span>
                        </>
                      )}
                    </NavLink>
                  );
                })}
              </ul>
            </div>
          ))
        ) : (
          <ul className="flex flex-col gap-0.5">
            <NavLink to={basePath} end onClick={onNavigate} className={itemClass}>
              {({ isActive }) => (
                <>
                  <span className={activeBar(isActive)} aria-hidden="true" />
                  <LayoutDashboard className="h-4 w-4 shrink-0" />
                  Dashboard
                </>
              )}
            </NavLink>
            {(nonAdminModules[role] || []).map((m) => {
              const Icon = m.icon;
              if (!m.to) {
                return (
                  <li
                    key={m.label}
                    className="flex items-center justify-between gap-3 rounded-xl px-3 py-2 text-sm text-muted/70"
                    title="Available in a later phase"
                  >
                    <span className="flex items-center gap-3">
                      <Icon className="h-4 w-4 shrink-0" />
                      {m.label}
                    </span>
                    <span className="rounded-full bg-surface-2 px-2 py-0.5 text-[10px] font-medium">soon</span>
                  </li>
                );
              }
              return (
                <NavLink key={m.label} to={m.to} onClick={onNavigate} className={itemClass}>
                  {({ isActive }) => (
                    <>
                      <span className={activeBar(isActive)} aria-hidden="true" />
                      <Icon className="h-4 w-4 shrink-0" />
                      {m.label}
                    </>
                  )}
                </NavLink>
              );
            })}
          </ul>
        )}
      </nav>

      <div className="border-t border-border p-3 space-y-2">
        <button
          type="button"
          onClick={() => dispatch(logout())}
          className="flex w-full items-center gap-3 rounded-xl bg-danger/10 px-3 py-2.5 text-sm font-semibold text-danger transition-colors hover:bg-danger/15"
        >
          <LogOut className="h-4 w-4 shrink-0" />
          Log out
        </button>
        <p className="text-center text-[11px] text-muted">
          Built by{" "}
          <a
            href="https://abdalle-portfolio.netlify.app"
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-primary hover:underline"
          >
            Abdalle Hussein
          </a>
        </p>
      </div>
    </div>
  );
}

export default PortalSidebar;
