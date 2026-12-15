<template>
  <div class="page-container" :class="{ 'is-exam-mode': isExamModeView }">
    
    <ExamDashboard 
      v-if="isExamModeView && isIpBrownlisted" 
      :examData="examData" 
      :examStatus="examStatus"
      :currentTime="currentTime"
      :countdownMinutes="countdownMinutes"
      :countdownText="countdownText"
      :currentThemeStyles="currentThemeStyles"
      :allStudents="allStudents"
      :todayAttendances="todayAttendances"
      :seatingChart="seatingChart"
      @exit="isExamModeView = false"
    />

    <div v-if="!isExamModeView" class="normal-home-content">
      
      <div v-if="!isIpBrownlisted" class="identity-banner">
        <span v-if="currentIdentity !== '匿名來訪者'">✅ 目前驗證身分：{{ currentIdentity }}</span>
        <span v-else>⚠️ 尚未驗證身分</span>
        <button @click="showIdentityModal = true" class="change-id-btn">切換/綁定身分</button>
      </div>

      <div v-if="isContentVisible">
        
        <HomeStudentAssignments 
          v-if="!isIpBrownlisted && (activeRoleCategory === 'parent' || activeRoleCategory === 'student')"
          :currentIdentity="currentIdentity"
          :allStudents="allStudentsForLogin"
          :assignments="assignmentsData"
          :submissions="assignmentSubmissionsData"
          :excludedIds="excludedAssignmentIds"
        />

        <NoticeBoards 
          :isClassTime="isClassTime"
          :isIpBrownlisted="isIpBrownlisted"
          :isNoticeBoardVisibleOnIndex="isNoticeBoardVisibleOnIndex"
          :parentNotices="parentNotices"
          :isParentAnnouncementVisibleOnIndex="isParentAnnouncementVisibleOnIndex"
          :parentAnnouncements="parentAnnouncements"
          :isAnnouncementVisibleOnIndex="isAnnouncementVisibleOnIndex"
          :announcements="announcements"
          :privacyFilter="privacyFilter"
          :formatDateTime="formatDateTime"
          :formatNL="formatNL"
        />

        <HomeGoodArticle 
          v-if="!isIpBrownlisted && activeGoodArticle" 
          :article="activeGoodArticle" 
        />

        <div class="main-split">
          <div class="left-panel">
            
            <ControlPanel 
              :isClassTime="isClassTime"
              :marqueeSettings="marqueeSettings"
              :hasSportsDetails="Boolean(sportsData?.plan)"
              :showHygieneButton="sportsData?.showHygieneButton"
              :specialMarqueeSettings="specialMarqueeSettings"
              :clockConfig="clockConfig"
              :currentTime="currentTime"
              :unreadMsgCount="unreadMsgCount"
              :scheduleDisplay="scheduleDisplay"
              :scheduleButtonConfig="scheduleButtonConfig"
              :isIpBrownlisted="isIpBrownlisted"
              :examData="examData"
              :indexButtonSettings="indexButtonSettings"
              :isScheduleButtonVisible="isScheduleButtonVisible"
              :seatingChart="seatingChart"
              :showSeatingChartLocal="showSeatingChartLocal"
              :showSmallSeatMap="showSmallSeatMap"
              :attendanceLayoutMode="attendanceLayoutMode"
              :allStudents="allStudents"
              :todayAttendances="todayAttendances"
              :hygieneData="hygieneData"
              :showHygieneLocal="showHygieneLocal"
              :isHistoryVisibleOnIndex="isHistoryVisibleOnIndex"
              @enterExam="isExamModeView = true"
              @openLargeSchedule="showLargeSchedule = true"
              @openPwd="openPwdModal"
              @update:showSeatingChartLocal="showSeatingChartLocal = $event"
              @update:showSmallSeatMap="showSmallSeatMap = $event"
              @update:showHygieneLocal="showHygieneLocal = $event"
            />

            <AttendanceGrid 
              v-if="isIpBrownlisted"
              :isClassTime="isClassTime"
              :allStudents="allStudents"
              :todayAttendances="todayAttendances"
              :seatingChart="seatingChart"
              :layoutMode="attendanceLayoutMode"
              :isUnlocked="isAttendanceUnlocked"
              :expectedCount="expectedCount"
              :presentCount="presentCount"
              :leaveCount="leaveCount"
              :lateLeaveCount="lateLeaveCount"
              :earlyLeaveCount="earlyLeaveCount"
              :lateCount="lateCount"
              :partialPublicLeaveCount="partialPublicLeaveCount"
              :fullPublicLeaveCount="fullPublicLeaveCount"
              :absentCount="absentCount"
              :privacyFilter="privacyFilter"
              @toggle-attendance="requestAttendanceEdit"
              @lock-attendance="lockAttendanceBoard"
              @unlock-attendance="requestAttendanceUnlock"
              @update:layoutMode="setAttendanceLayoutMode"
            />

            <div v-if="isIpBrownlisted && !isWeekday" class="weekend-prompt">
              🌴 今天是週末，請先由導師解鎖後點名，完成後可按「鎖上」。
            </div>
            
            <HomeEnglishSong 
              v-if="isEnglishSongVisible && todayEnglishSongUrl"
              :videoUrl="todayEnglishSongUrl"
              :isClassTime="isClassTime"
              :isScheduledBlackout="isVideoBlackout"
              :isMuted="englishSongSchedule.isMuted !== false"
              :onDelay="password => delayHomeSchedule('song', password)"
            />
            
            <HomeWikiFeatured v-if="isWikiFeaturedVisible" />
            
          </div>

          <div class="right-panel">
            <ClassNotes 
              :classNoteItems="classNoteItems"
              :editingClassNoteItems="editingClassNoteItems"
              :isEditingClassNotes="isEditingClassNotes"
              :todayDisplay="classNotesRangeDisplay"
              :currentDate="classNotesTodayISO"
              :privacyFilter="privacyFilter"
              @open-pwd="openPwdModal('classNotes')"
              @cancel-edit="isEditingClassNotes = false"
              @save-items="saveClassNoteItems"
              @add-item="addClassNoteItem"
              @remove-item="removeClassNoteItem"
              @update-item="updateEditingClassNoteItem"
              @update-date="updateEditingClassNoteDate"
            />

            <ContactBook
              :trackingReady="contactBookLoaded && !showIdentityModal && !showPwdModal && !isEditingContact"
              :trackingDate="todayISO"
              :contactBookItems="contactBookItems"
              :editingContactItems="editingContactItems"
              :isEditingContact="isEditingContact"
              :todayDisplay="todayDisplay"
              :currentDate="classNotesTodayISO"
              :privacyFilter="privacyFilter"
              @open-pwd="openPwdModal('contact')"
              @cancel-edit="isEditingContact = false"
              @save-items="saveContactItems"
              @add-item="addContactItem"
              @remove-item="removeContactItem"
              @update-item="updateEditingContactItem"
              @update-date="updateEditingContactDate"
            />
            
            <IndexModulesPanel 
              :indexModulesConfig="indexModulesConfig"
              :indexDynamicSorting="indexDynamicSorting"
              :isClassTime="isClassTime"
              :todayVideoUrl="todayVideoUrl"
              :youtubeIsMuted="youtubeIsMuted"
              :isVideoBlackout="isVideoBlackout"
              :onDelayVideo="password => delayHomeSchedule('video', password)"
            />
            
          </div>
        </div>
        
        <SeatingAndHygiene 
          :seatingChart="seatingChart"
          :showSeatingChartLocal="showSeatingChartLocal"
          :indexButtonSettings="indexButtonSettings"
          :hygieneData="hygieneData"
          :showHygieneLocal="showHygieneLocal"
          :privacyFilter="privacyFilter"
          :formatNL="formatNL"
        />
        <SportsDayBoard v-if="showSportsDetails && sportsData?.plan" :plan="sportsData.plan" />
      </div>
      
      <div v-else class="unverified-placeholder">
        <div class="spinner-icon">🛡️</div>
        <h2>系統安全鎖定中</h2>
        <p>為保護班級資訊，請於驗證畫面選擇身分後進入。</p>
      </div>
    </div> 

    <PasswordModal 
      :show="showPwdModal" 
      :title="pwdModalTitle" 
      :desc="pwdModalDesc" 
      :target="pwdTarget" 
      :officerPasswords="officerPasswords" 
      @close="closePasswordModal"
      @success="handlePwdSuccess" 
    />
    <IdentityModal 
      :show="showIdentityModal" 
      :students="allStudentsForLogin" 
      :schools="availableSchools" 
      :expectedTeacherPwd="expectedTeacherPwd" 
      :hasCurrentIdentity="currentIdentity !== '匿名來訪者'" 
      :privacyFilter="privacyFilter" 
      @close="showIdentityModal = false" 
      @verified="handleIdentityVerified" 
    />
    <LargeScheduleModal 
      v-if="showLargeSchedule" 
      :scheduleData="scheduleData" 
      :scheduleButtonConfig="scheduleButtonConfig" 
      :isIpBrownlisted="isIpBrownlisted" 
      :privacyFilter="privacyFilter" 
      @close="showLargeSchedule = false" 
    />
    <EmergencyModal 
      v-if="showEmergencyModal" 
      @close="showEmergencyModal = false" 
    />
  </div>
  <AttendanceTimeDialog v-if="attendanceTimeRequest" :student-name="attendanceTimeRequest.student.real_name || attendanceTimeRequest.student.hidden_name" :status="attendanceTimeRequest.status" :initial-time="attendanceTimeRequest.initialTime" @confirm="finishAttendanceTime" @cancel="finishAttendanceTime()" />
