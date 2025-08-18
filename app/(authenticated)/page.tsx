import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'

export default async function Home() {
  const supabase = await createClient()

  const { data, error } = await supabase.auth.getUser()
  if (error || !data?.user) {
    redirect('/auth/login')
  }

  return (
    <div className="container mx-auto flex min-h-screen items-center justify-center">
      <div className="flex flex-col space-y-4">
        <div className="flex"><h1 className="text-2xl">Hello {data.user.email}</h1></div>
        <div><pre className="bg-gray-100 p-4 rounded overflow-auto">
          {JSON.stringify(data.user, null, 2)}
        </pre></div>
      </div>
    </div>
  );
}
