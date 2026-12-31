const SHAPES = {
  pin: <><path d="M12 21s7-6.200 7-11.500a7 7 0 0 0-14 0C5 14.800 12 21 12 21z"/><circle cx="12" cy="9.500" r="2.500"/></>,
  clock: <><circle cx="12" cy="12" r="8.500"/><path d="M12 7v5l3.500 2"/></>,
  phone: <><path d="M5 4h4l1.500 4.500-2 1.500a11 11 0 0 0 5.500 5.500l1.500-2L20 15v4a1.500 1.500 0 0 1-1.500 1.500C10.500 20.500 3.500 13.500 3.500 5.500A1.500 1.500 0 0 1 5 4z"/></>,
  search: <><circle cx="11" cy="11" r="6.500"/><path d="M16 16l4.500 4.500"/></>,
  heart: <><path d="M12 20s-7.500-4.600-7.500-10.200A4.300 4.300 0 0 1 12 7.200a4.300 4.300 0 0 1 7.500 2.600C19.500 15.400 12 20 12 20z"/></>,
  menu: <><path d="M3 6h18M3 12h18M3 18h18"/></>,
  ruler: <><path d="M3 8h18v8H3zM7 8v3M11 8v4M15 8v3M19 8v4"/></>,
  truck: <><path d="M2 6h12v11H2zM14 10h4l4 4v3h-8z"/><circle cx="6.500" cy="18" r="2"/><circle cx="17.500" cy="18" r="2"/></>,
  factory: <><path d="M3 20V9l6 4V9l6 4V4h6v16zM7 16h2M12 16h2M17 16h1"/></>,
  badge: <><circle cx="12" cy="9" r="6"/><path d="M8.500 14L7 21l5-2.500L17 21l-1.500-7"/></>,
  mail: <><path d="M3 6h18v12H3z"/><path d="M3.5 6.500l8.500 7 8.500-7"/></>,
  user: <><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.500 3.500-7 8-7s8 2.500 8 7"/></>,
  prev: <><path d="M15 5l-7 7 7 7"/></>,
  next: <><path d="M9 5l7 7-7 7"/></>,
};

export default function Icon({ name }) {
  return <svg className="i" viewBox="0 0 24 24" aria-hidden="true">{SHAPES[name]}</svg>;
}
