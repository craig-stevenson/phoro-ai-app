import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { ScriptService } from '@/lib/supabase/ScriptService'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

export default async function ScriptServiceTestPage() {
  const supabase = await createClient()

  const { data: userData, error: userError } = await supabase.auth.getUser()
  if (userError || !userData?.user) {
    redirect('/auth/login')
  }

  const user = userData.user

  // Test readAll function
  const { data: allScripts, error: readAllError } = await ScriptService.readAll()

  // Test readById if we have scripts
  let singleScript = null
  let readByIdError = null
  if (allScripts && allScripts.length > 0) {
    const result = await ScriptService.readById(allScripts[0].id)
    singleScript = result.data
    readByIdError = result.error
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <h1 className="text-2xl font-bold mb-6">ScriptService Test Page</h1>
      
      {/* User Info */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Current User</CardTitle>
        </CardHeader>
        <CardContent>
          <p>ID: {user.id}</p>
          <p>Email: {user.email}</p>
        </CardContent>
      </Card>

      {/* Test Create */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Test Create Function</CardTitle>
        </CardHeader>
        <CardContent>
          <form action="/scriptservice/create" method="post" className="space-y-4">
            <input type="hidden" name="user_id" value={user.id} />
            <div>
              <label className="block text-sm font-medium mb-1">Script Name:</label>
              <input 
                type="text" 
                name="name" 
                required 
                className="w-full p-2 border border-gray-300 rounded"
                placeholder="Test Script"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Content:</label>
              <textarea 
                name="content" 
                required 
                className="w-full p-2 border border-gray-300 rounded h-24"
                placeholder="This is a test script content..."
              />
            </div>
            <Button type="submit">Create Script</Button>
          </form>
        </CardContent>
      </Card>

      {/* Test ReadAll */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Test ReadAll Function</CardTitle>
        </CardHeader>
        <CardContent>
          {readAllError ? (
            <div className="text-red-600">Error: {readAllError.message}</div>
          ) : (
            <div>
              <p className="mb-2">Found {allScripts?.length || 0} scripts:</p>
              {allScripts && allScripts.length > 0 ? (
                <ul className="space-y-2">
                  {allScripts.map((script) => (
                    <li key={script.id} className="p-2 bg-gray-50 rounded">
                      <strong>{script.name}</strong> (ID: {script.id})
                      <br />
                      <span className="text-sm text-gray-600">
                        {script.content.substring(0, 100)}...
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-gray-500">No scripts found</p>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Test ReadById */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Test ReadById Function</CardTitle>
        </CardHeader>
        <CardContent>
          {allScripts && allScripts.length > 0 ? (
            readByIdError ? (
              <div className="text-red-600">Error: {readByIdError.message}</div>
            ) : singleScript ? (
              <div className="p-4 bg-gray-50 rounded">
                <h3 className="font-bold">{singleScript.name}</h3>
                <p className="text-sm text-gray-600 mb-2">ID: {singleScript.id}</p>
                <p>{singleScript.content}</p>
              </div>
            ) : (
              <p>No script data returned</p>
            )
          ) : (
            <p className="text-gray-500">No scripts available to test readById</p>
          )}
        </CardContent>
      </Card>

      {/* Test Update */}
      {allScripts && allScripts.length > 0 && (
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Test Update Function</CardTitle>
          </CardHeader>
          <CardContent>
            <form action="/scriptservice/update" method="post" className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Select Script to Update:</label>
                <select name="id" required className="w-full p-2 border border-gray-300 rounded">
                  {allScripts.map((script) => (
                    <option key={script.id} value={script.id}>
                      {script.name} (ID: {script.id})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">New Name:</label>
                <input 
                  type="text" 
                  name="name" 
                  className="w-full p-2 border border-gray-300 rounded"
                  placeholder="Updated script name"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">New Content:</label>
                <textarea 
                  name="content" 
                  className="w-full p-2 border border-gray-300 rounded h-24"
                  placeholder="Updated script content"
                />
              </div>
              <Button type="submit">Update Script</Button>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Test Delete */}
      {allScripts && allScripts.length > 0 && (
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Test Delete Function</CardTitle>
          </CardHeader>
          <CardContent>
            <form action="/scriptservice/delete" method="post" className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Select Script to Delete:</label>
                <select name="id" required className="w-full p-2 border border-gray-300 rounded">
                  {allScripts.map((script) => (
                    <option key={script.id} value={script.id}>
                      {script.name} (ID: {script.id})
                    </option>
                  ))}
                </select>
              </div>
              <Button type="submit" variant="destructive">Delete Script</Button>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Refresh Button */}
      <div className="text-center">
        <form action="/scriptservice" method="get">
          <Button type="submit" variant="outline">Refresh Page</Button>
        </form>
      </div>
    </div>
  )
}