</template>

<script setup>
import { beginVisitorSession, endVisitorSession, trackVisitorEvent } from '../utils/visitorTrackingClient.js'
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'

import ExamDashboard from '~~/components/home/ExamDashboard.vue'
import AttendanceGrid from '~~/components/home/AttendanceGrid.vue'
import ContactBook from '~~/components/home/ContactBook.vue'
import ClassNotes from '~~/components/home/ClassNotes.vue'
import SportsDayBoard from '~~/components/home/SportsDayBoard.vue'
import SeatingAndHygiene from '~~/components/home/SeatingAndHygiene.vue'
import NoticeBoards from '~~/components/home/NoticeBoards.vue'
import ControlPanel from '~~/components/home/ControlPanel.vue'
import LargeScheduleModal from '~~/components/home/LargeScheduleModal.vue'
import PasswordModal from '~~/components/home/PasswordModal.vue'
import IdentityModal from '~~/components/home/IdentityModal.vue'
import IndexModulesPanel from '~~/components/home/IndexModulesPanel.vue'
import HomeWikiFeatured from '~~/components/home/HomeWikiFeatured.vue'
import HomeEnglishSong from '~~/components/home/HomeEnglishSong.vue'
import HomeGoodArticle from '~~/components/home/HomeGoodArticle.vue'
import HomeStudentAssignments from '~~/components/home/HomeStudentAssignments.vue' 
import { isAttendancePasswordFree } from '~/utils/attendanceAccess.js'
import { normalizeClassNotes } from '~/utils/classNotes.js'
import { editableContactBookItems, normalizeContactBookItems, syncContactDeadlinesToClassNotes } from '~/utils/contactBook.js'
import { delayMediaSchedule, normalizeMediaSchedule, resolveMediaForDate } from '~/utils/mediaSchedule.js'
import { isValidExamDate, taiwanDateISO, taiwanClockHHMMSS } from '~/utils/examSchedule.js'
import { isVideoBlackoutTime, matchesTeacherVideoPassword } from '~/utils/videoBlackout.js'
import { effectiveHomeButtonSettings } from '~/utils/homeButtonSettings.js'

