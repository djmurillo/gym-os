import { ResetPasswordForm } from "@/components/auth/reset-password-form";

export const metadata = {
  title: "Set New Password — GymFlow",
};

export default function ResetPasswordPage() {
  return (
    <div className="flex min-h-dvh items-center justify-center px-4">
      <ResetPasswordForm />
    </div>
  );
}
