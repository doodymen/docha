document.addEventListener('DOMContentLoaded', () => {
    // Fiktivní jména pro ukázku na Vercelu
    const usersMap = {
        'u1': 'Maxmilián Fiktivní (Manažer)', 'u2': 'Hugo Vymyšlený', 'u3': 'Světlana Neexistující',
        'u4': 'Kryštof Testovací', 'u5': 'Amálie Ukázková', 'u6': 'Ferdinand Mravenec',
        'u7': 'Emanuel Motýl', 'u8': 'Žofie Anonymní', 'u9': 'Karel Neznámý', 'u10': 'Aloisie Tajná'
    };
    const managerId = 'u1';
    const months = ['Leden', 'Únor', 'Březen', 'Duben', 'Květen', 'Červen', 'Červenec', 'Srpen', 'Září', 'Říjen', 'Listopad', 'Prosinec'];

    // DOM Elementy
    const loginModal = document.getElementById('login-modal');
    const loginSelect = document.getElementById('login-select');
    const calendarSelect = document.getElementById('calendar-select');
    const monthSelect = document.getElementById('month-select');
    const btnLogin = document.getElementById('btn-login');
    const btnLogout = document.getElementById('btn-logout');
    const loggedUserName = document.getElementById('logged-user-name');
    const calendarSelectorContainer = document.getElementById('calendar-selector-container');
    const statusBadge = document.getElementById('approval-status');
    const statusText = document.getElementById('status-text');
    const btnApprove = document.getElementById('btn-approve');
    const btnSave = document.getElementById('btn-save');
    const modal = document.getElementById('modal');
    const btnCancel = document.getElementById('btn-cancel');
    const inputDateFrom = document.getElementById('date-from');
    const inputDateTo = document.getElementById('date-to');
    
    // Formuláře
    const workStart = document.getElementById('work-start'); const workEnd = document.getElementById('work-end');
    const workEndContainer = document.getElementById('work-end-container'); const chkAutoEight = document.getElementById('chk-auto-eight');
    const workTotal = document.getElementById('work-total'); const btnQuickEight = document.getElementById('btn-quick-eight');
    const btnClearWork = document.getElementById('btn-clear-work');
    const absStart = document.getElementById('abs-start'); const absEnd = document.getElementById('abs-end');
    const absTotal = document.getElementById('abs-total'); const btnClearAbs = document.getElementById('btn-clear-abs');
    const overlapWarning = document.getElementById('overlap-warning');
    const btnAbsFullday = document.getElementById('btn-abs-fullday'); const btnAbsMorning = document.getElementById('btn-abs-morning');
    const btnAbsAfternoon = document.getElementById('btn-abs-afternoon');
    
    // Slider
    const track = document.getElementById('slider-track'); const fill = document.getElementById('slider-fill');
    const thumbLeft = document.getElementById('thumb-left'); const thumbRight = document.getElementById('thumb-right');

    const btnPrevMonth = document.getElementById('btn-prev-month'); const btnNextMonth = document.getElementById('btn-next-month');
    const tabBtnWork = document.getElementById('tab-btn-work'); const tabBtnAbsence = document.getElementById('tab-btn-absence');
    const tabContentWork = document.getElementById('tab-content-work'); const tabContentAbsence = document.getElementById('tab-content-absence');

    const btnOpenStats = document.getElementById('btn-open-stats'); const statsModal = document.getElementById('stats-modal');
    const btnCloseStats = document.getElementById('btn-close-stats'); const statsTotalBody = document.getElementById('stats-total-body');
    const btnOpenRequests = document.getElementById('btn-open-requests'); const requestsModal = document.getElementById('requests-modal');
    const btnCloseRequests = document.getElementById('btn-close-requests'); const requestsContainer = document.getElementById('requests-container');
    const btnExportPdf = document.getElementById('btn-export-pdf');

    let allData = {};
    let isManager = false; let viewUserId = null; let currentUserId = null; 

    // --- GENEROVÁNÍ HTML A DAT ---
    function initSelects() {
        for (const [id, jmeno] of Object.entries(usersMap)) {
            loginSelect.innerHTML += `<option value="${id}">${jmeno}</option>`;
            calendarSelect.innerHTML += `<option value="${id}">${jmeno}</option>`;
        }
        months.forEach((m, i) => monthSelect.innerHTML += `<option value="${i+1}">${m}</option>`);
    }

    function generateCalendarHTML() {
        const grid = document.getElementById('calendar-grid');
        const year = 2026;
        const holidays = {'2026-01-01': 'Nový rok', '2026-04-03': 'Velký pátek', '2026-04-06': 'Velikonoční pondělí', '2026-05-01': 'Svátek práce', '2026-05-08': 'Den vítězství', '2026-07-05': 'Cyril a Metoděj', '2026-07-06': 'Mistr Jan Hus', '2026-09-28': 'Svatý Václav', '2026-10-28': 'Vznik ČSR', '2026-11-17': 'Den boje za svobodu', '2026-12-24': 'Štědrý den', '2026-12-25': '1. svátek vánoční', '2026-12-26': '2. svátek vánoční'};
        let html = '';
        
        for (let m = 1; m <= 12; m++) {
            let hiddenClass = m === 1 ? '' : 'hidden';
            html += `<div class='month-card month-view-card ${hiddenClass}' id='month-card-${m}'><h2>${months[m - 1]}</h2><table>`;
            html += `<thead><tr><th>Po</th><th>Út</th><th>St</th><th>Čt</th><th>Pá</th><th>So</th><th>Ne</th></tr></thead><tbody><tr>`;
            
            let firstDay = new Date(year, m - 1, 1).getDay();
            if(firstDay === 0) firstDay = 7;
            let daysInMonth = new Date(year, m, 0).getDate();
            
            for (let i = 1; i < firstDay; i++) { html += `<td class='empty-cell'></td>`; }
            
            let dayOfWeek = firstDay;
            for (let d = 1; d <= daysInMonth; d++) {
                let dateStr = `${year}-${String(m).padStart(2,'0')}-${String(d).padStart(2,'0')}`;
                let isWeekend = (dayOfWeek === 6 || dayOfWeek === 7);
                let isHoliday = holidays[dateStr];
                
                let classes = "day-cell"; let extraAttrs = "";
                if (isHoliday) { classes += " holiday"; extraAttrs = `data-holiday='${isHoliday}'`; } 
                else if (isWeekend) { classes += " weekend"; }
                
                html += `<td class='${classes}' data-date='${dateStr}' ${extraAttrs}><span class='day-num'>${d}</span><span class='status-icon'></span><div class='work-hours'></div></td>`;
                
                if (dayOfWeek === 7) { html += `</tr>`; if (d < daysInMonth) html += `<tr>`; dayOfWeek = 1; } 
                else { dayOfWeek++; }
            }
            if (dayOfWeek > 1) { for (let i = dayOfWeek; i <= 7; i++) { html += `<td class='empty-cell'></td>`; } html += `</tr>`; }
            html += `</tbody></table></div>`;
        }
        grid.innerHTML = html;
        bindCalendarEvents();
    }

    // --- ČASOVÉ FUNKCE A SLIDER ---
    const MIN_TIME = 8 * 60; const MAX_TIME = 16.5 * 60; const TOTAL_MINS = MAX_TIME - MIN_TIME;
    function timeToMins(t) { if(!t) return null; const [h,m] = t.split(':').map(Number); return (h*60)+m; }
    function minsToTime(m) { let h = Math.floor(m/60); let min = Math.round(m%60); return `${String(h).padStart(2,'0')}:${String(min).padStart(2,'0')}`; }
    function timeToDecimal(t) { if(!t) return null; const [h,m] = t.split(':').map(Number); return h + (m/60); }
    function decimalToTime(d) { let h = Math.floor(d)%24; let m = Math.round((d%1)*60); if(m===60){h++;m=0;} return `${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}`; }
    function calculateHours(s, e) { if(!s||!e) return 0; let d = timeToDecimal(e) - timeToDecimal(s); if(d<0) d+=24; if(d>=8.5) d-=0.5; return d; }

    function updateSliderFromInputs() {
        let s = timeToMins(absStart.value); let e = timeToMins(absEnd.value);
        if (s === null || e === null || s >= e) { fill.style.width = '0%'; thumbLeft.style.left = '0%'; thumbRight.style.left = '0%'; return; }
        s = Math.max(MIN_TIME, Math.min(MAX_TIME, s)); e = Math.max(MIN_TIME, Math.min(MAX_TIME, e));
        let p1 = ((s - MIN_TIME) / TOTAL_MINS) * 100; let p2 = ((e - MIN_TIME) / TOTAL_MINS) * 100;
        thumbLeft.style.left = p1 + '%'; thumbRight.style.left = p2 + '%'; fill.style.left = p1 + '%'; fill.style.width = (p2 - p1) + '%';
    }

    function makeDraggable(thumb, isLeft) {
        let isDragging = false;
        function onMove(e) {
            if (!isDragging) return;
            let cx = e.type.includes('mouse') ? e.clientX : e.touches[0].clientX;
            let rect = track.getBoundingClientRect(); let px = cx - rect.left;
            let pct = Math.max(0, Math.min(1, px / rect.width)); let mins = MIN_TIME + Math.round((pct * TOTAL_MINS) / 15) * 15; 
            let oMins = isLeft ? timeToMins(absEnd.value) : timeToMins(absStart.value);
            if (oMins === null) { if (isLeft) { oMins = mins + 60; absEnd.value = minsToTime(oMins); } else { oMins = mins - 60; absStart.value = minsToTime(oMins); } }
            if (isLeft && mins >= oMins) mins = oMins - 15; if (!isLeft && mins <= oMins) mins = oMins + 15;
            if (isLeft) absStart.value = minsToTime(mins); else absEnd.value = minsToTime(mins);
            updateAbsenceTotal();
        }
        function onEnd() { isDragging = false; document.removeEventListener('mousemove', onMove); document.removeEventListener('touchmove', onMove); }
        if (thumb) { thumb.addEventListener('mousedown', () => { isDragging = true; document.addEventListener('mousemove', onMove); document.addEventListener('mouseup', onEnd); }); thumb.addEventListener('touchstart', () => { isDragging = true; document.addEventListener('touchmove', onMove); document.addEventListener('touchend', onEnd); }); }
    }
    if (thumbLeft) makeDraggable(thumbLeft, true); if (thumbRight) makeDraggable(thumbRight, false);

    // --- FORMULÁŘE ---
    function updateWorkTotal() {
        if (chkAutoEight.checked) {
            workEndContainer.style.opacity = "0.5"; workEnd.readOnly = true;
            if (workStart.value) { workEnd.value = decimalToTime(timeToDecimal(workStart.value) + 8.5); workTotal.innerText = "8.0 hod (Plná směna)"; } 
            else { workEnd.value = ''; workTotal.innerText = "0 hod"; }
        } else {
            workEndContainer.style.opacity = "1"; workEnd.readOnly = false;
            const hrs = calculateHours(workStart.value, workEnd.value); workTotal.innerText = hrs > 0 ? `${hrs.toFixed(1)} hod` : `0 hod`;
        }
        checkOverlaps();
    }
    function updateAbsenceTotal() {
        let s = timeToMins(absStart.value); let e = timeToMins(absEnd.value);
        if (s !== null && e !== null && s < e) { let d = (e - s) / 60; if (d >= 8.5) d -= 0.5; absTotal.innerText = d.toFixed(1) + " hod"; } 
        else { absTotal.innerText = "0 hod"; }
        updateSliderFromInputs(); checkOverlaps();
    }
    function checkOverlaps() {
        overlapWarning.classList.add('hidden'); fill.classList.remove('overlap');
        let ws = timeToMins(workStart.value); let we = timeToMins(workEnd.value); if(chkAutoEight.checked && ws !== null) we = ws + (8.5 * 60);
        let as = timeToMins(absStart.value); let ae = timeToMins(absEnd.value);
        if (ws !== null && we !== null && as !== null && ae !== null) { if (ws < ae && we > as) { overlapWarning.classList.remove('hidden'); fill.classList.add('overlap'); } }
    }

    workStart.addEventListener('input', updateWorkTotal); workEnd.addEventListener('input', updateWorkTotal); chkAutoEight.addEventListener('change', updateWorkTotal);
    absStart.addEventListener('input', updateAbsenceTotal); absEnd.addEventListener('input', updateAbsenceTotal);
    btnQuickEight.addEventListener('click', () => { workStart.value = "08:00"; chkAutoEight.checked = true; updateWorkTotal(); });
    if (btnClearWork) btnClearWork.addEventListener('click', () => { workStart.value = ''; workEnd.value = ''; updateWorkTotal(); });
    btnClearAbs.addEventListener('click', () => { absStart.value = ""; absEnd.value = ""; updateAbsenceTotal(); });
    btnAbsFullday.addEventListener('click', () => { absStart.value = "08:00"; absEnd.value = "16:30"; updateAbsenceTotal(); });
    btnAbsMorning.addEventListener('click', () => { absStart.value = "08:00"; absEnd.value = "12:15"; updateAbsenceTotal(); });
    btnAbsAfternoon.addEventListener('click', () => { absStart.value = "12:15"; absEnd.value = "16:30"; updateAbsenceTotal(); });

    tabBtnWork.addEventListener('click', () => { tabBtnWork.classList.add('active'); tabBtnAbsence.classList.remove('active'); tabContentWork.classList.remove('hidden'); tabContentAbsence.classList.add('hidden'); });
    tabBtnAbsence.addEventListener('click', () => { tabBtnAbsence.classList.add('active'); tabBtnWork.classList.remove('active'); tabContentAbsence.classList.remove('hidden'); tabContentWork.classList.add('hidden'); updateSliderFromInputs(); });

    // --- APLIKAČNÍ LOGIKA A LOCALSTORAGE ---
    let currentActiveMonth = new Date().getMonth() + 1; monthSelect.value = currentActiveMonth;
    function showSelectedMonth() {
        document.querySelectorAll('.month-view-card').forEach(c => c.classList.add('hidden'));
        const ac = document.getElementById(`month-card-${currentActiveMonth}`); if(ac) ac.classList.remove('hidden');
    }
    monthSelect.addEventListener('change', (e) => { currentActiveMonth = parseInt(e.target.value); showSelectedMonth(); });
    btnPrevMonth.addEventListener('click', () => { if (currentActiveMonth > 1) { currentActiveMonth--; monthSelect.value = currentActiveMonth; showSelectedMonth(); } });
    btnNextMonth.addEventListener('click', () => { if (currentActiveMonth < 12) { currentActiveMonth++; monthSelect.value = currentActiveMonth; showSelectedMonth(); } });

    function performLogin(userId) {
        currentUserId = userId; isManager = (userId === managerId);
        loggedUserName.innerText = usersMap[userId].split(' ')[0]; localStorage.setItem('demoLoggedUser', userId); 
        if (isManager) { calendarSelectorContainer.classList.remove('hidden'); btnOpenStats.classList.remove('hidden'); btnOpenRequests.classList.remove('hidden'); viewUserId = calendarSelect.value; updatePendingCount(); } 
        else { calendarSelectorContainer.classList.add('hidden'); btnOpenStats.classList.add('hidden'); btnOpenRequests.classList.add('hidden'); viewUserId = userId; }
        loginModal.classList.add('hidden'); showSelectedMonth(); renderCalendar();
    }
    
    // Natažení dat z LocalStorage místo databáze
    function loadData() {
        const saved = localStorage.getItem('dochazkaDemoData');
        if (saved) { allData = JSON.parse(saved); }
    }
    function saveToLocalStorage() {
        localStorage.setItem('dochazkaDemoData', JSON.stringify(allData));
    }

    initSelects();
    generateCalendarHTML();
    loadData();

    const savedUser = localStorage.getItem('demoLoggedUser');
    if (savedUser && usersMap[savedUser]) { loginSelect.value = savedUser; performLogin(savedUser); } else { loginModal.classList.remove('hidden'); }
    btnLogin.addEventListener('click', () => performLogin(loginSelect.value));
    btnLogout.addEventListener('click', () => { localStorage.removeItem('demoLoggedUser'); location.reload(); });
    calendarSelect.addEventListener('change', (e) => { if(isManager){ viewUserId = e.target.value; renderCalendar(); } });

    // --- KALENDÁŘ ---
    function renderCalendar() {
        const userData = allData[viewUserId] || {};
        document.querySelectorAll('.day-cell').forEach(cell => {
            let baseClasses = 'day-cell';
            if (cell.classList.contains('weekend')) baseClasses += ' weekend';
            if (cell.classList.contains('holiday')) baseClasses += ' holiday';
            cell.className = baseClasses; 
            cell.querySelector('.status-icon').innerText = ''; cell.querySelector('.work-hours').innerHTML = ''; cell.title = '';
        });

        for (const [date, info] of Object.entries(userData)) {
            const cell = document.querySelector(`.day-cell[data-date="${date}"]`);
            if (cell && !cell.classList.contains('weekend') && !cell.classList.contains('holiday')) {
                let titleParts = [];
                if (info.abs_start && info.abs_end) {
                    cell.classList.add(`type-full`); const iconSpan = cell.querySelector('.status-icon');
                    if (info.status === 'approved') { iconSpan.innerText = '✅'; cell.classList.add('is-approved'); } else { iconSpan.innerText = '⏳'; cell.classList.add('is-pending'); }
                    titleParts.push(`Absence: ${info.abs_start} - ${info.abs_end}`);
                }
                if (info.work_start && info.work_end) {
                    const hrs = calculateHours(info.work_start, info.work_end);
                    cell.querySelector('.work-hours').innerHTML = `<span class='work-badge'>${hrs.toFixed(1)}h</span>`;
                    titleParts.push(`Práce: ${hrs.toFixed(1)}h`);
                }
                if(titleParts.length > 0) cell.title = titleParts.join(' | ');
            }
        }
    }

    function bindCalendarEvents() {
        document.querySelectorAll('.day-cell').forEach(cell => {
            cell.addEventListener('click', (e) => {
                const td = e.target.closest('.day-cell');
                if (td.classList.contains('holiday') || td.classList.contains('weekend')) return;

                const date = td.getAttribute('data-date');
                inputDateFrom.value = date; inputDateTo.value = ''; inputDateTo.min = date;
                const savedInfo = (allData[viewUserId] || {})[date] || {};
                
                tabBtnWork.click(); 
                workStart.value = savedInfo.work_start || ''; workEnd.value = savedInfo.work_end || '';
                if (!savedInfo.work_start) chkAutoEight.checked = true; else if (!savedInfo.work_end || calculateHours(savedInfo.work_start, savedInfo.work_end) == 8.0) chkAutoEight.checked = true; else chkAutoEight.checked = false;
                updateWorkTotal(); 

                absStart.value = savedInfo.abs_start || ''; absEnd.value = savedInfo.abs_end || '';
                updateAbsenceTotal();

                statusBadge.classList.remove('hidden', 'status-green', 'status-orange'); btnApprove.classList.add('hidden');
                if (savedInfo.abs_start && savedInfo.abs_end) {
                    if (savedInfo.status === 'approved') { statusText.innerText = 'Schváleno ✅'; statusBadge.classList.add('status-green'); } 
                    else { statusText.innerText = 'Čeká na schválení ⏳'; statusBadge.classList.add('status-orange'); if (isManager) btnApprove.classList.remove('hidden'); }
                } else { statusBadge.classList.add('hidden'); }
                modal.classList.remove('hidden');
            });
        });
    }

    btnCancel.addEventListener('click', () => modal.classList.add('hidden'));

    function getDatesInRange(startDate, endDate) {
        const dates = []; let cDate = new Date(startDate); const end = new Date(endDate);
        while (cDate <= end) {
            const y = cDate.getFullYear(); const m = String(cDate.getMonth() + 1).padStart(2, '0'); const d = String(cDate.getDate()).padStart(2, '0');
            const str = `${y}-${m}-${d}`;
            const cell = document.querySelector(`.day-cell[data-date="${str}"]`);
            if (cell && !cell.classList.contains('weekend') && !cell.classList.contains('holiday')) dates.push(str);
            cDate.setDate(cDate.getDate() + 1);
        }
        return dates;
    }

    function saveAbsenceData(forcedStatus = null) {
        const dateFrom = inputDateFrom.value; let dateTo = inputDateTo.value; if (!dateTo || dateTo < dateFrom) dateTo = dateFrom;
        const datesToProcess = getDatesInRange(dateFrom, dateTo);

        if ((absStart.value && !absEnd.value) || (!absStart.value && absEnd.value)) { alert('⚠️ Doplňte oba časy pro OMLUVENKU.'); return; }
        if ((workStart.value && !workEnd.value && !chkAutoEight.checked) || (!workStart.value && workEnd.value)) { alert('⚠️ Doplňte oba časy pro VÝKAZ PRÁCE.'); return; }
        if (!overlapWarning.classList.contains('hidden')) { alert('⚠️ Časy práce a omluvenky se překrývají!'); return; }

        let statusToSave = forcedStatus || (isManager ? 'approved' : 'pending');
        if (!allData[viewUserId]) allData[viewUserId] = {};

        datesToProcess.forEach(date => {
            let dayObj = {};
            if (absStart.value && absEnd.value) { dayObj.abs_start = absStart.value; dayObj.abs_end = absEnd.value; dayObj.status = statusToSave; }
            if (workStart.value && workEnd.value) { dayObj.work_start = workStart.value; dayObj.work_end = workEnd.value; }
            if (Object.keys(dayObj).length === 0) delete allData[viewUserId][date]; else allData[viewUserId][date] = dayObj;
        });

        // Uložení bez PHP do prohlížeče
        saveToLocalStorage();
        renderCalendar(); if(isManager) updatePendingCount(); modal.classList.add('hidden');
    }

    if (btnSave) btnSave.addEventListener('click', (e) => { e.preventDefault(); saveAbsenceData(); });
    if (btnApprove) btnApprove.addEventListener('click', (e) => { e.preventDefault(); saveAbsenceData('approved'); });

    // --- ŽÁDOSTI A STATISTIKY ---
    function updatePendingCount() {
        let count = 0; 
        for (const uid in allData) { for (const date in allData[uid]) { if (allData[uid][date].status === 'pending' && allData[uid][date].abs_start) count++; } }
        btnOpenRequests.innerText = `📥 Žádosti (${count})`;
    }

    function renderPendingRequests() {
        requestsContainer.innerHTML = ''; let hasReq = false;
        const table = document.createElement('table'); table.className = 'stats-table';
        table.innerHTML = `<thead><tr><th>Zaměstnanec</th><th>Datum</th><th>Absence</th><th>Akce</th></tr></thead><tbody></tbody>`;
        const tbody = table.querySelector('tbody');

        for (const [uid, jmeno] of Object.entries(usersMap)) {
            const uData = allData[uid] || {};
            for (const [date, info] of Object.entries(uData)) {
                if (info.status === 'pending' && info.abs_start) {
                    hasReq = true; const tr = document.createElement('tr');
                    const [y,m,d] = date.split('-');
                    tr.innerHTML = `<td>${jmeno}</td><td>${parseInt(d)}.${parseInt(m)}.${y}</td><td>${info.abs_start} - ${info.abs_end}</td>
                        <td><button class="btn btn-success btn-sm approve-btn" data-uid="${uid}" data-date="${date}" data-as="${info.abs_start}" data-ae="${info.abs_end}">✅</button><button class="btn btn-sm reject-btn" data-uid="${uid}" data-date="${date}" style="background:#ef4444; color:white;">❌</button></td>`;
                    tbody.appendChild(tr);
                }
            }
        }
        if (hasReq) {
            requestsContainer.appendChild(table);
            document.querySelectorAll('.approve-btn').forEach(b => b.addEventListener('click', (e) => quickApproveReject(e.target.dataset.uid, e.target.dataset.date, e.target.dataset.as, e.target.dataset.ae, 'approved')));
            document.querySelectorAll('.reject-btn').forEach(b => b.addEventListener('click', (e) => quickApproveReject(e.target.dataset.uid, e.target.dataset.date, "", "", 'none')));
        } else { requestsContainer.innerHTML = '<p style="text-align:center; color:#6b7280; margin-top:20px;">Žádné žádosti.</p>'; }
    }

    function quickApproveReject(uid, date, as, ae, status) {
        const ws = allData[uid][date] ? allData[uid][date].work_start : null; const we = allData[uid][date] ? allData[uid][date].work_end : null;
        if (!as && !ws) { delete allData[uid][date]; } else {
            if (!allData[uid][date]) allData[uid][date] = {};
            allData[uid][date].abs_start = as; allData[uid][date].abs_end = ae; allData[uid][date].status = status;
        }
        saveToLocalStorage(); updatePendingCount(); renderPendingRequests(); if (uid === viewUserId) renderCalendar(); 
    }

    btnOpenRequests.addEventListener('click', () => { renderPendingRequests(); requestsModal.classList.remove('hidden'); });
    btnCloseRequests.addEventListener('click', () => requestsModal.classList.add('hidden'));

    function calculateStats() {
        statsTotalBody.innerHTML = '';
        for (const [uid, jmeno] of Object.entries(usersMap)) {
            const uData = allData[uid] || {}; let absHrs = 0; let workHrs = 0;
            for (const [date, info] of Object.entries(uData)) {
                if (info.status === 'approved' && info.abs_start) { let a = (timeToMins(info.abs_end) - timeToMins(info.abs_start)) / 60; if (a >= 8.5) a -= 0.5; absHrs += a; }
                if (info.work_start && info.work_end) { workHrs += calculateHours(info.work_start, info.work_end); }
            }
            const tr = document.createElement('tr');
            tr.innerHTML = `<td>${jmeno}</td><td><strong style="color:#166534;">${workHrs.toFixed(1)} h</strong></td><td><strong style="color:#ef4444;">${absHrs.toFixed(1)} h absencí</strong></td>`;
            statsTotalBody.appendChild(tr);
        }
    }
    btnOpenStats.addEventListener('click', () => { calculateStats(); statsModal.classList.remove('hidden'); });
    btnCloseStats.addEventListener('click', () => statsModal.classList.add('hidden'));

    // --- PDF EXPORT (čistá stránka) ---
    if (btnExportPdf) {
        btnExportPdf.addEventListener('click', () => {
            calculateStats(); 
            const exportStatsSection = document.getElementById('export-stats-section');
            const exportStatsBody = document.getElementById('export-stats-body');
            
            if (exportStatsSection && exportStatsBody) {
                exportStatsBody.innerHTML = document.getElementById('stats-total-body').innerHTML;
                exportStatsSection.style.display = 'block'; exportStatsSection.style.border = 'none'; exportStatsSection.style.marginTop = '0'; 
                
                const opt = { margin: 15, filename: `Statistika_Dochazky_Demo.pdf`, image: { type: 'jpeg', quality: 0.98 }, html2canvas: { scale: 2 }, jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' } };
                html2pdf().set(opt).from(exportStatsSection).save().then(() => {
                    exportStatsSection.style.display = 'none'; exportStatsSection.style.border = '1px solid #e0e0e0'; exportStatsSection.style.marginTop = '30px';
                });
            }
        });
    }
});