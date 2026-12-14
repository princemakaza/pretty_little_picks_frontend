import Typography from "@mui/material/Typography";
import { getSettings } from "@/lib/settings";
import { SettingsForm } from "@/components/admin/SettingsForm";

export const metadata = { title: "Settings" };

export default async function SettingsPage() {
  const settings = await getSettings();
  const envSandbox = process.env.PAYFAST_SANDBOX !== "false";
  return (
    <>
      <Typography variant="h2" component="h1" sx={{ mb: 3 }}>
        Settings
      </Typography>
      <SettingsForm
        initial={settings}
        envSandbox={envSandbox}
        payfastConfigured={!!process.env.PAYFAST_MERCHANT_ID}
      />
    </>
  );
}
