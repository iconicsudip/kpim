import { CsvUploadWizard } from "@/components/dashboard/CsvUploadWizard";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

export default function NewDashboardPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">New dashboard</h1>
        <p className="text-sm text-muted-foreground">Upload a CSV and we&apos;ll build your dashboard automatically.</p>
      </div>
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Upload data</CardTitle>
          <CardDescription>.csv files up to 10MB</CardDescription>
        </CardHeader>
        <CardContent>
          <CsvUploadWizard />
        </CardContent>
      </Card>
    </div>
  );
}
