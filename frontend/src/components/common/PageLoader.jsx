export default function PageLoader() {
  return (
    <div className="fixed inset-0 bg-dark-800 flex items-center justify-center z-50">
      <div className="flex flex-col items-center gap-6">
        <div className="relative">
          <div className="w-16 h-16 border-4 border-dark-600 border-t-primary-500 rounded-full animate-spin" />
          <div className="absolute inset-2 border-4 border-dark-600 border-b-pink-500 rounded-full animate-spin animate-reverse" />
        </div>
        <div className="text-center">
          <p className="text-xl font-display font-bold text-white">Shop<span className="text-primary-400">Wave</span></p>
          <p className="text-sm text-gray-400 mt-1">Loading...</p>
        </div>
      </div>
    </div>
  )
}
