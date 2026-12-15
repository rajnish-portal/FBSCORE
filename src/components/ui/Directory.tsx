import { ArrowUpRight, ChevronDown, Search } from "lucide-react";
import type { ReactNode } from "react";
import Link from "./Link";
import { Media } from "../home/Media";
import { EmptyState } from "./States";

export function Banner({
  title,
  subtitle,
  children,
  photo = false,
}: {
  title: string;
  subtitle?: string;
  children?: ReactNode;
  photo?: boolean;
}) {
  return (
    <header className="page-hero">
      {photo && (
        <span
          className="banner-photo"
          aria-hidden
          style={{
            backgroundImage: 'url("' + (process.env.NEXT_PUBLIC_PAGES_PATH ?? "") + '/football.webp")',
          }}
        />
      )}
      <div>
        <h1>{title}</h1>
        {subtitle && <p>{subtitle}</p>}
      </div>
      {children}
    </header>
  );
}

export function Spotlight({
  href,
  name,
  src,
  caption,
  player = false,
}: {
  href: string;
  name: string;
  src: string | null;
  caption: string;
  player?: boolean;
}) {
  return (
    <Link className="spotlight" href={href}>
      <Media src={src} type={player ? "player" : "team"} />
      <div>
        <small>{caption}</small>
        <strong>{name}</strong>
      </div>
      <ArrowUpRight size={18} />
    </Link>
  );
}

export function SearchField({
  name,
  value,
  onChange,
}: {
  name: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <label className="search-field">
      <Search size={18} />
      <input
        type="search"
        aria-label={"Search " + name}
        placeholder={"Search " + name.toLowerCase()}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </label>
  );
}
export function Picker({
  label,
  value,
  onChange,
  items,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  items: { id: string; name: string }[];
  placeholder?: string;
}) {
  return (
    <label className="picker">
      <select aria-label={label} value={value} onChange={(e) => onChange(e.target.value)}>
        {placeholder && <option value="">{placeholder}</option>}
        {items.map((item) => (
          <option key={item.id} value={item.id}>
            {item.name}
          </option>
        ))}
      </select>
      <ChevronDown size={16} />
    </label>
  );
}

export function Pills({
  items,
  value,
  onChange,
  label,
}: {
  items: string[];
  value: string;
  onChange: (v: string) => void;
  label: string;
}) {
  return (
    <div role="group" aria-label={label} className="filter-pills">
      {items.map((item) => (
        <button key={item} aria-pressed={value === item} onClick={() => onChange(item)}>
          {item}
        </button>
      ))}
    </div>
  );
}
export function None({ name }: { name: string }) {
  return (
    <EmptyState
      title={"No " + name + " found"}
      description="Try another filter or search term. Coverage varies by competition."
    />
  );
}
export function Metrics({ values }: { values: Record<string, number | null> }) {
  return (
    <dl className="metric-grid">
      {Object.entries(values).map(
        ([k, v]) =>
          v != null && (
            <div key={k}>
              <dt>{k}</dt>
              <dd>{v}</dd>
            </div>
          ),
      )}
    </dl>
  );
}
export const options = (names: string[]) =>
  [...new Set(names.filter(Boolean))].sort().map((name) => ({ name, id: name }));
export const includes = (value: string, query: string) =>
  value.toLowerCase().includes(query.trim().toLowerCase());
