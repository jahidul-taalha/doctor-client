import DashboardPlaceholder from "@/components/auth/DashboardPlaceholder";

export const metadata = {
  title: "Admin Dashboard | MediBridge",
};

export default function AdminDashboardPage() {
  return (
    <DashboardPlaceholder
      role="admin"
      title="Admin Dashboard"
      description="Your admin workspace is ready. User and doctor management screens will be added in a later task."
    />
  );
}
