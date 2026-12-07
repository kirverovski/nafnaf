const area = '43.37,39.42,43.80,40.22';
const query = `[out:json][timeout:35];(
  nwr["tourism"~"^(hotel|resort)$"]["name"]["website"](${area});
  nwr["tourism"~"^(hotel|resort)$"]["name"]["contact:website"](${area});
  nwr["leisure"~"^(indoor_play|amusement_arcade)$"]["name"](${area});
  nwr["tourism"="theme_park"]["name"](${area});
  nwr["amenity"~"^(events_venue|community_centre)$"]["name"](${area});
);out tags;`;

export async function searchMap(context, leads, { nameKey, urlKey }) {
    const url = new URL('https://overpass.private.coffee/api/interpreter');
    url.searchParams.set('data', query);
    const response = await fetch(url, { signal: AbortSignal.timeout(55000) });
    if (!response.ok) throw new Error(`Overpass вернул HTTP ${response.status}. Повторите позже.`);
    const data = await response.json();
    if (!Array.isArray(data.elements) || data.remark) {
        throw new Error('Overpass не вернул полную подборку. Журнал сохранён без изменений.');
    }

    const names = new Set([...leads.map(lead => lead.name), ...context.excludedCompanies].map(nameKey));
    const knownLinks = new Set(leads.flatMap(lead => [urlKey(lead.source), urlKey(lead.contact)]).filter(Boolean));
    const newYear = context.offers.active.find(season => season.name === 'Новый год');
    const candidates = data.elements.flatMap(({ id, type, tags = {} }) => {
        const name = (tags['name:ru'] || tags.name || '').trim();
        const website = tags['contact:website'] || tags.website;
        const websiteKey = urlKey(website);
        if (!name || !websiteKey || !['node', 'way', 'relation'].includes(type) || !Number.isInteger(id)) return [];
        const hotel = ['hotel', 'resort'].includes(tags.tourism);
        const childVenue = ['indoor_play', 'amusement_arcade'].includes(tags.leisure) || tags.tourism === 'theme_park';
        const segment = hotel ? 'семейный отель' : childVenue ? 'детский центр' : 'площадка для праздников';
        const segmentGroup = hotel ? 'семейные отели' : childVenue ? 'детские центры' : 'площадки для праздников';
        if (!context.segments.includes(segmentGroup)) return [];
        const source = `https://www.openstreetmap.org/${type}/${id}`;
        const label = hotel ? 'отель' : childVenue ? 'развлекательная площадка' : 'площадка для мероприятий';
        const offer = newYear ? (childVenue ? 'новогодний мастер-класс' : 'выездное новогоднее шоу')
            : (childVenue ? 'детский мастер-класс' : 'выездное шоу');
        const timing = newYear?.finalWindow
            ? ' Если на декабрь ещё остались даты, подскажите, какие день и время вам подходят.'
            : '';
        const question = timing ? '' : ' Подскажите, с кем можно обсудить такой формат?';
        const related = leads.filter(lead => lead.segment === segment);
        const positive = related.filter(lead => ['подходит', 'ответили', 'договорились'].includes(lead.status)).length;
        const negative = related.filter(lead => lead.status === 'не подходит').length;
        const feedbackWeight = (positive - negative) / (positive + negative + 2);
        return [{
            name, segment, source, contact: website, checked: context.date,
            reason: `На OpenStreetMap объект отмечен как ${label}. Семейную программу и актуальность контакта нужно проверить по сайту.`,
            offer,
            draft: `Здравствуйте! Мы команда NAF NAFIKI из Сочи. Для площадки «${name}» хотели бы предложить ${offer}.${timing}${question}`,
            status: 'новый', feedback: '', priority: (hotel ? 1 : 2) + feedbackWeight
        }];
    }).sort((a, b) => b.priority - a.priority || a.name.localeCompare(b.name, 'ru'));

    const added = [];
    for (const { priority, ...lead } of candidates) {
        const name = nameKey(lead.name);
        const links = [urlKey(lead.source), urlKey(lead.contact)];
        if (!name || names.has(name) || links.some(link => knownLinks.has(link))) continue;
        names.add(name);
        for (const link of links) knownLinks.add(link);
        added.push(lead);
        if (added.length >= context.batchSize) break;
    }
    return added;
}
