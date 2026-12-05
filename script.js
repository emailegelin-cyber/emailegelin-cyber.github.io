// script.js
function showPrayer(prayerId) {
    // Hide all prayer sections
    document.querySelectorAll('.prayer-section').forEach(section => {
        section.classList.remove('active');
    });

    // Remove active class from all nav buttons
    document.querySelectorAll('.nav-btn').forEach(btn => {
        btn.classList.remove('active');
    });

    // Show the selected prayer section
    const targetSection = document.getElementById(prayerId);
    if (targetSection) {
        targetSection.classList.add('active');
    }

    // Add active class to the corresponding nav button
    const activeBtn = document.querySelector(`.nav-btn[onclick="showPrayer('${prayerId}')"]`);
    if (activeBtn) {
        activeBtn.classList.add('active');
    }
}

// Scroll to top functionality
window.onscroll = function() {
    const scrollBtn = document.getElementById("scrollToTopBtn");
    if (document.body.scrollTop > 300 || document.documentElement.scrollTop > 300) {
        scrollBtn.style.display = "block";
    } else {
        scrollBtn.style.display = "none";
    }
};

function scrollToTop() {
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// Populate content from content.js
document.addEventListener("DOMContentLoaded", () => {
    // Save an email address and show the server response in an accessible popup.
    const subscribeForm = document.getElementById('subscribe-form');
    const subscribeDialog = document.getElementById('subscribe-dialog');
    const subscribeMessage = document.getElementById('subscribe-dialog-message');
    const closeDialog = () => { if (subscribeDialog) subscribeDialog.hidden = true; };
    if (subscribeDialog) {
        subscribeDialog.querySelectorAll('.subscribe-dialog-close, .subscribe-dialog-ok').forEach(button => {
            button.addEventListener('click', closeDialog);
        });
        subscribeDialog.addEventListener('click', event => {
            if (event.target === subscribeDialog) closeDialog();
        });
        document.addEventListener('keydown', event => {
            if (event.key === 'Escape') closeDialog();
        });
    }
    if (subscribeForm && subscribeDialog && subscribeMessage) {
        subscribeForm.addEventListener('submit', async event => {
            event.preventDefault();
            const submitButton = subscribeForm.querySelector('button[type="submit"]');
            submitButton.disabled = true;
            submitButton.textContent = 'Отправка…';
            try {
                const recipient = window.siteContent && window.siteContent.subscriptionEmail;
                if (!recipient || recipient.includes('example.com')) {
                    throw new Error('Подписка пока не настроена. Владелец сайта добавит адрес получателя и включит форму.');
                }
                const response = await fetch(`https://formsubmit.co/ajax/${encodeURIComponent(recipient)}`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Accept': 'application/json'
                    },
                    body: JSON.stringify({
                        email: subscribeForm.elements.email.value,
                        _subject: 'Запрос на подписку — Gurbani in Russian',
                        _template: 'table'
                    })
                });
                const data = await response.json();
                if (!response.ok || !data.success) throw new Error(data.message || 'Не удалось отправить форму. Попробуйте ещё раз.');
                subscribeMessage.textContent = 'Спасибо! Ваш запрос отправлен владельцу сайта.';
                subscribeForm.reset();
            } catch (error) {
                subscribeMessage.textContent = error.message || 'Не удалось отправить форму. Попробуйте ещё раз.';
            } finally {
                submitButton.disabled = false;
                submitButton.textContent = 'Подписаться';
                subscribeDialog.hidden = false;
                subscribeDialog.querySelector('.subscribe-dialog-ok').focus();
            }
        });
    }

    if (window.siteContent) {
        // Populate text content
        document.querySelectorAll("[data-content]").forEach(el => {
            const key = el.getAttribute("data-content");
            if (window.siteContent[key]) {
                el.textContent = window.siteContent[key];
            }
        });

        // Populate attribute content (like iframe src)
        document.querySelectorAll("[data-attr-content]").forEach(el => {
            const key = el.getAttribute("data-attr-content");
            const attrName = el.getAttribute("data-attr-name");
            if (window.siteContent[key] && attrName) {
                el.setAttribute(attrName, window.siteContent[key]);
            }
        });
    }

    // PDF Pagination logic
    const setupPdfPagination = (sectionId, iframeId, maxPages) => {
        const section = document.getElementById(sectionId);
        if (!section) return;

        const prevBtn = section.querySelector('.reader-controls button:first-of-type');
        const nextBtn = section.querySelector('.reader-controls button:last-of-type');
        const pageNumLabel = section.querySelector('.page-info b');
        const gotoInput = section.querySelector('.goto-input');
        const gotoBtn = section.querySelector('.goto-btn');

        if (!prevBtn || !nextBtn || !gotoInput || !gotoBtn) return;

        let currentPage = 1;

        const updatePage = (page) => {
            if (page < 1) page = 1;
            if (maxPages && page > maxPages) page = maxPages;
            currentPage = page;

            // Update UI
            if (pageNumLabel) pageNumLabel.textContent = currentPage;
            gotoInput.value = currentPage;

            // Find current iframe
            const currentIframe = document.getElementById(iframeId);
            if (!currentIframe) return;

            // Update iframe src with page hash
            const currentSrc = currentIframe.getAttribute('src') || '';
            const baseUrl = currentSrc.split('#')[0];
            const newSrc = baseUrl + '#page=' + currentPage;
            
            // To force the browser's native PDF viewer to navigate to the new page,
            // we clone the iframe and replace it, which forces a reload.
            const newIframe = currentIframe.cloneNode(true);
            newIframe.setAttribute('src', newSrc);
            currentIframe.parentNode.replaceChild(newIframe, currentIframe);
        };

        prevBtn.addEventListener('click', () => {
            updatePage(currentPage - 1);
        });

        nextBtn.addEventListener('click', () => {
            updatePage(currentPage + 1);
        });

        gotoBtn.addEventListener('click', () => {
            updatePage(parseInt(gotoInput.value) || 1);
        });
    };

    // Setup Rehras Pagination (59 pages max based on HTML)
    setupPdfPagination('tab04', 'docIframe', 59);

    // Setup Sukhmani Pagination
    setupPdfPagination('tab07', 'sukhmaniDocIframe', null);
});

