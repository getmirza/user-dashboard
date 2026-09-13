import { redirect } from 'next/navigation';

// Redirect /dashboard/design → /brand (brand kit is now public)
export default function Page() {
  redirect('/brand');
}
