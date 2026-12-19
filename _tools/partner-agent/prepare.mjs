import { readFileSync } from 'node:fs';

const read = name => JSON.parse(readFileSync(new URL(name, import.meta.url), 'utf8'));
const settings = read('settings.json');
const leads = read('leads.json');
let sharedExperience = '';
try {
    sharedExperience = readFileSync(new URL('EXPERIENCE.md', import.meta.url), 'utf8');
} catch (error) {
    if (error.code !== 'ENOENT') throw error;
}
let partnerHistory = [];
try {
    partnerHistory = read('partner-history.local.json').partners;
    if (!Array.isArray(partnerHistory) || partnerHistory.some(row =>
        !row || typeof row.name !== 'string' || typeof row.status !== 'string' ||
        typeof row.excludeFromNewSearch !== 'boolean' || !Array.isArray(row.aliases) ||
        row.aliases.some(alias => typeof alias !== 'string'))) {
        throw new Error('В partner-history.local.json неверная структура.');
    }
} catch (error) {
    if (error.code !== 'ENOENT') throw error;
}
const historyExclusions = partnerHistory.filter(row => row.excludeFromNewSearch)
    .flatMap(row => [row.name, ...row.aliases]);
const today = process.argv[2] ?? new Intl.DateTimeFormat('sv-SE', {
    timeZone: settings.timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
}).format();
const date = new Date(today + 'T00:00:00Z');
if (!/^\d{4}-\d{2}-\d{2}$/.test(today) || !Number.isFinite(date.valueOf()) ||
    date.toISOString().slice(0, 10) !== today) {
    throw new Error('Укажите дату в формате YYYY-MM-DD');
}

const year = date.getUTCFullYear();
const day = today.slice(5);
const active = settings.seasons.filter(season => day >= season.from && day <= season.through)
    .map(season => {
        const holidayYear = year + (season.date < day ? 1 : 0);
        const holiday = Date.parse(holidayYear + '-' + season.date + 'T00:00:00Z');
        const daysUntil = (holiday - date.valueOf()) / 86400000;
        return { ...season, daysUntil, finalWindow: daysUntil <= season.finalDays };
    });

console.log(JSON.stringify({
    date: today,
    sharedExperience,
    territory: settings.territory,
    segments: settings.segments,
    batchSize: settings.batchSize,
    excludedCompanies: [...new Set([...settings.exclude, ...historyExclusions])],
    previousPartnerWork: partnerHistory.map(({ name, status }) => ({ name, status })),
    existingLeads: leads.map(({ name, source, status, feedback }) => ({ name, source, status, feedback })),
    approvedDrafts: leads.filter(lead => ['подходит', 'ответили', 'договорились'].includes(lead.status))
        .slice(-10).map(({ name, draft }) => ({ name, draft })),
    offers: { active, yearRound: settings.yearRound },
    partnerTerms: settings.partnerTerms
}, null, 2));
