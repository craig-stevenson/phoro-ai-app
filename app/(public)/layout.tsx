export default function PublicLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8">
      {/* Branding Header */}
      <div className="mx-auto w-full max-w-sm md:max-w-md lg:max-w-lg">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Phoro AI
          </h1>
          <p className="text-sm text-gray-600">
            Scripts Management Platform
          </p>
        </div>
      </div>

      {/* Main Content */}
      <div className="mt-8 mx-auto w-full max-w-sm md:max-w-md lg:max-w-lg">
        <div className="bg-white py-8 px-4 sm:px-6 lg:px-8 shadow rounded-lg">
          {children}
        </div>
      </div>

      {/* Footer */}
      <div className="mt-8 text-center text-xs text-gray-500">
        © 2024 Phoro AI. All rights reserved.
      </div>
    </div>
  );
}