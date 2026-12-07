import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import api from '../../api/axios'
import DashboardLayout from '../../components/layout/DashboardLayout'
import Icon from '../../components/common/Icon'

export default function NewAnnouncement() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [targetRoles, setTargetRoles] = useState(['student']) // student, teacher
  const [targetGrades, setTargetGrades] = useState([])

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [success, setSuccess] = useState(false)

  // Real grades that actually exist as classes in this tenant, instead of a
  // guessed 9-12 range that may not match this school's actual grade levels.
  const [tenantClasses, setTenantClasses] = useState([])
  useEffect(() => {
    async function loadClasses() {
      try {
        const { data } = await api.get('/classes')
        setTenantClasses(data || [])
      } catch (err) {
        console.error('Failed to load classes for grade filter:', err)
      }
    }
    loadClasses()
  }, [])
  const availableGrades = [...new Set(tenantClasses.map(c => c.grade))]
    .sort((a, b) => (parseInt(a) || 0) - (parseInt(b) || 0))

  const handleToggleRole = (role) => {
    setTargetRoles(prev => 
      prev.includes(role) ? prev.filter(r => r !== role) : [...prev, role]
    )
  }

  const handleToggleGrade = (grade) => {
    setTargetGrades(prev => 
      prev.includes(grade) ? prev.filter(g => g !== grade) : [...prev, grade]
    )
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError(null)
    setSuccess(false)
    setLoading(true)

    if (!title.trim() || !content.trim()) {
      setError(t('newAnnouncement.fillTitleAndContent'))
      setLoading(false)
      return
    }

    if (targetRoles.length === 0) {
      setError(t('newAnnouncement.selectAudience'))
      setLoading(false)
      return
    }

    try {
      await api.post('/announcements', {
        title: title.trim(),
        content: content.trim(),
        target_roles: targetRoles,
        target_grades: targetGrades
      })
      setSuccess(true)
      setTitle('')
      setContent('')
      setTargetRoles(['student'])
      setTargetGrades([])
      setTimeout(() => setSuccess(false), 4000)
    } catch (err) {
      console.error('Failed to publish announcement:', err)
      setError(err.response?.data?.detail || t('newAnnouncement.publishError'))
    } finally {
      setLoading(false)
    }
  }

  const hasContent = title.trim() !== '' || content.trim() !== ''

  return (
    <DashboardLayout>
      <div className="space-y-stack-lg mt-stack-md pb-24">
        
        {/* Header Title */}
        <section className="flex items-center gap-stack-sm pb-2 border-b border-outline-variant/20">
          <button 
            onClick={() => navigate('/admin/dashboard')}
            className="w-10 h-10 flex items-center justify-center rounded-full text-on-surface hover:bg-surface-container-low transition-colors active:scale-95 duration-150"
          >
            <Icon name="arrow_back" />
          </button>
          <div>
            <h2 className="font-headline-lg-mobile text-headline-lg-mobile text-primary font-bold">{t('newAnnouncement.title')}</h2>
          </div>
        </section>

        {error && (
          <div className="bg-error-container text-on-error-container p-4 rounded-xl text-sm animate-fadeIn">
            {error}
          </div>
        )}

        {success && (
          <div className="bg-green-100 text-green-800 p-4 rounded-xl text-sm font-semibold animate-fadeIn">
            {t('newAnnouncement.publishedSuccess')}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-12 gap-stack-lg">
          
          {/* Form Column (7 Cols) */}
          <form onSubmit={handleSubmit} className="md:col-span-7 flex flex-col gap-stack-lg">
            
            {/* Content Details Card */}
            <section className="bg-surface-container-lowest p-stack-lg rounded-[24px] border border-outline-variant/30 flex flex-col gap-stack-md shadow-sm">
              <div className="flex items-center gap-stack-sm border-b border-outline-variant/20 pb-stack-sm mb-stack-sm">
                <Icon name="edit_note" className="text-primary" />
                <h3 className="font-title-lg text-sm text-on-surface font-bold">{t('newAnnouncement.contentDetails')}</h3>
              </div>

              <div className="flex flex-col gap-unit">
                <label className="font-semibold text-xs text-on-surface-variant" htmlFor="title">{t('newAnnouncement.announcementTitle')} <span className="text-error">*</span></label>
                <input
                  id="title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-stack-md py-3 rounded-xl border border-outline-variant bg-surface-container-low focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all font-body-md text-sm"
                  placeholder={t('newAnnouncement.titlePlaceholder')}
                  type="text"
                  required
                />
              </div>

              {/* Select Prebuilt Notice Template */}
              <div className="flex flex-col gap-unit mt-2">
                <label className="font-semibold text-xs text-on-surface-variant">{t('newAnnouncement.noticeTemplate')}</label>
                <select
                  onChange={(e) => {
                    const val = e.target.value
                    if (val) {
                      const [tplTitle, tplContent] = val.split('|||')
                      setTitle(tplTitle)
                      setContent(tplContent)
                    }
                  }}
                  className="w-full px-stack-md py-2.5 rounded-xl border border-outline-variant bg-surface-container-low focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all font-body-md text-xs font-semibold"
                >
                  <option value="">{t('newAnnouncement.chooseTemplate')}</option>
                  <option value={`${t('newAnnouncement.templates.holidayTitle')}|||${t('newAnnouncement.templates.holidayContent')}`}>{t('newAnnouncement.templates.holidayLabel')}</option>
                  <option value={`${t('newAnnouncement.templates.examTitle')}|||${t('newAnnouncement.templates.examContent')}`}>{t('newAnnouncement.templates.examLabel')}</option>
                  <option value={`${t('newAnnouncement.templates.maintenanceTitle')}|||${t('newAnnouncement.templates.maintenanceContent')}`}>{t('newAnnouncement.templates.maintenanceLabel')}</option>
                </select>
              </div>

              <div className="flex flex-col gap-unit mt-2">
                <label className="font-semibold text-xs text-on-surface-variant" htmlFor="message">{t('newAnnouncement.messageBody')} <span className="text-error">*</span></label>
                <textarea
                  id="message"
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  className="w-full px-stack-md py-3 rounded-xl border border-outline-variant bg-surface-container-low focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all font-body-md text-sm resize-none"
                  placeholder={t('newAnnouncement.messagePlaceholder')}
                  rows="5"
                  required
                ></textarea>
              </div>
            </section>

            {/* Audience Selection Card */}
            <section className="bg-surface-container-lowest p-stack-lg rounded-[24px] border border-outline-variant/30 flex flex-col gap-stack-md shadow-sm">
              <div className="flex items-center gap-stack-sm border-b border-outline-variant/20 pb-stack-sm mb-stack-sm">
                <Icon name="group_add" className="text-primary" />
                <h3 className="font-title-lg text-sm text-on-surface font-bold">{t('newAnnouncement.audienceTarget')}</h3>
              </div>

              {/* Target Roles Checkbox Chips */}
              <div className="flex flex-col gap-unit">
                <label className="font-semibold text-xs text-on-surface-variant">{t('newAnnouncement.recipientRoles')} <span className="text-error">*</span></label>
                <div className="flex flex-wrap gap-stack-sm mt-1">
                  <button
                    type="button"
                    onClick={() => handleToggleRole('student')}
                    className={`px-4 py-2 rounded-full border font-semibold text-xs transition-all active:scale-95 flex items-center gap-2 ${
                      targetRoles.includes('student')
                        ? 'bg-primary text-on-primary border-primary shadow-sm'
                        : 'bg-surface-container-low border-outline-variant text-on-surface-variant hover:bg-surface-container-high'
                    }`}
                  >
                    <Icon name="groups" className="text-base" />
                    {t('newAnnouncement.allStudents')}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleToggleRole('teacher')}
                    className={`px-4 py-2 rounded-full border font-semibold text-xs transition-all active:scale-95 flex items-center gap-2 ${
                      targetRoles.includes('teacher')
                        ? 'bg-primary text-on-primary border-primary shadow-sm'
                        : 'bg-surface-container-low border-outline-variant text-on-surface-variant hover:bg-surface-container-high'
                    }`}
                  >
                    <Icon name="supervisor_account" className="text-base" />
                    {t('newAnnouncement.teachers')}
                  </button>
                </div>
              </div>

              {/* Target Grades (For students specifically) */}
              <div className="flex flex-col gap-unit mt-4">
                <label className="font-semibold text-xs text-on-surface-variant">{t('newAnnouncement.limitToGrades')}</label>
                <div className="flex flex-wrap gap-2 mt-1">
                  {availableGrades.length === 0 && (
                    <p className="text-xs text-on-surface-variant italic">{t('newAnnouncement.noClassesCreated')}</p>
                  )}
                  {availableGrades.map((grade) => {
                    const active = targetGrades.includes(grade)
                    return (
                      <button
                        type="button"
                        key={grade}
                        onClick={() => handleToggleGrade(grade)}
                        className={`px-3 py-1.5 rounded-xl border text-xs font-semibold transition-all active:scale-95 ${
                          active
                            ? 'bg-secondary text-on-secondary border-secondary shadow-sm'
                            : 'bg-surface-container-low border-outline-variant text-on-surface-variant hover:bg-surface-container-high'
                        }`}
                      >
                        {t('newAnnouncement.gradeLabel', { grade })}
                      </button>
                    )
                  })}
                </div>
                <p className="text-[10px] text-on-surface-variant italic mt-1">{t('newAnnouncement.gradeHint')}</p>
              </div>
            </section>

            {/* Submit Button */}
            <div className="flex gap-3 justify-end">
              <button 
                type="button"
                onClick={() => navigate('/admin/dashboard')}
                className="px-6 py-3 border border-outline text-on-surface-variant rounded-2xl font-bold transition-colors hover:bg-surface-container"
              >
                {t('newAnnouncement.cancel')}
              </button>
              <button
                type="submit"
                disabled={loading}
                className="px-8 py-3 bg-primary text-on-primary rounded-2xl font-bold shadow-lg hover:shadow-primary/20 hover:bg-opacity-95 transition-all active:scale-95 disabled:bg-opacity-50 flex items-center gap-2"
              >
                <Icon name="send" className="text-base" />
                {loading ? t('newAnnouncement.publishing') : t('newAnnouncement.publishAnnouncement')}
              </button>
            </div>
          </form>

          {/* Live Mobile Notification Preview (5 Cols) */}
          <div className="md:col-span-5 flex flex-col gap-stack-lg sticky top-24 h-fit">
            <section className="bg-surface-container-highest/20 p-stack-lg rounded-[24px] border border-outline-variant/30 flex flex-col gap-stack-md">
              <div className="flex items-center justify-between mb-unit border-b border-outline-variant/20 pb-2">
                <h3 className="font-title-lg text-xs font-bold text-on-surface-variant uppercase tracking-wider">{t('newAnnouncement.livePreview')}</h3>
                <span className="bg-secondary/10 text-secondary px-2.5 py-0.5 rounded-full text-[9px] font-bold tracking-widest animate-pulse">
                  {t('newAnnouncement.live')}
                </span>
              </div>
              
              {/* Phone Mockup Screen */}
              <div className="relative w-full max-w-[280px] mx-auto aspect-[9/18.5] bg-inverse-surface rounded-[40px] border-[5px] border-outline shadow-2xl p-3 overflow-hidden select-none">
                
                {/* Notch */}
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-28 h-5 bg-inverse-surface rounded-b-2xl z-10"></div>
                
                {/* Screen Content Wrapper */}
                <div 
                  className="w-full h-full bg-cover bg-center rounded-[32px] p-3 flex flex-col gap-stack-sm pt-10" 
                  style={{ 
                    backgroundImage: `linear-gradient(to bottom, rgba(48, 47, 57, 0.7), rgba(48, 47, 57, 0.95)), url('https://images.unsplash.com/photo-1543002588-bfa74002ed7e?auto=format&fit=crop&q=80&w=250')` 
                  }}
                >
                  
                  {/* Push Notification Card */}
                  <div 
                    className={`bg-surface/95 backdrop-blur-md p-stack-md rounded-2xl shadow-xl transform transition-all duration-500 ${
                      hasContent ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 -translate-y-4 scale-95 pointer-events-none'
                    }`}
                  >
                    <div className="flex items-start gap-2">
                      <div className="w-8 h-8 bg-primary rounded-xl flex items-center justify-center text-on-primary shrink-0">
                        <Icon name="campaign" className="text-lg" />
                      </div>
                      <div className="flex flex-col gap-0.5 overflow-hidden w-full">
                        <div className="flex justify-between items-center w-full">
                          <span className="font-semibold text-[10px] text-primary truncate">{user?.org_name ? `${user.org_name} Broadcast` : t('newAnnouncement.broadcastLabel')}</span>
                          <span className="text-[8px] text-on-surface-variant font-medium">{t('newAnnouncement.now')}</span>
                        </div>
                        <h4 className="font-bold text-xs text-on-surface line-clamp-1">
                          {title.trim() || t('newAnnouncement.titlePlaceholderPreview')}
                        </h4>
                        <p className="text-[10px] text-on-surface-variant line-clamp-2 leading-relaxed mt-0.5">
                          {content.trim() || t('newAnnouncement.contentPlaceholderPreview')}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="mt-auto mb-4 flex flex-col items-center gap-1.5 text-white/50">
                    <Icon name="lock" className="text-2xl" />
                    <p className="text-[9px] font-medium tracking-wider">{t('newAnnouncement.swipeToUnlock')}</p>
                  </div>
                </div>
              </div>

              <div className="mt-unit flex flex-col gap-2 text-xs">
                <p className="text-on-surface-variant flex items-center gap-1 text-[11px] font-medium">
                  <Icon name="info" className="text-sm" />
                  {t('newAnnouncement.previewUpdatesHint')}
                </p>
                <div className="flex items-center gap-2 p-2 bg-surface-container-low rounded-xl border border-outline-variant/30">
                  <Icon name="smartphone" className="text-primary text-sm" />
                  <span className="font-semibold text-[10px] text-on-surface-variant">{t('newAnnouncement.pushNotificationEnabled')}</span>
                  <div className="ml-auto w-8 h-4 bg-primary rounded-full relative">
                    <div className="absolute right-0.5 top-0.5 w-3 h-3 bg-white rounded-full"></div>
                  </div>
                </div>
              </div>

            </section>
          </div>

        </div>

      </div>
    </DashboardLayout>
  )
}
