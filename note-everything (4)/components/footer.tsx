export function Footer() {
  const currentYear = new Date().getFullYear()

  return (
    <footer className="bg-[var(--card)] border-t border-[var(--border)] mt-16 py-8 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          <div>
            <h3 className="font-semibold text-[var(--foreground)] mb-4">About WAEC</h3>
            <p className="text-sm text-[var(--foreground)]/70">
              Check your WAEC exam results instantly with our secure voucher system.
            </p>
          </div>
          <div>
            <h3 className="font-semibold text-[var(--foreground)] mb-4">Quick Links</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <a href="#" className="text-[var(--foreground)]/70 hover:text-[var(--primary)]">
                  Home
                </a>
              </li>
              <li>
                <a href="#" className="text-[var(--foreground)]/70 hover:text-[var(--primary)]">
                  About Us
                </a>
              </li>
              <li>
                <a href="#" className="text-[var(--foreground)]/70 hover:text-[var(--primary)]">
                  Contact
                </a>
              </li>
            </ul>
          </div>
          <div>
            <h3 className="font-semibold text-[var(--foreground)] mb-4">Support</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <a href="#" className="text-[var(--foreground)]/70 hover:text-[var(--primary)]">
                  FAQ
                </a>
              </li>
              <li>
                <a href="#" className="text-[var(--foreground)]/70 hover:text-[var(--primary)]">
                  Help Center
                </a>
              </li>
              <li>
                <a href="#" className="text-[var(--foreground)]/70 hover:text-[var(--primary)]">
                  Privacy Policy
                </a>
              </li>
            </ul>
          </div>
          <div>
            <h3 className="font-semibold text-[var(--foreground)] mb-4">Contact</h3>
            <p className="text-sm text-[var(--foreground)]/70 mb-2">Email: mystery4ntim@gmail.com</p>
            <p className="text-sm text-[var(--foreground)]/70">Phone: +233 593 388 472</p>
          </div>
        </div>

        <div className="border-t border-[var(--border)] pt-8">
          <div className="flex flex-col md:flex-row justify-between items-center text-sm text-[var(--foreground)]/70">
            <p>&copy; {currentYear} WAEC Results Checker. All rights reserved.</p>
            <div className="flex gap-4 mt-4 md:mt-0">
              <a href="#" className="hover:text-[var(--primary)]">
                Terms of Service
              </a>
              <a href="#" className="hover:text-[var(--primary)]">
                Privacy Policy
              </a>
              <a href="#" className="hover:text-[var(--primary)]">
                Cookie Policy
              </a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}