// 💡 匯入剛剛拆分出來的強大 Composables
import { useFormatters } from '~/composables/useFormatters'
import { useIdentityGuard } from '~/composables/useIdentityGuard'
import { usePasswordAccess } from '~/composables/usePasswordAccess'
import { useHomeData } from '~/composables/useHomeData'

const supabase = useSupabaseClient()

const dDate = new Date()
const todayISO = `${dDate.getFullYear()}-${String(dDate.getMonth() + 1).padStart(2, '0')}-${String(dDate.getDate()).padStart(2, '0')}`
const days = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六']
const todayDisplay = `${dDate.getFullYear()}年${dDate.getMonth() + 1}月${dDate.getDate()}日${days[dDate.getDay()]}`
const isWeekday = dDate.getDay() !== 0 && dDate.getDay() !== 6

const currentTime = ref('')
const nowTick = ref(Date.now())
let timer = null
const updateTime = () => { nowTick.value = Date.now(); currentTime.value = taiwanClockHHMMSS(nowTick.value) }

// 狀態控制
const showEmergencyModal = ref(false)
const showSeatingChartLocal = ref(false)
const showSmallSeatMap = ref(false)
const showSportsDetails = useState('sports-details-open', () => false)
const { data: sportsData } = useFetch('/api/sports-day', { key: 'published-sports-plan', server: false })
const attendanceLayoutMode = ref('number')
const setAttendanceLayoutMode = mode => {
  attendanceLayoutMode.value = mode
  if (mode === 'seating') showSmallSeatMap.value = false
}
const showHygieneLocal = ref(false)
const showLargeSchedule = ref(false)
const isExamModeView = ref(false)
const isEditingContact = ref(false)
const editingContactItems = ref([])
const isEditingClassNotes = ref(false)
const editingClassNoteItems = ref([])
let dataRefreshTimer = null

