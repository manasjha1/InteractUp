import { AuthPage } from "../components/auth/AuthPage";

export function meta() {
  return [{ title: "Sign in — InteractUp" }];
}

export default function Login() {
  return <AuthPage mode="sign-in" />;
}
