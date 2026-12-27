import AuthShell from "@/components/custom/authsell/AuthShell";
import { SignUp } from "@clerk/nextjs";


export default function SignUpPage() {
  return (
    <AuthShell title="Start your first board">
      <SignUp appearance={{ variables: { colorPrimary: '#2563eb', borderRadius: '0.75rem' } }} />
    </AuthShell>
  );
}