// 1. 🛡️ 身分防護總管
const { 
  isIpWhitelisted, isIpBrownlisted, currentIpStr, currentIdentity, showIdentityModal, activeRoleCategory, isContentVisible, 
  checkIpRules, checkIdentity, logVisit, logRoleVisit 
} = useIdentityGuard(supabase)

// 2. 📝 出缺席總管 (底層邏輯)
const { 
  allStudents, allStudentsForLogin, todayAttendances,
  expectedCount, presentCount, leaveCount, lateLeaveCount, earlyLeaveCount, lateCount, absentCount,
  toggleAttendanceLogic, partialPublicLeaveCount, fullPublicLeaveCount, attendanceTimeRequest, finishAttendanceTime
} = useAttendance(todayISO)

// 3. 🧠 資料抓取大腦
const {
  contactBookItems, contactBookLoaded, officerPasswords, isHistoryVisibleOnIndex, globalButtonSettings, roleButtonSettings, clockConfig,
  announcements, parentAnnouncements, isAnnouncementVisibleOnIndex, isParentAnnouncementVisibleOnIndex, isNoticeBoardVisibleOnIndex,
  scheduleData, scheduleButtonConfig, examData, autoRefreshConfig, indexModulesConfig, indexDynamicSorting, isWikiFeaturedVisible,
  youtubeSchedule, youtubeIsMuted, youtubeBlockedDates, englishSongSchedule, parentNotices, classNoteItems, allClassNoteItems, seatingChart, hygieneData,
  marqueeSettings, specialMarqueeSettings, unreadMsgCount, assignmentsData, assignmentSubmissionsData, excludedAssignmentIds, goodArticles,
  expectedTeacherPwd, attendanceLockTime, loadTeacherPwd, fetchData
} = useHomeData(supabase, todayISO, isIpBrownlisted, activeRoleCategory, currentIdentity, allStudents, allStudentsForLogin, todayAttendances, nowTick)

// 4. ✨ 格式化與過濾器 (有了前面的 ref，現在可以呼叫了)
const { privacyFilter, formatNL, formatDateTime } = useFormatters(isIpWhitelisted, allStudentsForLogin)

// 5. 🔑 密碼視窗總管
const { showPwdModal, pwdTarget, pwdModalTitle, pwdModalDesc, currentEditorRole, openPwdModal } = usePasswordAccess(isWeekday)

// 6. 🕒 考試模式與倒數器
const { currentThemeStyles, examStatus, countdownMinutes, countdownText } = useExamMode(examData, nowTick)
const classNotesTodayISO = computed(() => taiwanDateISO(nowTick.value))
const classNotesRangeDisplay = computed(() => `${classNotesTodayISO.value} 起 7 天`)

// ==============
// 以下是畫面專屬的 computed 與行為邏輯
// ==============
const activeGoodArticle = computed(() => goodArticles.value.find(a => a.is_published === true) || null)
const mediaTodayISO = computed(() => taiwanDateISO(nowTick.value))
const todayEnglishSongUrl = computed(() => resolveMediaForDate(englishSongSchedule.value, mediaTodayISO.value))
const isEnglishSongVisible = computed(() => englishSongSchedule.value.isVisible !== false)
const todayVideoUrl = computed(() => resolveMediaForDate(youtubeSchedule.value, mediaTodayISO.value, { nestedLegacy: Boolean(youtubeSchedule.value?.videos) }))
const isVideoBlackout = computed(() => isVideoBlackoutTime(youtubeBlockedDates.value, new Date(nowTick.value)))

const indexButtonSettings = computed(() => {
  return effectiveHomeButtonSettings(roleButtonSettings.value, globalButtonSettings.value, activeRoleCategory.value)
})

const availableSchools = computed(() => {
  if (!allStudentsForLogin.value || allStudentsForLogin.value.length === 0) return []
  const schools = allStudentsForLogin.value.map(s => s.graduated_school || s.elementary_school || s.elem_school || s.school || s.school_name).filter(Boolean)
  return [...new Set(schools)].sort()
})

