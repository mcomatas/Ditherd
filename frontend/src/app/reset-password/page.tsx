import ResetPasswordForm from "@/components/resetpasswordform";
import type { Metadata } from "next";

type ResetPasswordPageProps = {
  searchParams: Promise<{ token?: string }>;
};

export const metadata: Metadata = { title: "Choose a new password" };

export default async function ResetPasswordPage({ searchParams }: ResetPasswordPageProps) {
  const { token } = await searchParams;

  return (
    <div className="max-w-sm mx-auto px-4 py-16">
      <h1 className="font-heading text-3xl font-medium mb-6">Choose a new password</h1>
      {token ? (
        <ResetPasswordForm token={token} />
      ) : (
        <p className="text-text-primary/60">This reset link is invalid.</p>
      )}
    </div>
  );
}
