import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { ChevronLeft, Mail, Phone, Lock, MapPin } from "lucide-react";
import Logo from "../../components/Logo";
import Button from "../../components/Button";
import StepProgress from "../../components/StepProgress";
import { Field, Input, Select } from "../../components/Input";
import { REGIONS, STUDY_LEVELS, SECTORS } from "../../data/constants";
import { useAuth } from "../../context/AuthContext";
import { formatApiError } from "../../utils/formatApiError";

const STUDENT_STEPS = ["Profil", "Informations", "Mot de passe"];
const COMPANY_STEPS = ["Profil", "Entreprise", "Mot de passe"];

export default function Register() {
  const navigate = useNavigate();
  const { register } = useAuth();
  const [accountType, setAccountType] = useState(null);
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [student, setStudent] = useState({
    firstName: "", lastName: "", email: "", phone: "", school: "", program: "", level: "", region: "", password: "",
  });
  const [company, setCompany] = useState({
    name: "", email: "", phone: "", sector: "", location: "", description: "", password: "",
  });

  const steps = accountType === "entreprise" ? COMPANY_STEPS : STUDENT_STEPS;

  const handleFinish = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const payload =
        accountType === "entreprise"
          ? { accountType: "COMPANY", ...company }
          : { accountType: "STUDENT", ...student };
      const user = await register(payload);
      navigate(user.role === "COMPANY" ? "/dashboard/entreprise" : user.role === "ADMIN" ? "/dashboard/admin" : "/dashboard/etudiant", { replace: true });
    } catch (err) {
      setError(formatApiError(err, "Impossible de créer le compte. Réessayez."));
      setLoading(false);
    }
  };

  return (
    <div className="container-page flex min-h-[calc(100vh-4rem)] flex-col items-center justify-center py-12">
      <div className="mb-8">
        <Logo withTagline={false} />
      </div>

      <div className="w-full max-w-lg rounded-card border border-mist-200 bg-white p-6 shadow-soft sm:p-8">
        {accountType && (
          <>
            <div className="mb-7">
              <StepProgress steps={steps} current={step} />
            </div>
          </>
        )}

        {!accountType && (
          <div>
            <h1 className="text-center font-display text-2xl font-semibold text-ink-900">
              Qui êtes-vous ?
            </h1>
            <p className="mt-1.5 text-center text-sm text-ink-500">Choisissez votre profil pour commencer.</p>

            <div className="mt-7 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <button
                onClick={() => setAccountType("etudiant")}
                aria-pressed="false"
                className="flex flex-col items-center gap-3 rounded-card border border-mist-200 p-6 text-center transition-colors hover:border-primary-600 hover:bg-primary-50 focus-visible:border-primary-600"
              >
                <span className="text-3xl" aria-hidden="true">🎓</span>
                <span className="font-display text-base font-semibold text-ink-900">Étudiant</span>
                <span className="text-xs text-ink-500">Trouver un stage et développer son expérience</span>
              </button>
              <button
                onClick={() => setAccountType("entreprise")}
                aria-pressed="false"
                className="flex flex-col items-center gap-3 rounded-card border border-mist-200 p-6 text-center transition-colors hover:border-primary-600 hover:bg-primary-50 focus-visible:border-primary-600"
              >
                <span className="text-3xl" aria-hidden="true">🏢</span>
                <span className="font-display text-base font-semibold text-ink-900">Entreprise</span>
                <span className="text-xs text-ink-500">Trouver les futurs talents</span>
              </button>
            </div>
          </div>
        )}

        {accountType === "etudiant" && (
          <form onSubmit={step === 3 ? handleFinish : (e) => { e.preventDefault(); setStep(step + 1); }} className="flex flex-col gap-4">
            {error && step === 3 && (
              <div className="rounded-xl bg-danger-100 px-3.5 py-2.5 text-sm text-danger-500">{error}</div>
            )}
            {step === 1 && (
              <>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <Field label="Prénom"><Input required value={student.firstName} onChange={(e) => setStudent({ ...student, firstName: e.target.value })} /></Field>
                  <Field label="Nom"><Input required value={student.lastName} onChange={(e) => setStudent({ ...student, lastName: e.target.value })} /></Field>
                </div>
                <Field label="Email"><Input type="email" icon={Mail} required value={student.email} onChange={(e) => setStudent({ ...student, email: e.target.value })} /></Field>
                <Field label="Téléphone"><Input type="tel" icon={Phone} required value={student.phone} onChange={(e) => setStudent({ ...student, phone: e.target.value })} /></Field>
              </>
            )}
            {step === 2 && (
              <>
                <Field label="Université / École"><Input required value={student.school} onChange={(e) => setStudent({ ...student, school: e.target.value })} /></Field>
                <Field label="Filière"><Input required value={student.program} onChange={(e) => setStudent({ ...student, program: e.target.value })} /></Field>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <Field label="Niveau d'étude">
                    <Select required value={student.level} onChange={(e) => setStudent({ ...student, level: e.target.value })}>
                      <option value="">Choisir</option>
                      {STUDY_LEVELS.map((l) => <option key={l} value={l}>{l}</option>)}
                    </Select>
                  </Field>
                  <Field label="Région">
                    <Select icon={MapPin} required value={student.region} onChange={(e) => setStudent({ ...student, region: e.target.value })}>
                      <option value="">Choisir</option>
                      {REGIONS.map((r) => <option key={r} value={r}>{r}</option>)}
                    </Select>
                  </Field>
                </div>
              </>
            )}
            {step === 3 && (
              <Field label="Mot de passe" hint="8 caractères minimum">
                <Input type="password" icon={Lock} required value={student.password} onChange={(e) => setStudent({ ...student, password: e.target.value })} />
              </Field>
            )}

            <StepButtons step={step} setStep={setStep} setAccountType={setAccountType} loading={loading} isLast={step === 3} />
          </form>
        )}

        {accountType === "entreprise" && (
          <form onSubmit={step === 3 ? handleFinish : (e) => { e.preventDefault(); setStep(step + 1); }} className="flex flex-col gap-4">
            {error && step === 3 && (
              <div className="rounded-xl bg-danger-100 px-3.5 py-2.5 text-sm text-danger-500">{error}</div>
            )}
            {step === 1 && (
              <>
                <Field label="Nom de l'entreprise"><Input required value={company.name} onChange={(e) => setCompany({ ...company, name: e.target.value })} /></Field>
                <Field label="Email professionnel"><Input type="email" icon={Mail} required value={company.email} onChange={(e) => setCompany({ ...company, email: e.target.value })} /></Field>
                <Field label="Téléphone"><Input type="tel" icon={Phone} required value={company.phone} onChange={(e) => setCompany({ ...company, phone: e.target.value })} /></Field>
              </>
            )}
            {step === 2 && (
              <>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <Field label="Secteur">
                    <Select required value={company.sector} onChange={(e) => setCompany({ ...company, sector: e.target.value })}>
                      <option value="">Choisir</option>
                      {SECTORS.map((s) => <option key={s} value={s}>{s}</option>)}
                    </Select>
                  </Field>
                  <Field label="Localisation">
                    <Select icon={MapPin} required value={company.location} onChange={(e) => setCompany({ ...company, location: e.target.value })}>
                      <option value="">Choisir</option>
                      {REGIONS.map((r) => <option key={r} value={r}>{r}</option>)}
                    </Select>
                  </Field>
                </div>
                <Field label="Description">
                  <textarea
                    required
                    rows={3}
                    value={company.description}
                    onChange={(e) => setCompany({ ...company, description: e.target.value })}
                    className="w-full rounded-xl border border-mist-200 bg-white px-3.5 py-2.5 text-sm text-ink-900 outline-none focus:border-primary-600"
                    placeholder="Présentez votre entreprise en quelques phrases"
                  />
                </Field>
              </>
            )}
            {step === 3 && (
              <Field label="Mot de passe" hint="8 caractères minimum">
                <Input type="password" icon={Lock} required value={company.password} onChange={(e) => setCompany({ ...company, password: e.target.value })} />
              </Field>
            )}

            <StepButtons step={step} setStep={setStep} setAccountType={setAccountType} loading={loading} isLast={step === 3} />
          </form>
        )}
      </div>

      {!accountType && (
        <p className="mt-6 text-sm text-ink-500">
          Déjà un compte ?{" "}
          <Link to="/connexion" className="font-medium text-primary-700 hover:text-primary-900">Connexion</Link>
        </p>
      )}
    </div>
  );
}

function StepButtons({ step, setStep, setAccountType, loading, isLast }) {
  return (
    <div className="mt-2 flex items-center justify-between gap-3">
      <button
        type="button"
        onClick={() => (step === 1 ? setAccountType(null) : setStep(step - 1))}
        className="flex items-center gap-1 text-sm font-medium text-ink-500 hover:text-ink-900"
      >
        <ChevronLeft size={15} /> Retour
      </button>
      <Button type="submit" loading={loading}>
        {isLast ? "Créer mon compte" : "Continuer"}
      </Button>
    </div>
  );
}
