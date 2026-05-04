export default function Footer() {
  return (
    <footer className="bg-gray-900 text-white py-8 mt-auto">
      <div className="max-w-7xl mx-auto px-4 text-center">
        <h3 className="text-xl font-bold text-primary-500 mb-2">Food Rush Barabanki</h3>
        <p className="text-gray-400 text-sm mb-4">Delivering happiness, one meal at a time.</p>
        <p className="text-gray-500 text-xs">Built by Talib Ali © {new Date().getFullYear()}</p>
      </div>
    </footer>
  );
}
