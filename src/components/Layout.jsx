import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import Sidebar from './Sidebar'
import Navbar from './Navbar'
import AlertModal from './AlertModal'

export default function Layout({ onLogout }) {
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [showAlert, setShowAlert] = useState(false)

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-dark-900 grid-bg">
      <Sidebar
        open={sidebarOpen}
        setOpen={setSidebarOpen}
        onLogout={onLogout}
      />

      <div className="flex flex-col flex-1 overflow-hidden min-w-0">
        <Navbar
          sidebarOpen={sidebarOpen}
          setSidebarOpen={setSidebarOpen}
          onAlertClick={() => setShowAlert(true)}
        />
        <main className="flex-1 overflow-y-auto p-4 md:p-6">
          <Outlet />
        </main>
      </div>

      {showAlert && (
        <AlertModal onClose={() => setShowAlert(false)} />
      )}
    </div>
  )
}