const scheduleDisplay = computed(() => {
  if (!scheduleData.value || !scheduleData.value.periods) return null
  const now = new Date(nowTick.value)
  const currentDayIndex = now.getDay() - 1 
  if (currentDayIndex < 0 || currentDayIndex > 4) return { current: { status: '放假中', label: '週末', subject: '週末休息', teacher: '' }, next: null }
  
  const nowMins = now.getHours() * 60 + now.getMinutes()
  let currentClass = { status: '下課中', label: '目前', subject: '休息時間', teacher: '' }
  let nextClass = null
  const maskTeacherName = (name) => { if (!name) return ''; if (name.length >= 3) return name.charAt(0) + 'Ｏ' + name.charAt(name.length - 1); if (name.length === 2) return name.charAt(0) + 'Ｏ'; return 'ＯＯＯ' }
  
  for (let i = 0; i < scheduleData.value.periods.length; i++) {
    const p = scheduleData.value.periods[i]; if (!p.startTime || !p.endTime) continue
    const [sh, sm] = p.startTime.split(':').map(Number); const [eh, em] = p.endTime.split(':').map(Number)
    const dayData = p.days[currentDayIndex]; if (!dayData || !dayData.subject) continue
    const safeTeacher = isIpBrownlisted.value ? (dayData.teacher || '') : maskTeacherName(dayData.teacher)
    
    if (nowMins >= (sh * 60 + sm) && nowMins <= (eh * 60 + em)) {
      currentClass = { status: '上課中', label: p.name, subject: dayData.subject, teacher: safeTeacher }
      for (let j = i + 1; j < scheduleData.value.periods.length; j++) {
        const nextDayData = scheduleData.value.periods[j].days[currentDayIndex]
        if (nextDayData && nextDayData.subject) { nextClass = { subject: nextDayData.subject, teacher: isIpBrownlisted.value ? (nextDayData.teacher || '') : maskTeacherName(nextDayData.teacher) }; break }
      }
      break
    }
    if (nowMins < (sh * 60 + sm) && !nextClass) nextClass = { subject: dayData.subject, teacher: safeTeacher } 
  }
  return { current: currentClass, next: nextClass }
})

const isClassTime = computed(() => scheduleDisplay.value?.current?.status === '上課中')

const {
  isAttendanceUnlocked, requestAttendanceEdit, requestAttendanceUnlock,
  cancelAttendanceUnlock, unlockAttendance, lockAttendance
} = useAttendanceLock(
  student => toggleAttendanceLogic(student, isWeekday, expectedTeacherPwd.value, true),
  () => openPwdModal('attendance'),
  () => isAttendancePasswordFree(nowTick.value, attendanceLockTime.value)
)

const closePasswordModal = () => {
  showPwdModal.value = false
  if (pwdTarget.value === 'attendance') cancelAttendanceUnlock()
}

const lockAttendanceBoard = () => {
  void endVisitorSession('鎖上點名板')
  lockAttendance()
  finishAttendanceTime()
  if (pwdTarget.value === 'attendance') showPwdModal.value = false
}

const handlePwdSuccess = async ({ target, role }) => {
  showPwdModal.value = false; currentEditorRole.value = role
  if (target === 'attendance' && role !== 'teacher' && role !== '導師') return alert('❌ 點名板僅限導師解鎖！')
  void logRoleVisit(role, target)
  if (target === 'emergency') showEmergencyModal.value = true
  else if (target === 'contact') { isEditingContact.value = true; editingContactItems.value = editableContactBookItems(contactBookItems.value) }
  else if (target === 'classNotes') {
    isEditingClassNotes.value = true
    const today = taiwanDateISO(nowTick.value)
    editingClassNoteItems.value = allClassNoteItems.value.filter(item => !item.date || item.date >= today).map(item => ({ ...item }))
  }
  else if (target === 'attendance') {
    if (role !== 'teacher' && role !== '導師') return alert('❌ 權限不足：點名板狀態變更僅限導師解鎖！')
    await unlockAttendance(role)
  }
}

const handleIdentityVerified = async (finalIdentity) => {
  localStorage.setItem('visitor_known_identity', finalIdentity)
  void beginVisitorSession(finalIdentity, '首頁身分驗證')
  currentIdentity.value = finalIdentity
  showIdentityModal.value = false
  await fetchData() 
}

