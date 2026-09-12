import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search, MapPin, Briefcase } from "lucide-react";
import { REGIONS, DOMAINS, JOB_TYPES } from "../data/constants";
import { Select } from "./Input";
import Button from "./Button";

export default function SearchBar({ variant = "hero" }) {
  const navigate = useNavigate();
  const [keyword, setKeyword] = useState("");
  const [region, setRegion] = useState("");
  const [domain, setDomain] = useState("");
  const [type, setType] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (keyword) params.set("q", keyword);
    if (region) params.set("region", region);
    if (domain) params.set("domaine", domain);
    if (type) params.set("type", type);
    navigate(`/stages?${params.toString()}`);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className={`flex w-full flex-col gap-3 rounded-card border border-mist-200 bg-white p-3 shadow-lift md:flex-row md:items-center md:p-3.5 ${
        variant === "hero" ? "" : ""
      }`}
    >
      <div className="relative flex-1">
        <Search size={17} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-300" />
        <input
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
          placeholder="Rechercher un poste ou une compétence"
          className="w-full rounded-xl border-none bg-transparent py-2.5 pl-10 pr-3 text-sm text-ink-900 placeholder:text-ink-300 outline-none"
        />
      </div>

      <div className="h-px w-full bg-mist-200 md:h-8 md:w-px" />

      <div className="grid grid-cols-1 gap-2 sm:grid-cols-3 md:flex md:gap-2">
        <Select icon={MapPin} value={region} onChange={(e) => setRegion(e.target.value)} className="border-transparent bg-mist md:w-36">
          <option value="">Région</option>
          {REGIONS.map((r) => (
            <option key={r} value={r}>{r}</option>
          ))}
        </Select>
        <Select value={domain} onChange={(e) => setDomain(e.target.value)} className="border-transparent bg-mist md:w-44">
          <option value="">Domaine</option>
          {DOMAINS.map((d) => (
            <option key={d} value={d}>{d}</option>
          ))}
        </Select>
        <Select icon={Briefcase} value={type} onChange={(e) => setType(e.target.value)} className="border-transparent bg-mist md:w-44">
          <option value="">Type de stage</option>
          {JOB_TYPES.map((t) => (
            <option key={t} value={t}>{t}</option>
          ))}
        </Select>
      </div>

      <Button type="submit" size="lg" className="md:ml-1" fullWidth={false}>
        Rechercher
      </Button>
    </form>
  );
}
