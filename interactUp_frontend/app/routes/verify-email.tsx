import { VerificationPage } from "../components/auth/VerificationPage";

export function meta() {
  return [{ title: "Verify your email — InteractUp" }];
}

export default function VerifyEmail() {
  return <VerificationPage />;
}