const logAudit = async (actionType, details) => { void trackVisitorEvent({ kind: 'operation', label: actionType, details, outcome: '功能回報' }); try { await supabase.from('assignment_audit_logs').insert({ subject_name: '首頁黑板', action_type: actionType, operator_role: currentEditorRole.value || '導師', details: details }) } catch (e) {} }

const delayHomeSchedule = async (kind, password) => {
  const settingKey = kind === 'song' ? 'english_song_schedule_data' : 'youtube_schedule_data'
  const { data, error } = await supabase.from('system_settings').select('setting_key, setting_value').in('setting_key', ['admin_password', settingKey])
  if (error) { alert('❌ 無法讀取排程設定。'); return false }
  const passwordConfig = data?.find(item => item.setting_key === 'admin_password')?.setting_value
  if (!matchesTeacherVideoPassword(password, passwordConfig)) { alert('❌ 導師動態密碼錯誤。'); return false }
  const raw = data?.find(item => item.setting_key === settingKey)?.setting_value || {}
  const options = { nestedLegacy: kind === 'video' && Boolean(raw.videos) }
  const before = normalizeMediaSchedule(raw, options)
  if (!Object.keys(before.calendar).some(date => date >= mediaTodayISO.value)) {
    alert('目前沒有今天以後的月曆排程可延後。')
    return false
  }
  const delayed = delayMediaSchedule(raw, mediaTodayISO.value, options)
  const updated = { ...raw, calendar: delayed.calendar, library: delayed.library }
  const { error: saveError } = await supabase.from('system_settings').upsert({ setting_key: settingKey, setting_value: updated }, { onConflict: 'setting_key' })
  if (saveError) { alert('❌ 延後排程失敗。'); return false }
  if (kind === 'song') englishSongSchedule.value = { ...englishSongSchedule.value, ...updated }
  else youtubeSchedule.value = { ...youtubeSchedule.value, ...updated }
  await logAudit(kind === 'song' ? '延後英語歌曲排程' : '延後推薦影片排程', `${mediaTodayISO.value} 起全部順延一個上課日`)
  alert('✅ 排程已延後一個上課日（已跳過週六、週日），功能已自動上鎖。')
  return true
}

const saveContactItems = async () => {
  let contactSaved = false
  try {
    const items = normalizeContactBookItems(editingContactItems.value)
    const { error: contactError } = await supabase.from('contact_books').upsert({ record_date: todayISO, contact_items: items }, { onConflict: 'record_date' })
    if (contactError) throw contactError
    contactSaved = true

    const { data: currentSettings, error: notesReadError } = await supabase.from('system_settings').select('setting_value').eq('setting_key', 'class_notes_data').maybeSingle()
    if (notesReadError) throw notesReadError
    const syncedNotes = syncContactDeadlinesToClassNotes(currentSettings?.setting_value, items, todayISO)
    const { error: notesSaveError } = await supabase.from('system_settings').upsert({ setting_key: 'class_notes_data', setting_value: syncedNotes }, { onConflict: 'setting_key' })
    if (notesSaveError) throw notesSaveError

    await logAudit('修改聯絡簿', `更新為：${items.length > 0 ? items.map(item => `${item.content}${item.dueDate ? `（期限 ${item.dueDate}）` : ''}`).join('、') : '清空無事項'}`)
    alert("✅ 聯絡簿已成功更新；有期限的項目已同步至班級注意事項！")
    contactBookItems.value = items
    allClassNoteItems.value = syncedNotes
    isEditingContact.value = false
  } catch (error) {
    alert(contactSaved ? "⚠️ 聯絡簿已儲存，但班級注意事項同步失敗，請再儲存一次。" : "❌ 儲存失敗")
  }
}

