import DashboardPlaceholder from "@/components/auth/DashboardPlaceholder";

export const metadata = {
  title: "Doctor Dashboard | MediBridge",
};

export default function DoctorDashboardPage() {
  return (
    <DashboardPlaceholder
      role="doctor"
      title="Doctor Dashboard"
      description="Your doctor workspace is ready. Profile management and appointment tools will be added in a later task."
    />
  );
}
