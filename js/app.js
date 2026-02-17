document.addEventListener('DOMContentLoaded', () => {
    initProgress();
    updateDashboard();
    initCheckboxes();
});

// Mock Data structure for modules (in a real app this might come from a JSON file)
const modules = [
    { id: 'module1', title: 'Module 1: IAM & Security', link: 'modules/module1-security.html' },
    { id: 'module2', title: 'Module 2: EC2 & Compute', link: 'modules/module2-compute.html' },
    { id: 'module3', title: 'Module 3: Storage', link: 'modules/module3-storage.html' },
    { id: 'module4', title: 'Module 4: Databases', link: 'modules/module4-databases.html' },
    { id: 'module5', title: 'Module 5: VPC & Networking', link: 'modules/module5-networking.html' },
    { id: 'module6', title: 'Module 6: HA & Scaling', link: 'modules/module6-ha-scaling.html' },
    { id: 'module7', title: 'Module 7: Serverless', link: 'modules/module7-serverless.html' },
    { id: 'module8', title: 'Module 8: Analytics & Management', link: 'modules/module8-management.html' },
    { id: 'module9', title: 'Module 9: Well-Architected Framework', link: 'modules/module9-architecture.html' }
];

function initProgress() {
    // Check local storage for progress, else initialize
    if (!localStorage.getItem('awsCourseProgress')) {
        const initialProgress = {};
        modules.forEach(m => initialProgress[m.id] = 0); // 0 = not started, 1 = in progress, 2 = completed
        localStorage.setItem('awsCourseProgress', JSON.stringify(initialProgress));
    }
    
    updateProgressBar();
}

function updateProgressBar() {
    const progress = JSON.parse(localStorage.getItem('awsCourseProgress'));
    const totalModules = Object.keys(progress).length;
    let completedModules = 0;
    
    // Simple calculation: count 'completed' (value 2) modules. 
    // For more granular tracking we could track sub-topics.
    for (let key in progress) {
        if (progress[key] === 2) completedModules++;
    }

    const percent = Math.round((completedModules / totalModules) * 100);
    
    const progressBar = document.querySelector('.progress-fill');
    const progressText = document.querySelector('#progress-percent');
    
    if(progressBar) progressBar.style.width = `${percent}%`;
    if(progressText) progressText.textContent = `${percent}% Complete`;
}

function updateDashboard() {
    // Only run on dashboard
    const grid = document.querySelector('.module-grid');
    if (!grid) return;

    const progress = JSON.parse(localStorage.getItem('awsCourseProgress'));

    // We can dynamically add status badges here if we wanted to generate cards via JS
    // For now, let's just update the badges existing in HTML or add class
    
    modules.forEach(mod => {
        const card = document.querySelector(`[data-id="${mod.id}"]`);
        if (card) {
            const status = progress[mod.id];
            const badge = card.querySelector('.status-badge');
            
            if (status === 2) {
                badge.textContent = 'Completed';
                badge.className = 'status-badge completed';
            } else if (status === 1) {
                badge.textContent = 'In Progress';
                badge.className = 'status-badge in-progress';
            } else {
                badge.textContent = 'Not Started';
                badge.className = 'status-badge';
            }
        }
    });
}

function initCheckboxes() {
    // This runs on module pages
    const checkboxes = document.querySelectorAll('.topic-check');
    const moduleId = document.body.dataset.moduleId; // e.g., 'module1'

    if (!checkboxes.length || !moduleId) return;

    // Load checked state
    const savedTopics = JSON.parse(localStorage.getItem(`awstopics_${moduleId}`)) || [];
    
    checkboxes.forEach(cb => {
        if (savedTopics.includes(cb.value)) {
            cb.checked = true;
            cb.parentElement.classList.add('completed-topic');
        }

        cb.addEventListener('change', (e) => {
            const val = e.target.value;
            let currentTopics = JSON.parse(localStorage.getItem(`awstopics_${moduleId}`)) || [];
            
            if (e.target.checked) {
                if (!currentTopics.includes(val)) currentTopics.push(val);
                e.target.parentElement.classList.add('completed-topic');
            } else {
                currentTopics = currentTopics.filter(t => t !== val);
                e.target.parentElement.classList.remove('completed-topic');
            }
            
            localStorage.setItem(`awstopics_${moduleId}`, JSON.stringify(currentTopics));
            updateModuleProgress(moduleId, checkboxes.length, currentTopics.length);
        });
    });
}

function updateModuleProgress(moduleId, total, completed) {
    const mainProgress = JSON.parse(localStorage.getItem('awsCourseProgress'));
    
    if (completed === 0) {
        mainProgress[moduleId] = 0;
    } else if (completed === total) {
        mainProgress[moduleId] = 2; // Completed
    } else {
        mainProgress[moduleId] = 1; // In Progress
    }

    localStorage.setItem('awsCourseProgress', JSON.stringify(mainProgress));
}