const saveClassNoteItems = async () => {
  try {
    const today = taiwanDateISO(nowTick.value)
    const invalid = editingClassNoteItems.value.some(item => item.content.trim() && item.date && (!isValidExamDate(item.date) || item.date < today))
    if (invalid) return alert('日期請留空（永久顯示）或選擇今天及未來的有效日期。')
    const { data: currentSettings } = await supabase.from('system_settings').select('setting_value').eq('setting_key', 'class_notes_data').maybeSingle()
    const past = normalizeClassNotes(currentSettings?.setting_value).filter(item => item.date && item.date < today)
    const upcoming = normalizeClassNotes(editingClassNoteItems.value)
    const updatedData = normalizeClassNotes([...past, ...upcoming])
    const { error } = await supabase.from('system_settings').upsert({ setting_key: 'class_notes_data', setting_value: updatedData }, { onConflict: 'setting_key' })
    if (error) throw error
    await logAudit('修改注意事項', `更新為：${upcoming.length > 0 ? upcoming.map(item => `${item.date || '長期'} ${item.content}`).join('、') : '清空無事項'}`)
    alert("✅ 注意事項已成功更新發布！")
    allClassNoteItems.value = updatedData
    isEditingClassNotes.value = false
  } catch (error) { alert("❌ 儲存失敗") }
}

const addContactItem = () => { editingContactItems.value.push({ content: '', dueDate: '' }) }
const removeContactItem = (idx) => { editingContactItems.value.splice(idx, 1) }
const updateEditingContactItem = (index, value) => { editingContactItems.value[index].content = value }
const updateEditingContactDate = (index, value) => { editingContactItems.value[index].dueDate = value }
const addClassNoteItem = () => { editingClassNoteItems.value.push({ date: '', content: '' }) }
const removeClassNoteItem = (idx) => { editingClassNoteItems.value.splice(idx, 1) }
const updateEditingClassNoteItem = (index, value) => { editingClassNoteItems.value[index].content = value }
const updateEditingClassNoteDate = (index, value) => { editingClassNoteItems.value[index].date = value }

const currentRefreshInterval = computed(() => {
  if (!isWeekday) return autoRefreshConfig.value.weekend
  return isClassTime.value ? autoRefreshConfig.value.classTime : autoRefreshConfig.value.breakTime
})

const startAutoRefresh = () => {
  if (dataRefreshTimer) clearInterval(dataRefreshTimer)
  if (currentRefreshInterval.value > 0) { dataRefreshTimer = setInterval(fetchData, currentRefreshInterval.value * 1000) }
}

watch(isClassTime, (newVal, oldVal) => { if (newVal !== oldVal) { fetchData(); startAutoRefresh() } })
watch(currentRefreshInterval, (newVal, oldVal) => { if (newVal !== oldVal) { startAutoRefresh() } })

const isScheduleButtonVisible = computed(() => {
  if (!scheduleButtonConfig.value.isVisible) return false
  if (scheduleButtonConfig.value.visibility === 'both') return true
  if (scheduleButtonConfig.value.visibility === 'inside' && isIpBrownlisted.value) return true
  return scheduleButtonConfig.value.visibility === 'outside' && !isIpBrownlisted.value
})

onMounted(() => { 
  updateTime(); timer = setInterval(updateTime, 1000)
  checkIpRules().then(() => { 
    loadTeacherPwd(); checkIdentity() 
    fetchData().then(() => { logVisit(); startAutoRefresh() }) 
  }) 
})

onUnmounted(() => { if (timer) clearInterval(timer); if (dataRefreshTimer) clearInterval(dataRefreshTimer) })
</script>

<style scoped>
.page-container { 
  min-height: 100vh; 
  background-color: #f3f4f6; 
  padding: 20px; 
  font-family: sans-serif; 
  display: flex; 
  flex-direction: column; 
  gap: 20px; 
  transition: 0.3s; 
  max-width: 100vw; 
  overflow-x: hidden; 
  box-sizing: border-box; 
}

.is-exam-mode { 
  padding: 0; 
  background: var(--ex-bg); 
  overflow: hidden; 
}

.normal-home-content { 
  width: 100%; 
  max-width: 100%; 
  box-sizing: border-box; 
}

.main-split { 
  display: flex; 
  gap: 20px; 
  align-items: flex-start; 
  width: 100%; 
  box-sizing: border-box; 
}

.left-panel { 
  flex: 1; 
  display: flex; 
  flex-direction: column; 
  gap: 20px; 
  min-width: 0; 
  width: 100%; 
  box-sizing: border-box;
}

.right-panel { 
  flex: 1; 
  min-width: 0; 
  width: 100%; 
  box-sizing: border-box;
}

.unverified-placeholder { 
  flex: 1; 
  display: flex; 
  flex-direction: column; 
  align-items: center; 
  justify-content: center; 
  background: white; 
  padding: 80px 20px; 
  border-radius: 12px; 
  border: 1px dashed #cbd5e1; 
  margin-top: 20px; 
}

