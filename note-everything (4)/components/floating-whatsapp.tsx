'use client'

export function FloatingWhatsApp() {
  const phoneNumber = '+233593388472'
  const message = 'Hello! I need help with WAEC vouchers.'

  const handleWhatsAppClick = () => {
    const encodedMessage = encodeURIComponent(message)
    const whatsappUrl = `https://wa.me/${phoneNumber.replace(/\D/g, '')}?text=${encodedMessage}`
    window.open(whatsappUrl, '_blank')
  }

  return (
    <div className="fixed bottom-6 right-6 z-50">
      <button
        onClick={handleWhatsAppClick}
        className="group flex items-center gap-3 bg-[#25D366] hover:bg-[#20ba5a] text-white px-4 py-3 rounded-full shadow-lg hover:shadow-xl transition-all duration-300"
        title="Contact us on WhatsApp"
      >
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="currentColor"
          className="w-6 h-6"
        >
          <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.149-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.67-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.076 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421-7.403h-.004a9.87 9.87 0 00-4.929 1.242c-1.51.886-2.747 2.405-3.298 4.04-.086.235-.122.48-.122.728 0 .868.14 1.706.414 2.502.272.796.665 1.565 1.166 2.27 1.017 1.488 2.475 2.595 4.177 3.202 1.701.607 3.521.735 5.265.366 1.744-.369 3.35-1.266 4.614-2.542 1.264-1.276 2.206-2.915 2.614-4.678.408-1.763.309-3.618-.299-5.354-.607-1.736-1.678-3.26-3.095-4.408-1.417-1.148-3.15-1.862-4.995-2.11-.95-.127-1.906-.119-2.813.022m0 0z" />
        </svg>
        <span className="text-sm font-medium hidden group-hover:inline-block">Contact Us</span>
      </button>
    </div>
  )
}
