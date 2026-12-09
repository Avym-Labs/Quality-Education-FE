import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { useAuth } from '../../context/AuthContext'
import { useNotifications } from '../../context/NotificationContext'
import api from '../../api/axios'
import Icon from '../common/Icon'

export default function TopBar({ onNotificationClick }) {
  const { user, linkedProfiles = [], switchRole } = useAuth()
  const { t } = useTranslation()
  const navigate = useNavigate()
  const role = user?.role || 'student'
  const [switchingRole, setSwitchingRole] = useState(false)
  const [switchMenuOpen, setSwitchMenuOpen] = useState(false)

  const handleQuickSwitch = async (target) => {
    if (switchingRole) return
    setSwitchingRole(true)
    setSwitchMenuOpen(false)
    try {
      const nextUser = await switchRole(target.id)
      if (nextUser?.role) {
        navigate(`/${nextUser.role}/dashboard`, { replace: true })
      }
    } catch (err) {
      console.error('Failed to switch role:', err)
    } finally {
      setSwitchingRole(false)
    }
  }

  // Shared with NotificationCenter so marking something read here reflects
  // instantly instead of waiting on the poll interval.
  const { unreadCount } = useNotifications()

  const [studentStats, setStudentStats] = useState(null)
  const fetchStudentStats = async () => {
    if (user && role === 'student') {
      try {
        const { data } = await api.get('/student/dashboard-stats')
        setStudentStats(data)
      } catch (err) {
        console.error('Failed to fetch student stats in TopBar:', err)
      }
    }
  }

  useEffect(() => {
    if (user && role === 'student') {
      fetchStudentStats()
    }
  }, [user, role])

  const score = studentStats?.average_score ?? 85.0
  const tier = score >= 90 ? t('topbar.legendTier') : score >= 80 ? t('topbar.eliteTier') : t('topbar.aspirantTier')


  return (
    <header className="w-full top-0 sticky z-40 bg-surface flex justify-between items-center px-container-padding-mobile py-stack-sm shadow-sm">
      <div className="flex items-center gap-stack-sm">
        <div
          className="w-12 h-12 rounded-full overflow-hidden border-2 border-primary-fixed shadow-sm cursor-pointer shrink-0"
          onClick={() => {
            if (role === 'superadmin') {
              navigate('/superadmin/dashboard')
            } else if (role === 'teacher') {
              navigate('/teacher/settings')
            } else {
              navigate(`/${role}/settings`) // Redirect to the renamed Account page
            }
          }}
        >
          {user?.avatar || user?.org_logo_url ? (
            <img src={user.avatar || user.org_logo_url} alt={user?.org_name || user?.first_name || 'Organization'} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full bg-primary-fixed flex items-center justify-center">
              <span className="text-primary font-bold text-sm">
                {user?.first_name?.[0]}{user?.last_name?.[0]}
              </span>
            </div>
          )}
        </div>
        <div className="flex flex-col text-left">
          <div className="flex items-center gap-2">
            <h1 className="text-base font-bold text-primary tracking-tight leading-tight">
              {user ? `${user.first_name} ${user.last_name || ''}`.trim() : 'User'}
            </h1>
            {role === 'student' && (
              <div className="bg-secondary-container text-on-secondary-container px-2 py-0.5 rounded-full flex items-center gap-1 shadow-sm text-[9px] font-bold shrink-0">
                <Icon name="stars" className="text-[10px] animate-pulse" filled />
                <span>{tier}</span>
              </div>
            )}
          </div>
          <p className="text-xs text-outline font-semibold tracking-wide leading-tight mt-0.5">
            {role === 'student' && (user?.grade
              ? `${t('topbar.grade')} ${user.grade}-${user?.section || ''} • ${user?.org_name || t('topbar.academicPrecisionSchool')}`
              : (user?.org_name || t('topbar.academicPrecisionSchool')))}
            {role === 'teacher' && `${user?.subjects?.length ? `${user.subjects.join(', ')} • ` : ''}${user?.org_name || t('topbar.faculty')}`}
            {role === 'admin' && (user?.org_name ? `${user.org_name} • ${t('topbar.systemAdministrator')}` : t('topbar.systemAdministrator'))}
            {role === 'superadmin' && t('topbar.platformSuiteManager')}
          </p>
        </div>
      </div>
      
      <div className="flex items-center gap-1.5 relative">
        {linkedProfiles.length === 1 && (
          <button
            type="button"
            disabled={switchingRole}
            onClick={() => handleQuickSwitch(linkedProfiles[0])}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-surface-container-low hover:bg-primary/10 border border-outline-variant/50 text-xs font-bold text-on-surface hover:text-primary transition-colors cursor-pointer disabled:opacity-50"
          >
            <Icon name="swap_horiz" className="text-[16px] text-primary" />
            <span className="hidden sm:inline">
              Switch to {linkedProfiles[0].role === 'admin' ? 'Admin' : linkedProfiles[0].role === 'teacher' ? 'Teacher' : linkedProfiles[0].role}
            </span>
            <span className="sm:hidden capitalize">{linkedProfiles[0].role}</span>
          </button>
        )}

        {linkedProfiles.length > 1 && (
          <div className="relative">
            <button
              type="button"
              disabled={switchingRole}
              onClick={() => setSwitchMenuOpen((v) => !v)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-surface-container-low hover:bg-primary/10 border border-outline-variant/50 text-xs font-bold text-on-surface transition-colors cursor-pointer"
            >
              <Icon name="swap_horiz" className="text-[16px] text-primary" />
              <span>Switch Role</span>
            </button>
            {switchMenuOpen && (
              <div className="absolute right-0 mt-2 w-56 bg-surface rounded-2xl shadow-lg border border-outline-variant/40 p-2 z-50 space-y-1">
                {linkedProfiles.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => handleQuickSwitch(p)}
                    className="w-full text-left px-3 py-2 rounded-xl hover:bg-surface-container-low flex items-center justify-between text-xs font-bold text-on-surface cursor-pointer"
                  >
                    <span className="capitalize">{p.role}</span>
                    <span className="text-on-surface-variant font-medium truncate ml-2">{p.full_name}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Notifications Icon with Unread Badge count */}
        <div className="relative">
          <button
            onClick={() => onNotificationClick ? onNotificationClick() : navigate(`/${role}/notifications`)}
            className="text-primary hover:bg-surface-container-high transition-colors p-2 rounded-full active:scale-95 cursor-pointer"
          >
            <Icon name="notifications" />
          </button>
          
          {unreadCount > 0 && (
            <span className="absolute top-1 right-1 bg-error text-on-error font-extrabold text-[8px] min-w-[15px] h-[15px] px-1 rounded-full flex items-center justify-center border border-surface shadow-sm animate-pulse pointer-events-none">
              {unreadCount}
            </span>
          )}
        </div>
      </div>
    </header>
  )
}
