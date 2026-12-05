(function () {
    const endpoint = "https://nvjzmbyexqnosmjyqmsp.supabase.co";
    const key = "sb_publishable_kuj6WL4Yx65mwQkr3bFzgg_9OXTjUOV";
    const login = document.getElementById("analytics-login");
    const report = document.getElementById("analytics-report");
    const period = document.getElementById("analytics-period");
    const totals = document.getElementById("analytics-totals");
    const pages = document.getElementById("analytics-pages");
    const visitors = document.getElementById("analytics-visitors");
    const recent = document.getElementById("analytics-recent");
    const more = document.getElementById("analytics-more");
    const pagesStatus = document.getElementById("analytics-pages-status");
    const moscowTime = new Intl.DateTimeFormat("ru-RU", {
        dateStyle: "short", timeStyle: "medium", timeZone: "Europe/Moscow"
    });
    const status = document.getElementById("analytics-status");
    const labels = {
        click_call: "Клики по телефону",
        click_telegram: "Telegram", click_whatsapp: "WhatsApp", click_max: "MAX",
        click_sms: "SMS", open_order_form: "Открытия формы",
        submit_order_form: "Заявки приняты Formspree",
        open_service: "Открытия карточек", click_discount: "Клики по скидкам"
    };
    let token = "";
    let requestId = 0;

    function request(path, body) {
        const headers = { apikey: key, "Content-Type": "application/json" };
        if (token) headers.Authorization = "Bearer " + token;
        return fetch(endpoint + path, {
            method: "POST", headers, body: JSON.stringify(body), credentials: "omit"
        });
    }

    function logout() {
        token = "";
        requestId++;
        totals.replaceChildren();
        clearPageViews();
        report.hidden = true;
        login.hidden = false;
        status.textContent = "";
    }

    function clearPageViews() {
        visitors.textContent = "";
        pages.replaceChildren();
        recent.replaceChildren();
        more.hidden = true;
        more.disabled = false;
        pagesStatus.textContent = "";
    }

    function addRow(list, text) {
        const row = document.createElement("li");
        row.textContent = text;
        list.append(row);
    }

    async function loadPageViews(id, offset) {
        more.disabled = true;
        pagesStatus.textContent = "Загружаю просмотры…";
        try {
            const response = await request("/rest/v1/rpc/site_analytics_page_views", {
                p_days: +period.value, p_offset: offset
            });
            if (!response.ok) throw new Error();
            const data = await response.json();
            if (id !== requestId) return;
            if (offset === 0) {
                visitors.textContent = Number(data.visitors).toLocaleString("ru-RU");
                for (const row of data.pages) {
                    addRow(pages, row.page_path + " — " + Number(row.views).toLocaleString("ru-RU"));
                }
            }
            for (const row of data.recent.slice(0, 50)) {
                addRow(recent, moscowTime.format(new Date(row.occurred_at)) + " — " + row.page_path);
            }
            more.hidden = data.recent.length <= 50;
            pagesStatus.textContent = recent.childElementCount ? "" : "За этот период просмотров нет.";
        } catch {
            if (id === requestId) pagesStatus.textContent = "Журнал просмотров недоступен. Проверьте настройку в Supabase.";
        } finally {
            if (id === requestId) more.disabled = false;
        }
    }

    async function refresh() {
        if (!token) return;
        const id = ++requestId;
        status.textContent = "Загружаю статистику…";
        totals.replaceChildren();
        clearPageViews();
        try {
            const response = await request("/rest/v1/rpc/site_analytics_report", { p_days: +period.value });
            if (id !== requestId) return;
            if (response.status === 401) {
                logout();
                status.textContent = "Сессия истекла. Войдите снова.";
                return;
            }
            if (!response.ok) throw new Error();
            const rows = await response.json();
            if (id !== requestId) return;
            const counts = new Map(rows.map(row => [row.event_name, row.total]));
            for (const [event, label] of Object.entries(labels)) {
                const title = document.createElement("dt");
                const number = document.createElement("dd");
                title.textContent = label;
                number.textContent = Number(counts.get(event) || 0).toLocaleString("ru-RU");
                totals.append(title, number);
            }
            status.textContent = "";
            await loadPageViews(id, 0);
        } catch {
            if (id === requestId) status.textContent = "Отчёт недоступен. Проверьте настройку прав в Supabase.";
        }
    }

    login.addEventListener("submit", async event => {
        event.preventDefault();
        const button = login.querySelector("button");
        button.disabled = true;
        status.textContent = "Выполняю вход…";
        try {
            const response = await request("/auth/v1/token?grant_type=password", {
                email: login.elements.email.value.trim(),
                password: login.elements.password.value
            });
            if (!response.ok) throw new Error();
            token = (await response.json()).access_token;
            login.hidden = true;
            report.hidden = false;
            await refresh();
        } catch {
            status.textContent = "Вход не выполнен. Проверьте email и пароль.";
        } finally {
            login.elements.password.value = "";
            button.disabled = false;
        }
    });

    period.addEventListener("change", refresh);
    more.addEventListener("click", () => loadPageViews(requestId, recent.childElementCount));
    document.getElementById("analytics-refresh").addEventListener("click", refresh);
    document.getElementById("analytics-logout").addEventListener("click", logout);
})();
