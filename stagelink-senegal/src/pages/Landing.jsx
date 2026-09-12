import Hero from "../components/landing/Hero";
import SearchSection from "../components/landing/SearchSection";
import PopularJobs from "../components/landing/PopularJobs";
import HowItWorks from "../components/landing/HowItWorks";
import StudentsSection from "../components/landing/StudentsSection";
import CompaniesSection from "../components/landing/CompaniesSection";
import StatsSection from "../components/landing/StatsSection";

export default function Landing() {
  return (
    <>
      <Hero />
      <SearchSection />
      <PopularJobs />
      <HowItWorks />
      <StudentsSection />
      <CompaniesSection />
      <StatsSection />
    </>
  );
}
