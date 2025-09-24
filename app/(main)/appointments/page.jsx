import { getPatientAppointments } from "@/actions/patient";
import { AppointmentCard } from "@/components/appointment-card";
import { PageHeader } from "@/components/page-header";
import { Calendar, Star } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/actions/onboarding";
import Link from "next/link";
import { Button } from "@/components/ui/button";



export default async function PatientAppointmentsPage() {
  const user = await getCurrentUser();

  if (!user || user.role !== "PATIENT") {
    redirect("/onboarding");
  }

  const { appointments, error } = await getPatientAppointments();

  return (
    <div className="container mx-auto px-4 py-8">
  <div className="flex justify-between items-center">
    {/* Left side: PageHeader with Find Doctors */}
    <PageHeader
      icon={<Calendar color="teal" />}
      title="My Appointments"
      backLink="/doctors"
      backLabel="Find Doctors"
    />

    <Link href="https://eraktkosh.com/blood-bank/">
      <Button
        variant="outline"
        className="hidden md:inline-flex items-center gap-2"
      >
        <Star className="h-4 w-4" />
        Blood Bank
      </Button>
      <Button variant="ghost" className="md:hidden w-10 h-10 p-0">
        <Calendar className="h-4 w-4" />
      </Button>
    </Link>

    {/* Right side: AI Symptoms Checker */}
    <Link href="/symptom-checker">
      <Button
        variant="outline"
        className="hidden md:inline-flex items-center gap-2"
      >
        <Star className="h-4 w-4" />
        AI-SYMPTOMS CHECKER
      </Button>
      <Button variant="ghost" className="md:hidden w-10 h-10 p-0">
        <Calendar className="h-4 w-4" />
      </Button>
    </Link>
  </div>


      <Card className="border-teal-900/20">
        <CardHeader>
          <CardTitle className="text-xl font-bold text-gray-500 flex items-center">
            <Calendar className="h-5 w-5 mr-2 text-yellow-400" />
            Your Scheduled Appointments
          </CardTitle>
        </CardHeader>
        <CardContent>
          {error ? (
            <div className="text-center py-8">
              <p className="text-red-400">Error: {error}</p>
            </div>
          ) : appointments?.length > 0 ? (
            <div className="space-y-4">
              {appointments.map((appointment) => (
                <AppointmentCard
                  key={appointment.id}
                  appointment={appointment}
                  userRole="PATIENT"
                />
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <Calendar className="h-12 w-12 mx-auto text-muted-foreground mb-3" />
              <h3 className="text-xl font-medium text-gray-500 mb-2">
                No appointments scheduled
              </h3>
              <p className="text-muted-foreground">
                You don&apos;t have any appointments scheduled yet. Browse our
                doctors and book your first consultation.
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}