.spinner-icon { 
  font-size: 4rem; 
  animation: pulse 2s infinite; 
  margin-bottom: 20px; 
}

.unverified-placeholder h2 { 
  color: #334155; 
  margin-bottom: 10px; 
}

.unverified-placeholder p { 
  color: #64748b; 
  font-size: 1.1rem; 
}

@keyframes pulse { 
  0% { transform: scale(1); opacity: 1; } 
  50% { transform: scale(1.1); opacity: 0.7; } 
  100% { transform: scale(1); opacity: 1; } 
}

.weekend-prompt { 
  text-align: center; 
  padding: 15px; 
  background: #fef3c7; 
  border: 2px dashed #fde68a; 
  border-radius: 8px; 
  color: #d97706; 
  font-size: 1rem; 
  font-weight: bold; 
  margin-top: 10px;
}

.identity-banner { 
  background: #e0f2fe; 
  color: #0369a1; 
  padding: 12px 20px; 
  text-align: center; 
  font-weight: bold; 
  border-radius: 8px; 
  display: flex; 
  justify-content: center; 
  align-items: center; 
  gap: 15px; 
  border: 1px solid #bae6fd; 
  margin-bottom: 15px;
}

.change-id-btn { 
  background: #0ea5e9; 
  color: white; 
  border: none; 
  padding: 6px 14px; 
  border-radius: 6px; 
  cursor: pointer; 
  font-size: 0.95rem; 
  font-weight: bold; 
  transition: 0.2s; 
}

.change-id-btn:hover { 
  background: #0284c7; 
}

@media (max-width: 1024px) { 
  .main-split { flex-direction: column; } 
}

@media (max-width: 768px) { 
  .page-container { padding: 10px; } 
}

:deep(.text-sm) { font-size: 0.9rem !important; line-height: 1.5; }
:deep(.text-xs) { font-size: 0.75rem !important; color: #64748b; font-weight: normal; line-height: 1.4; }
:deep(.mt-10) { margin-top: 10px; }
:deep(.mt-15) { margin-top: 15px; }

:deep(.custom-table) { 
  width: 100%; border-collapse: collapse; min-width: 800px; text-align: center; font-size: 0.95rem; 
}
:deep(.custom-table th), :deep(.custom-table td) { 
  border: 1px solid #000; padding: 8px; vertical-align: middle; 
}
:deep(.custom-table th) { background-color: #f1f5f9; font-weight: bold; }
:deep(.header-row th) { background-color: #e2e8f0; }
:deep(.morning-table td:nth-child(1)), :deep(.morning-table td:nth-child(2)) { font-weight: bold; }
:deep(.lunch-table th) { background: transparent; font-weight: bold; }
:deep(.lunch-table td) { background: transparent; }
:deep(.seat-num), :deep(.seat-number) { font-size: 1.2rem; font-weight: bold; }
:deep(.morning-table tbody tr td:nth-child(2)) { font-size: var(--name-size, 25px) !important; font-weight: bold !important; }
:deep(.morning-table tbody tr td[rowspan] + td) { font-size: inherit !important; font-weight: normal !important; }
:deep(.morning-table tbody tr td[rowspan] + td + td) { font-size: var(--name-size, 25px) !important; font-weight: bold !important; }
:deep(.lunch-table tbody tr:nth-child(even) td) { font-size: var(--name-size, 25px) !important; font-weight: bold !important; }
:deep(.squad-table tbody tr td:nth-child(2)) { font-size: var(--name-size, 25px) !important; font-weight: bold !important; }
:deep(.squad-table tbody tr td[rowspan] + td) { font-size: inherit !important; font-weight: normal !important; }
:deep(.squad-table tbody tr td[rowspan] + td + td) { font-size: var(--name-size, 25px) !important; font-weight: bold !important; }

@media (max-width: 850px) {
  :deep(.custom-table) { display: block; overflow-x: auto; white-space: nowrap; min-width: 100%; border: none; }
  :deep(.custom-table th), :deep(.custom-table td) { white-space: nowrap; }
  :deep(.morning-table tbody tr td:nth-child(2)), 
  :deep(.morning-table tbody tr td[rowspan] + td + td), 
  :deep(.lunch-table tbody tr:nth-child(even) td), 
  :deep(.squad-table tbody tr td:nth-child(2)), 
  :deep(.squad-table tbody tr td[rowspan] + td + td) { font-size: 1.2rem !important; }
}
</style>
