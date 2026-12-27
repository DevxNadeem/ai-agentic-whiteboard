import AuthShell from "@/components/custom/authsell/AuthShell";
import { SignIn } from "@clerk/nextjs";


export default function SignInPage() {
  return (
    <AuthShell title="Welcome back">
      <SignIn appearance={{ variables: { colorPrimary: '#2563eb', borderRadius: '0.75rem' } }} />
    </AuthShell>
  );
}
