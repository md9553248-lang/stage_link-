import { useState, useEffect } from "react";
import { Select, Field } from "./Input";
import * as domainService from "../services/domainService";
import { DOMAINS } from "../data/constants";

export default function DomainSpecializationPicker({
  domainValue = "", // Can be domainId or domainName
  specializationValue = "", // Can be specializationId or specializationName
  onChange,
  required = false,
  labelDomain = "Domaine d'activité",
  labelSpecialization = "Spécialité / Filière",
  allowEmptySpecialization = true,
  className = "",
  mode = "name", // 'name' (passes domain/spec names) or 'id' (passes UUIDs)
}) {
  const [domains, setDomains] = useState([]);
  const [specializations, setSpecializations] = useState([]);
  const [loadingDomains, setLoadingDomains] = useState(true);
  const [loadingSpecs, setLoadingSpecs] = useState(false);

  useEffect(() => {
    let isMounted = true;
    domainService
      .getDomains()
      .then((data) => {
        if (isMounted) {
          setDomains(data || []);
          setLoadingDomains(false);
        }
      })
      .catch(() => {
        if (isMounted) {
          // Fallback to static list from constants
          setDomains(DOMAINS.map((name, idx) => ({ id: `dom-${idx}`, name, slug: name })));
          setLoadingDomains(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, []);

  // Find current domain object
  const currentDomainObj = domains.find(
    (d) => d.id === domainValue || d.name === domainValue || d.slug === domainValue
  );
  const currentDomainId = currentDomainObj?.id;

  useEffect(() => {
    if (!currentDomainId || currentDomainId.startsWith("dom-")) {
      setSpecializations([]);
      return;
    }

    let isMounted = true;
    setLoadingSpecs(true);
    domainService
      .getDomainSpecializations(currentDomainId)
      .then((specs) => {
        if (isMounted) {
          setSpecializations(specs || []);
          setLoadingSpecs(false);
        }
      })
      .catch(() => {
        if (isMounted) {
          setSpecializations([]);
          setLoadingSpecs(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [currentDomainId]);

  const handleDomainChange = (e) => {
    const val = e.target.value;
    const selected = domains.find((d) => (mode === "id" ? d.id === val : d.name === val));
    onChange({
      domainId: selected?.id || "",
      domainName: selected?.name || "",
      specializationId: "",
      specializationName: "",
    });
  };

  const handleSpecializationChange = (e) => {
    const val = e.target.value;
    const selectedSpec = specializations.find((s) =>
      mode === "id" ? s.id === val : s.name === val
    );
    onChange({
      domainId: currentDomainObj?.id || "",
      domainName: currentDomainObj?.name || "",
      specializationId: selectedSpec?.id || "",
      specializationName: selectedSpec?.name || "",
    });
  };

  const domainSelectedVal =
    mode === "id"
      ? currentDomainObj?.id || ""
      : currentDomainObj?.name || domainValue || "";

  const specSelectedVal =
    mode === "id"
      ? specializations.find((s) => s.id === specializationValue || s.name === specializationValue)?.id || ""
      : specializations.find((s) => s.id === specializationValue || s.name === specializationValue)?.name || specializationValue || "";

  return (
    <div className={`grid grid-cols-1 gap-4 sm:grid-cols-2 ${className}`}>
      <Field label={labelDomain}>
        <Select
          required={required}
          value={domainSelectedVal}
          onChange={handleDomainChange}
          disabled={loadingDomains}
        >
          <option value="">{loadingDomains ? "Chargement des domaines..." : "Sélectionner un domaine"}</option>
          {domains.map((d) => (
            <option key={d.id} value={mode === "id" ? d.id : d.name}>
              {d.icon ? `${d.icon} ` : ""}{d.name}
            </option>
          ))}
        </Select>
      </Field>

      <Field
        label={labelSpecialization}
        hint={allowEmptySpecialization ? "Facultatif" : undefined}
      >
        <Select
          required={required && !allowEmptySpecialization}
          value={specSelectedVal}
          onChange={handleSpecializationChange}
          disabled={!currentDomainObj || loadingSpecs || specializations.length === 0}
        >
          <option value="">
            {!currentDomainObj
              ? "Choisissez d'abord un domaine"
              : loadingSpecs
              ? "Chargement des spécialités..."
              : specializations.length === 0
              ? "Aucune spécialité prédéfinie"
              : "Sélectionner une spécialité"}
          </option>
          {specializations.map((s) => (
            <option key={s.id} value={mode === "id" ? s.id : s.name}>
              {s.name}
            </option>
          ))}
        </Select>
      </Field>
    </div>
  );
}

