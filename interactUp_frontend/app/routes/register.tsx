import { AuthPage } from "../components/auth/AuthPage";

export function meta() {
  return [{ title: "Create account — InteractUp" }];
}

export default function Register() {
  return <AuthPage mode="sign-up" />;
}
