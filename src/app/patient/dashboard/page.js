import DashboardPlaceholder from "@/components/auth/DashboardPlaceholder";

export const metadata = {
  title: "Patient Dashboard | MediBridge",
};

export default function PatientDashboardPage() {
  return (
    <DashboardPlaceholder
      role="patient"
      title="Patient Dashboard"
      description="Your patient workspace is ready. Appointment browsing and booking will be added in a later task."
    />
  );
}
