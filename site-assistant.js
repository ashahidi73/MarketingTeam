(function () {
    if (window.__MarketingSiteAssistantLoaded) return;
    window.__MarketingSiteAssistantLoaded = true;

    const knowledgeBase = Array.isArray(window.MarketingSiteAssistantData) ? window.MarketingSiteAssistantData : [];

    const quickReplies = [
        'ما هي أحدث العروض؟',
        'ما هي الخدمات المتاحة؟',
        'أخبار التغطية',
        'فعاليات الشركة',
        'أين أجد الخطوط الرسمية؟',
        'مقالات التسويق'
    ];

    const directRoutes = [
        {
            keys: ['مكتبة الصور', 'الصور الرسمية', 'photobrand', 'photo brand'],
            targetId: 'brand-photos',
            text: 'هذه هي مكتبة الصور داخل Brand Lab.'
        },
        {
            keys: ['مكتبة الفيديو', 'مكتبة الفيديوهات', 'الفيديوهات الرسمية', 'brandvideo', 'brand video'],
            targetId: 'brand-videos',
            text: 'هذه هي مكتبة الفيديو داخل Brand Lab.'
        },
        {
            keys: ['مكتبة الأيقونات', 'مكتبة الايقونات', 'brandicons', 'brand icons'],
            targetId: 'brand-icons',
            text: 'هذه هي مكتبة الأيقونات داخل Brand Lab.'
        },
        {
            keys: ['مكتبة المستندات', 'المستندات الرسمية', 'الخطوط الرسمية', 'الشعارات الرسمية', 'powerpoint'],
            targetId: 'brand-docs',
            text: 'هذا هو قسم المستندات الرسمية داخل Brand Lab.'
        }
    ];

    const categoryPresets = [
        {
            keys: ['العروض', 'جديد', 'جديد التسويق', 'باقه', 'باقات'],
            filter: (item) => item.group === 'جديد التسويق',
            text: 'هذه أبرز نتائج جديد التسويق الحالية داخل الموقع.'
        },
        {
            keys: ['الخدمات', 'خدمه', 'يو اب', 'youapp', 'واصل', '144', 'تجوال', 'التجوال', 'roaming', 'طمنهم عليك'],
            filter: (item) => item.group === 'الخدمات',
            text: 'هذه أبرز الخدمات الموجودة حالياً داخل الموقع.'
        },
        {
            keys: ['التغطيه', 'التغطية', 'الشبكه', 'الشبكة', 'huawei', 'محطه', 'محطة', 'تجوال', 'التجوال', 'roaming', 'طمنهم عليك'],
            filter: (item) => item.group === 'التغطية',
            text: 'هذه أحدث أخبار التغطية وتطوير الشبكة داخل الموقع.'
        },
        {
            keys: ['الفعاليات', 'فعاليه', 'فعالية', 'الرعايات', 'الرعايه', 'بطوله', 'بطولة', 'مهرجان'],
            filter: (item) => item.group === 'الفعاليات',
            text: 'هذه أبرز الفعاليات والرعايات المعروضة داخل الموقع.'
        },
        {
            keys: ['brand lab', 'brandlab', 'براند لاب'],
            filter: (item) => item.group === 'Brand Lab',
            text: 'هذه أهم العناصر المتاحة داخل Brand Lab.'
        },
        {
            keys: ['المقالات', 'مقال', 'الاستراتيجيات', 'خطة الانتشار', 'القنوات', 'الرسالة التسويقية'],
            filter: (item) => item.group === 'المقالات',
            text: 'هذه المقالات والمحاور المعرفية الموجودة داخل الموقع.'
        }
    ];

    const ui = {
        isOpen: false,
        messages: []
    };

    const normalizeText = (value = '') => value
        .toLowerCase()
        .normalize('NFKD')
        .replace(/[\u0610-\u061A\u064B-\u065F\u06D6-\u06ED]/g, '')
        .replace(/[أإآ]/g, 'ا')
        .replace(/ؤ/g, 'و')
        .replace(/ئ/g, 'ي')
        .replace(/ى/g, 'ي')
        .replace(/ة/g, 'ه')
        .replace(/[^a-z0-9\u0600-\u06ff\s]/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();

    const createElement = (tag, className, text) => {
        const element = document.createElement(tag);
        if (className) element.className = className;
        if (typeof text === 'string') element.textContent = text;
        return element;
    };

    const isGreeting = (query) => {
        const normalized = normalizeText(query);
        return ['مرحبا', 'اهلا', 'أهلا', 'سلام', 'هلا', 'hello', 'hi'].some((item) => normalized.includes(normalizeText(item)));
    };

    const isCapabilityQuestion = (query) => {
        const normalized = normalizeText(query);
        return ['من انت', 'من أنت', 'ماذا تستطيع', 'وش تقدر', 'ما الذي تفعله', 'كيف تساعدني', 'ما الذي تستطيع فعله'].some((item) => normalized.includes(normalizeText(item)));
    };

    const getSearchableText = (item) => normalizeText([
        item.title,
        item.subtitle,
        item.summary,
        item.answer,
        item.group,
        ...(item.keywords || [])
    ].join(' '));

    const searchKnowledge = (query) => {
        const normalizedQuery = normalizeText(query);
        if (!normalizedQuery) return [];

        const terms = normalizedQuery.split(' ').filter(Boolean);

        return knowledgeBase
            .map((item) => {
                const searchableText = getSearchableText(item);
                const titleText = normalizeText(item.title);
                const subtitleText = normalizeText(item.subtitle || '');
                const keywordText = normalizeText((item.keywords || []).join(' '));
                const summaryText = normalizeText(item.summary || '');
                const answerText = normalizeText(item.answer || '');

                const phraseMatch = searchableText.includes(normalizedQuery);
                const allTermsMatch = terms.every((term) => searchableText.includes(term));
                const anyTitleMatch = terms.some((term) => titleText.includes(term) || keywordText.includes(term));

                if (!phraseMatch && !allTermsMatch && !anyTitleMatch) {
                    return null;
                }

                let score = 0;

                if (titleText.includes(normalizedQuery)) score += 85;
                if (subtitleText.includes(normalizedQuery)) score += 48;
                if (keywordText.includes(normalizedQuery)) score += 44;
                if (summaryText.includes(normalizedQuery)) score += 24;
                if (answerText.includes(normalizedQuery)) score += 16;
                if (phraseMatch) score += 18;
                if (allTermsMatch) score += 24;

                terms.forEach((term) => {
                    if (titleText.includes(term)) score += 18;
                    if (subtitleText.includes(term)) score += 10;
                    if (keywordText.includes(term)) score += 12;
                    if (summaryText.includes(term)) score += 6;
                    if (answerText.includes(term)) score += 4;
                });

                return { ...item, score };
            })
            .filter(Boolean)
            .sort((a, b) => b.score - a.score || a.title.localeCompare(b.title, 'ar'));
    };

    const matchPreset = (query) => {
        const normalizedQuery = normalizeText(query);
        if (!normalizedQuery) return null;

        return categoryPresets.find((preset) => preset.keys.some((key) => normalizedQuery.includes(normalizeText(key))));
    };

    const getWelcomeMessage = () => ({
        role: 'assistant',
        text: 'أنا مساعد الموقع، ومختص فقط بالمعلومات الموجودة هنا. يمكنك سؤالي عن جديد التسويق، الخدمات، التغطية، الفعاليات، Brand Lab، أو المقالات التسويقية.',
        results: []
    });

    const findKnowledgeItem = (id) => knowledgeBase.find((item) => item.id === id) || null;

    const matchDirectRoute = (query) => {
        const normalizedQuery = normalizeText(query);
        if (!normalizedQuery) return null;

        const matchedRoute = directRoutes.find((route) => route.keys.some((key) => normalizedQuery.includes(normalizeText(key))));
        if (!matchedRoute) return null;

        const matchedItem = findKnowledgeItem(matchedRoute.targetId);
        if (!matchedItem) return null;

        return {
            role: 'assistant',
            text: matchedRoute.text,
            results: [matchedItem]
        };
    };

    const buildAssistantResponse = (query) => {
        if (!query.trim()) {
            return {
                role: 'assistant',
                text: 'اكتب سؤالك وسأجيبك من محتوى الموقع فقط. يمكنك مثلاً أن تسأل عن باقة، خدمة، خبر تغطية، فعالية، أو موقع الخطوط والشعارات.',
                results: []
            };
        }

        if (isGreeting(query)) {
            return {
                role: 'assistant',
                text: 'مرحباً. أنا موجود لمساعدتك في محتوى هذا الموقع فقط. يمكنك أن تسألني عن العروض، الخدمات، التغطية، الفعاليات، Brand Lab، أو المقالات التسويقية.',
                results: []
            };
        }

        if (isCapabilityQuestion(query)) {
            return {
                role: 'assistant',
                text: 'أستطيع إرشادك إلى المعلومات الموجودة داخل الموقع فقط، مثل تفاصيل العروض وأكواد الشراء، الخدمات والرموز السريعة، أخبار التغطية، الفعاليات، وأماكن الخطوط والشعارات والمكتبات داخل Brand Lab.',
                results: []
            };
        }

        const directRouteResponse = matchDirectRoute(query);
        if (directRouteResponse) {
            return directRouteResponse;
        }

        const preset = matchPreset(query);
        if (preset && normalizeText(query).split(' ').length <= 5) {
            const presetResults = knowledgeBase.filter(preset.filter).slice(0, 4);
            if (presetResults.length) {
                return {
                    role: 'assistant',
                    text: preset.text,
                    results: presetResults
                };
            }
        }

        const results = searchKnowledge(query);

        if (!results.length) {
            return {
                role: 'assistant',
                text: 'لم أجد نتيجة مطابقة داخل محتوى الموقع. أنا مختص فقط بالمعلومات المعروضة هنا، لذلك جرّب اسم عرض أو خدمة أو خبر أو قسم مثل Brand Lab أو أحد عناوين المقالات.',
                results: []
            };
        }

        const topResult = results[0];
        const extraResults = results.slice(1, 3);

        return {
            role: 'assistant',
            text: topResult.answer || 'وجدت لك أقرب نتيجة داخل الموقع.',
            results: [topResult, ...extraResults]
        };
    };

    const injectStyles = () => {
        if (document.getElementById('marketing-site-assistant-styles')) return;

        const style = document.createElement('style');
        style.id = 'marketing-site-assistant-styles';
        style.textContent = `
            #marketing-site-assistant-root {
                position: fixed;
                left: 24px;
                bottom: 24px;
                z-index: 9999;
                direction: rtl;
                font-family: 'Cairo', sans-serif;
            }

            .msa-launcher {
                display: inline-flex;
                align-items: center;
                gap: 10px;
                border: 0;
                border-radius: 999px;
                background: linear-gradient(135deg, #111214 0%, #000000 100%);
                color: #ffcc4e;
                padding: 14px 18px;
                box-shadow: 0 20px 45px rgba(0, 0, 0, 0.28);
                cursor: pointer;
                font: inherit;
            }

            .msa-launcher-badge {
                display: inline-flex;
                align-items: center;
                justify-content: center;
                width: 44px;
                height: 44px;
                border-radius: 50%;
                background: #ffcc4e;
                color: #0f0f10;
                box-shadow: inset 0 0 0 1px rgba(0, 0, 0, 0.08);
            }

            .msa-launcher-copy {
                display: flex;
                flex-direction: column;
                align-items: flex-start;
                line-height: 1.3;
            }

            .msa-launcher-copy strong {
                color: #ffffff;
                font-size: 14px;
                font-weight: 800;
            }

            .msa-launcher-copy span {
                color: rgba(255, 255, 255, 0.72);
                font-size: 12px;
                font-weight: 700;
            }

            .msa-panel {
                width: min(390px, calc(100vw - 32px));
                height: min(620px, calc(100vh - 110px));
                display: none;
                flex-direction: column;
                overflow: hidden;
                border-radius: 32px;
                background: linear-gradient(180deg, rgba(255, 255, 255, 0.96), rgba(255, 248, 222, 0.98));
                box-shadow: 0 26px 80px rgba(0, 0, 0, 0.24);
                border: 1px solid rgba(255, 255, 255, 0.62);
                backdrop-filter: blur(14px);
            }

            .msa-panel.is-open {
                display: flex;
            }

            .msa-header {
                padding: 18px 18px 16px;
                background:
                    radial-gradient(circle at top right, rgba(255, 204, 78, 0.34), transparent 42%),
                    linear-gradient(135deg, #111214 0%, #000000 100%);
                color: #ffffff;
            }

            .msa-header-row {
                display: flex;
                align-items: center;
                justify-content: space-between;
                gap: 12px;
            }

            .msa-brand {
                display: flex;
                align-items: center;
                gap: 12px;
                min-width: 0;
            }

            .msa-brand-mark {
                width: 48px;
                height: 48px;
                border-radius: 16px;
                display: inline-flex;
                align-items: center;
                justify-content: center;
                background: #ffcc4e;
                color: #0f0f10;
                flex: 0 0 auto;
            }

            .msa-brand-copy {
                min-width: 0;
            }

            .msa-brand-copy strong {
                display: block;
                color: #ffffff;
                font-size: 16px;
                font-weight: 900;
            }

            .msa-brand-copy span {
                display: block;
                margin-top: 3px;
                color: rgba(255, 255, 255, 0.72);
                font-size: 12px;
                font-weight: 700;
            }

            .msa-close {
                width: 40px;
                height: 40px;
                border: 0;
                border-radius: 50%;
                background: rgba(255, 255, 255, 0.08);
                color: #ffffff;
                cursor: pointer;
                font: inherit;
            }

            .msa-intro {
                margin-top: 14px;
                color: rgba(255, 255, 255, 0.82);
                font-size: 13px;
                line-height: 1.8;
            }

            .msa-quick-row {
                display: flex;
                flex-wrap: wrap;
                gap: 8px;
                padding: 14px 18px 0;
            }

            .msa-chip {
                border: 0;
                border-radius: 999px;
                background: #fff1bb;
                color: #0f0f10;
                padding: 9px 12px;
                font: inherit;
                font-size: 12px;
                font-weight: 800;
                cursor: pointer;
            }

            .msa-body {
                flex: 1;
                overflow-y: auto;
                padding: 16px 18px;
                display: flex;
                flex-direction: column;
                gap: 14px;
            }

            .msa-message {
                display: flex;
                flex-direction: column;
                gap: 8px;
            }

            .msa-message-user {
                align-items: flex-start;
            }

            .msa-message-assistant {
                align-items: flex-end;
            }

            .msa-bubble {
                max-width: 88%;
                border-radius: 22px;
                padding: 14px 16px;
                font-size: 14px;
                line-height: 1.9;
                word-break: break-word;
                box-shadow: 0 16px 28px rgba(15, 15, 16, 0.08);
            }

            .msa-message-user .msa-bubble {
                background: linear-gradient(135deg, #111214 0%, #000000 100%);
                color: #ffffff;
                border-bottom-right-radius: 10px;
            }

            .msa-message-assistant .msa-bubble {
                background: #ffffff;
                color: #111214;
                border-bottom-left-radius: 10px;
                border: 1px solid rgba(15, 15, 16, 0.06);
            }

            .msa-results {
                display: grid;
                gap: 10px;
                width: 100%;
                max-width: 88%;
            }

            .msa-card {
                border-radius: 22px;
                background: #ffffff;
                border: 1px solid rgba(15, 15, 16, 0.08);
                padding: 14px;
                box-shadow: 0 14px 24px rgba(15, 15, 16, 0.08);
            }

            .msa-card-top {
                display: flex;
                align-items: flex-start;
                justify-content: space-between;
                gap: 10px;
            }

            .msa-card-group {
                display: inline-flex;
                padding: 5px 10px;
                border-radius: 999px;
                background: #fff1bb;
                color: #111214;
                font-size: 11px;
                font-weight: 900;
            }

            .msa-card-title {
                margin-top: 10px;
                color: #111214;
                font-size: 15px;
                font-weight: 900;
                line-height: 1.7;
            }

            .msa-card-subtitle {
                margin-top: 5px;
                color: #8c6a00;
                font-size: 12px;
                font-weight: 800;
            }

            .msa-card-summary {
                margin-top: 10px;
                color: #4b5563;
                font-size: 13px;
                line-height: 1.8;
            }

            .msa-card-link {
                display: inline-flex;
                align-items: center;
                justify-content: center;
                margin-top: 12px;
                padding: 10px 14px;
                border-radius: 999px;
                background: #111214;
                color: #ffcc4e;
                font-size: 12px;
                font-weight: 900;
                text-decoration: none;
            }

            .msa-footer {
                border-top: 1px solid rgba(15, 15, 16, 0.08);
                padding: 14px 18px 18px;
                background: rgba(255, 255, 255, 0.72);
                backdrop-filter: blur(12px);
            }

            .msa-form {
                display: flex;
                align-items: flex-end;
                gap: 10px;
            }

            .msa-input {
                flex: 1;
                resize: none;
                min-height: 50px;
                max-height: 110px;
                border-radius: 20px;
                border: 1px solid rgba(15, 15, 16, 0.08);
                background: #ffffff;
                color: #111214;
                padding: 13px 15px;
                font: inherit;
                font-size: 14px;
                line-height: 1.7;
                outline: none;
            }

            .msa-input::placeholder {
                color: rgba(17, 18, 20, 0.45);
            }

            .msa-send {
                width: 50px;
                height: 50px;
                border: 0;
                border-radius: 18px;
                background: #ffcc4e;
                color: #111214;
                font: inherit;
                font-size: 15px;
                font-weight: 900;
                cursor: pointer;
                flex: 0 0 auto;
            }

            .msa-footnote {
                margin-top: 8px;
                color: #6b7280;
                font-size: 11px;
                line-height: 1.7;
            }

            @media (max-width: 640px) {
                #marketing-site-assistant-root {
                    left: 12px;
                    right: 12px;
                    bottom: 12px;
                }

                .msa-panel {
                    width: 100%;
                    height: min(72vh, 640px);
                }

                .msa-launcher {
                    width: 100%;
                    justify-content: center;
                }
            }
        `;

        document.head.appendChild(style);
    };

    const injectSvgSprite = () => {
        if (document.getElementById('marketing-site-assistant-sprite')) return;

        const sprite = document.createElement('div');
        sprite.id = 'marketing-site-assistant-sprite';
        sprite.setAttribute('hidden', '');
        sprite.innerHTML = `
            <svg xmlns="http://www.w3.org/2000/svg" style="display:none">
                <symbol id="msa-bot" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M12 2v4"></path>
                    <path d="M8 4h8"></path>
                    <rect x="4" y="8" width="16" height="11" rx="4"></rect>
                    <path d="M9 13h.01"></path>
                    <path d="M15 13h.01"></path>
                    <path d="M8 17h8"></path>
                </symbol>
                <symbol id="msa-close" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M18 6 6 18"></path>
                    <path d="m6 6 12 12"></path>
                </symbol>
                <symbol id="msa-send" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M22 2 11 13"></path>
                    <path d="m22 2-7 20-4-9-9-4Z"></path>
                </symbol>
                <symbol id="msa-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M19 12H5"></path>
                    <path d="m12 19-7-7 7-7"></path>
                </symbol>
            </svg>
        `;

        document.body.appendChild(sprite);
    };

    const saveHistory = () => {
        try {
            window.sessionStorage.setItem('marketingSiteAssistantHistory', JSON.stringify(ui.messages));
        } catch (error) {
            // Ignore storage failures.
        }
    };

    const loadHistory = () => {
        try {
            const raw = window.sessionStorage.getItem('marketingSiteAssistantHistory');
            if (!raw) return null;
            const parsed = JSON.parse(raw);
            return Array.isArray(parsed) ? parsed : null;
        } catch (error) {
            return null;
        }
    };

    const appendMessage = (message, shouldPersist = true) => {
        ui.messages.push(message);
        renderMessages();
        if (shouldPersist) saveHistory();
    };

    const renderMessages = () => {
        ui.body.innerHTML = '';

        ui.messages.forEach((message) => {
            const wrapper = createElement('div', `msa-message ${message.role === 'user' ? 'msa-message-user' : 'msa-message-assistant'}`);
            const bubble = createElement('div', 'msa-bubble', message.text);
            wrapper.appendChild(bubble);

            if (Array.isArray(message.results) && message.results.length) {
                const results = createElement('div', 'msa-results');
                message.results.forEach((item) => {
                    const card = createElement('div', 'msa-card');
                    const top = createElement('div', 'msa-card-top');
                    const group = createElement('span', 'msa-card-group', item.group);
                    top.appendChild(group);
                    card.appendChild(top);

                    card.appendChild(createElement('div', 'msa-card-title', item.title));

                    if (item.subtitle) {
                        card.appendChild(createElement('div', 'msa-card-subtitle', item.subtitle));
                    }

                    card.appendChild(createElement('div', 'msa-card-summary', item.summary));

                    const link = createElement('a', 'msa-card-link', 'افتح التفاصيل');
                    link.href = item.href;
                    link.innerHTML = '<span>افتح التفاصيل</span> <svg width="14" height="14" aria-hidden="true"><use href="#msa-arrow"></use></svg>';
                    card.appendChild(link);

                    results.appendChild(card);
                });
                wrapper.appendChild(results);
            }

            ui.body.appendChild(wrapper);
        });

        ui.body.scrollTop = ui.body.scrollHeight;
    };

    const handleSubmit = () => {
        const value = ui.input.value.trim();
        if (!value) return;

        appendMessage({ role: 'user', text: value, results: [] }, false);
        const response = buildAssistantResponse(value);
        appendMessage(response);
        ui.input.value = '';
        ui.input.style.height = '50px';
        saveHistory();
    };

    const renderRoot = () => {
        const root = createElement('div');
        root.id = 'marketing-site-assistant-root';

        const panel = createElement('div', 'msa-panel');
        panel.innerHTML = `
            <div class="msa-header">
                <div class="msa-header-row">
                    <div class="msa-brand">
                        <div class="msa-brand-mark">
                            <svg width="24" height="24" aria-hidden="true"><use href="#msa-bot"></use></svg>
                        </div>
                        <div class="msa-brand-copy">
                            <strong>مساعد الموقع</strong>
                            <span>مختص بالمعلومات الموجودة هنا فقط</span>
                        </div>
                    </div>
                    <button type="button" class="msa-close" aria-label="إغلاق المساعد">
                        <svg width="20" height="20" aria-hidden="true"><use href="#msa-close"></use></svg>
                    </button>
                </div>
                <div class="msa-intro">
                    اسألني عن العروض والخدمات والتغطية والفعاليات وBrand Lab والمقالات، وسأجيبك من محتوى الموقع فقط.
                </div>
            </div>
            <div class="msa-quick-row"></div>
            <div class="msa-body"></div>
            <div class="msa-footer">
                <div class="msa-form">
                    <textarea class="msa-input" rows="1" placeholder="اكتب سؤالك هنا..."></textarea>
                    <button type="button" class="msa-send" aria-label="إرسال">
                        <svg width="18" height="18" aria-hidden="true"><use href="#msa-send"></use></svg>
                    </button>
                </div>
                <div class="msa-footnote">
                    هذا المساعد لا يجيب إلا من المعلومات المتوفرة داخل الموقع.
                </div>
            </div>
        `;

        const launcher = createElement('button', 'msa-launcher');
        launcher.type = 'button';
        launcher.setAttribute('aria-label', 'فتح مساعد الموقع');
        launcher.innerHTML = `
            <span class="msa-launcher-badge">
                <svg width="22" height="22" aria-hidden="true"><use href="#msa-bot"></use></svg>
            </span>
            <span class="msa-launcher-copy">
                <strong>مساعد الموقع</strong>
                <span>اسألني عن أي قسم</span>
            </span>
        `;

        root.appendChild(panel);
        root.appendChild(launcher);
        document.body.appendChild(root);

        ui.root = root;
        ui.panel = panel;
        ui.launcher = launcher;
        ui.body = panel.querySelector('.msa-body');
        ui.input = panel.querySelector('.msa-input');
        ui.send = panel.querySelector('.msa-send');
        ui.close = panel.querySelector('.msa-close');
        ui.quickRow = panel.querySelector('.msa-quick-row');

        quickReplies.forEach((label) => {
            const chip = createElement('button', 'msa-chip', label);
            chip.type = 'button';
            chip.addEventListener('click', () => {
                ui.input.value = label;
                handleSubmit();
            });
            ui.quickRow.appendChild(chip);
        });

        launcher.addEventListener('click', () => {
            ui.isOpen = !ui.isOpen;
            panel.classList.toggle('is-open', ui.isOpen);
            launcher.style.display = ui.isOpen ? 'none' : 'inline-flex';
            if (ui.isOpen) {
                ui.input.focus();
                ui.body.scrollTop = ui.body.scrollHeight;
            }
        });

        ui.close.addEventListener('click', () => {
            ui.isOpen = false;
            panel.classList.remove('is-open');
            launcher.style.display = 'inline-flex';
        });

        ui.send.addEventListener('click', handleSubmit);

        ui.input.addEventListener('keydown', (event) => {
            if (event.key === 'Enter' && !event.shiftKey) {
                event.preventDefault();
                handleSubmit();
            }
        });

        ui.input.addEventListener('input', () => {
            ui.input.style.height = '50px';
            ui.input.style.height = `${Math.min(ui.input.scrollHeight, 110)}px`;
        });
    };

    const init = () => {
        injectStyles();
        injectSvgSprite();
        renderRoot();

        const history = loadHistory();
        if (history && history.length) {
            ui.messages = history;
        } else {
            ui.messages = [getWelcomeMessage()];
            saveHistory();
        }

        renderMessages();
    };

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init, { once: true });
    } else {
        init();
    }
})();
