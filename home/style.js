// 1. تصغير النافبار عند النزول
window.addEventListener('scroll', () => { 
    document.getElementById('navbar').classList.toggle('scrolled', window.scrollY > 50); 
});

// 2. كشف العناصر عند التمرير (Scroll Reveal)
const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach(entry => { 
        if(entry.isIntersecting) { 
            entry.target.classList.add('active'); 
            observer.unobserve(entry.target); 
        }
    });
}, { threshold: 0.1 });
document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));

// 3. تأثير الـ 3D المائل (Tilt Effect) وتتبع الماوس المضيء (Mouse Tracking Glow)
document.querySelectorAll('.bento-card').forEach(card => {
    card.addEventListener('mousemove', e => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left; // موقع الماوس داخل الكرت (X)
        const y = e.clientY - rect.top;  // موقع الماوس داخل الكرت (Y)
        
        // أ. تحديث تأثير الإضاءة (Glow)
        card.style.setProperty('--mouse-x', `${x}px`);
        card.style.setProperty('--mouse-y', `${y}px`);

        // ب. حساب الميلان للـ 3D (Tilt)
        // إذا كانت الشاشة صغيرة (جوال) نوقف التأثير لعدم وجود ماوس
        if(window.innerWidth > 768) {
            const centerX = rect.width / 2;
            const centerY = rect.height / 2;
            
            // حساب الزاوية (نقسم على 20 لتقليل حدة الميلان)
            const rotateX = ((y - centerY) / centerY) * -8; // أقصى ميلان عمودي 8 درجات
            const rotateY = ((x - centerX) / centerX) * 8;  // أقصى ميلان أفقي 8 درجات

            card.style.setProperty('--rotateX', `${rotateX}deg`);
            card.style.setProperty('--rotateY', `${rotateY}deg`);
        }
    });

    // عند خروج الماوس من الكرت، يرجع لشكله الطبيعي
    card.addEventListener('mouseleave', () => {
        card.style.setProperty('--rotateX', `0deg`);
        card.style.setProperty('--rotateY', `0deg`);
    });
});

// 4. التبويبات في المحاكي (Tabs)
function switchTab(tabId, btn) {
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.mockup-content').forEach(c => c.classList.remove('active'));
    btn.classList.add('active');
    document.getElementById(tabId).classList.add('active');
}

// 5. محرك التنسيق (الجدول والمقترحات)
// بيانات وهمية للمقترحات
const mockProposals = {
    1: [ { day: 1, top: '10%', h: '30%', name: 'برمجة ويب', c: 'c-blue' }, { day: 3, top: '10%', h: '30%', name: 'برمجة ويب', c: 'c-blue' }, { day: 2, top: '40%', h: '25%', name: 'تفاضل', c: 'c-purple' }, { day: 4, top: '40%', h: '25%', name: 'تفاضل', c: 'c-purple' }, { day: 5, top: '10%', h: '20%', name: 'ثقافة إسلامية', c: 'c-green' } ],
    2: [ { day: 1, top: '50%', h: '25%', name: 'فيزياء', c: 'c-orange' }, { day: 3, top: '50%', h: '25%', name: 'فيزياء', c: 'c-orange' }, { day: 5, top: '50%', h: '25%', name: 'فيزياء', c: 'c-orange' }, { day: 2, top: '10%', h: '30%', name: 'لغة عربية', c: 'c-red' } ],
    3: [ { day: 2, top: '20%', h: '40%', name: 'هندسة حاسب', c: 'c-blue' }, { day: 4, top: '20%', h: '40%', name: 'هندسة حاسب', c: 'c-blue' }, { day: 1, top: '60%', h: '20%', name: 'تاريخ', c: 'c-green' }, { day: 3, top: '60%', h: '20%', name: 'تاريخ', c: 'c-green' } ]
};

function generateProposals() {
    const btn = document.getElementById('simulate-schedule-btn');
    const propsArea = document.getElementById('proposals-area');
    
    // مسح الجدول الحالي
    for(let i=1; i<=5; i++) document.getElementById('col-'+i).innerHTML = '';
    
    btn.innerHTML = "⏳ جاري تجربة آلاف الاحتمالات...";
    btn.style.pointerEvents = "none";
    propsArea.style.display = "none";

    setTimeout(() => {
        btn.style.display = "none";
        propsArea.style.display = "flex";
        // نختار المقترح الأول افتراضياً
        fillSchedule(1, propsArea.children[0]);
    }, 1000);
}

function fillSchedule(propId, btn) {
    // تغيير لون الزر النشط
    document.querySelectorAll('.prop-btn').forEach(b => b.classList.remove('selected'));
    btn.classList.add('selected');

    // تفريغ الأعمدة
    for(let i=1; i<=5; i++) document.getElementById('col-'+i).innerHTML = '';

    // وضع الكروت في الأعمدة
    const data = mockProposals[propId];
    data.forEach((course, idx) => {
        const col = document.getElementById('col-' + course.day);
        const block = document.createElement('div');
        block.className = `course-block ${course.c}`;
        block.style.top = course.top;
        block.style.height = course.h;
        block.innerHTML = course.name;
        
        col.appendChild(block);

        // إظهار بانيميشن متسلسل
        setTimeout(() => {
            block.classList.add('show');
        }, idx * 100);
    });
}

// 6. تقليب كرت التقييم للتعليقات
function toggleComments(show) {
    const back = document.getElementById('rating-back');
    if(show) {
        back.classList.add('open');
    } else {
        back.classList.remove('open');
    }
}

// 7. محاكاة المزامنة
const syncGrid = document.getElementById('sync-grid');
// بناء شبكة التقويم فارغة عند البداية
for(let i=0; i<15; i++) {
    let box = document.createElement('div'); box.className = 'cal-box'; syncGrid.appendChild(box);
}

function simulateSync() {
    const btn = document.getElementById('sync-btn');
    const boxes = Array.from(syncGrid.children);
    
    btn.innerHTML = "⏳ جاري الإرسال لجوجل...";
    btn.style.pointerEvents = "none";
    boxes.forEach(box => box.className = 'cal-box'); // تصفير

    let targets = [];
    while(targets.length < 6) {
        let r = Math.floor(Math.random() * 15);
        if(targets.indexOf(r) === -1) targets.push(r);
    }

    targets.forEach((targetIndex, i) => {
        setTimeout(() => { boxes[targetIndex].classList.add('filled'); }, i * 250);
    });

    setTimeout(() => {
        btn.innerHTML = "✅ تمت المزامنة بنجاح!";
        btn.classList.add('btn-outline'); btn.classList.remove('btn-solid');
        
        setTimeout(() => {
            btn.innerHTML = "📅 مزامنة مع تقويم جوجل";
            btn.classList.add('btn-solid'); btn.classList.remove('btn-outline');
            btn.style.pointerEvents = "auto";
        }, 2000);
    }, targets.length * 250 + 500);
}