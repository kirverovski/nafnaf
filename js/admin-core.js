/* ============================================================================
   admin-core.js — ядро админ-панели NAF NAFIKI
   Точечная правка HTML-файлов сайта без полной пересборки: панель меняет только
   те значения, которые реально отредактированы, остальной файл остаётся
   байт-в-байт прежним. Работает и в браузере, и в Node.js — тесты в _tools/.
   ==========================================================================*/
(function (global, factory) {
  if (typeof module === 'object' && module.exports) { module.exports = factory(); }
  else { global.NNAdminCore = factory(); }
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var VOID = { area: 1, base: 1, br: 1, col: 1, embed: 1, hr: 1, img: 1, input: 1, link: 1, meta: 1, param: 1, source: 1, track: 1, wbr: 1 };
  var RAWTEXT = { script: 1, style: 1, textarea: 1, title: 1 };

  var ENTITIES = {
    amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: '\u00a0',
    laquo: '\u00ab', raquo: '\u00bb', ndash: '\u2013', mdash: '\u2014', hellip: '\u2026',
    times: '\u00d7', divide: '\u00f7', copy: '\u00a9', reg: '\u00ae', trade: '\u2122',
    larr: '\u2190', rarr: '\u2192', middot: '\u00b7', euro: '\u20ac', num: '#', deg: '\u00b0',
    sect: '\u00a7', bull: '\u2022', shy: ''
  };

  function decodeEntities(s) {
    if (s == null) return '';
    return String(s).replace(/&(#\d+|#x[0-9a-fA-F]+|[a-zA-Z]+);/g, function (all, body) {
      if (body.charAt(0) === '#') {
        var code = body.charAt(1) === 'x' || body.charAt(1) === 'X'
          ? parseInt(body.slice(2), 16)
          : parseInt(body.slice(1), 10);
        if (isNaN(code)) return all;
        if (code > 0xFFFF) {
          code -= 0x10000;
          return String.fromCharCode(0xD800 + (code >> 10), 0xDC00 + (code & 0x3FF));
        }
        try { return String.fromCharCode(code); } catch (e) { return all; }
      }
      var named = ENTITIES[body];
      return named === undefined ? all : named;
    });
  }

  function escapeAmp(s) {
    return String(s).replace(/&(?!(?:#\d+|#x[0-9a-fA-F]+|[a-zA-Z]+);)/g, '&amp;');
  }

  function escapeText(s) {
    return escapeAmp(s).replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function escapePlainAttr(s) {
    return escapeAmp(s).replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function escapeHtmlAttr(s) {
    return escapeAmp(s).replace(/"/g, '&quot;');
  }

  function escapeRegExpStr(s) {
    return String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  /* ---------- токенизатор тегов ---------- */

  function parseTag(html, start) {
    var i = start + 1;
    var isClose = html.charAt(i) === '/';
    if (isClose) i++;
    var nameStart = i;
    while (i < html.length && /[^\s/>]/.test(html.charAt(i))) i++;
    if (i === nameStart) return null;
    var name = html.slice(nameStart, i).toLowerCase();
    var attrs = [];
    var selfClosing = false;

    for (;;) {
      while (i < html.length && /\s/.test(html.charAt(i))) i++;
      if (i >= html.length) return null;
      var ch = html.charAt(i);
      if (ch === '>') { i++; break; }
      if (ch === '/' && html.charAt(i + 1) === '>') { selfClosing = true; i += 2; break; }
      if (isClose) { i++; continue; }

      var anStart = i;
      while (i < html.length && /[^\s=/>]/.test(html.charAt(i))) i++;
      if (i === anStart) { i++; continue; }
      var attrName = html.slice(anStart, i).toLowerCase();

      var j = i;
      while (j < html.length && /\s/.test(html.charAt(j))) j++;
      if (html.charAt(j) !== '=') {
        attrs.push({ name: attrName, raw: null, start: anStart, end: i });
        i = j;
        continue;
      }
      i = j + 1;
      while (i < html.length && /\s/.test(html.charAt(i))) i++;
      var q = html.charAt(i);
      if (q === '"' || q === "'") {
        var vStart = i + 1;
        var vEnd = html.indexOf(q, vStart);
        if (vEnd < 0) return null;
        attrs.push({ name: attrName, raw: html.slice(vStart, vEnd), valueStart: vStart, valueEnd: vEnd, quote: q, start: anStart, end: vEnd + 1 });
        i = vEnd + 1;
      } else {
        var uvStart = i;
        while (i < html.length && /[^\s>]/.test(html.charAt(i))) i++;
        attrs.push({ name: attrName, raw: html.slice(uvStart, i), valueStart: uvStart, valueEnd: i, quote: null, start: anStart, end: i });
      }
    }
    return { type: isClose ? 'close' : 'open', name: name, start: start, end: i, attrs: attrs, selfClosing: selfClosing };
  }

  function scanTokens(html) {
    var tokens = [];
    var i = 0, n = html.length;
    while (i < n) {
      var lt = html.indexOf('<', i);
      if (lt < 0) break;
      if (html.substr(lt, 4) === '<!--') {
        var ce = html.indexOf('-->', lt + 4);
        if (ce < 0) ce = n - 3;
        tokens.push({ type: 'comment', start: lt, end: ce + 3 });
        i = ce + 3; continue;
      }
      var next = html.charAt(lt + 1);
      if (next === '/' || /[a-zA-Z]/.test(next)) {
        var parsed = parseTag(html, lt);
        if (parsed) {
          tokens.push(parsed); i = parsed.end;
          if (parsed.type === 'open' && RAWTEXT[parsed.name] && !parsed.selfClosing) {
            var re = new RegExp('</\\s*' + parsed.name + '\\s*>', 'i');
            var m = re.exec(html.slice(i));
            var rawEnd = m ? i + m.index : n;
            tokens.push({ type: 'raw', name: parsed.name, start: i, end: rawEnd });
            i = rawEnd;
          } continue;
        }
      }
      i = lt + 1;
    }
    return tokens;
  }

  function attrOf(token, name) {
    if (!token || !token.attrs) return null;
    for (var i = 0; i < token.attrs.length; i++) if (token.attrs[i].name === name) return token.attrs[i];
    return null;
  }

  function attrValueOf(token, name) {
    var a = attrOf(token, name);
    return a && a.raw != null ? a.raw : '';
  }

  function hasClass(token, cls) {
    return (' ' + attrValueOf(token, 'class') + ' ').indexOf(' ' + cls + ' ') >= 0;
  }

  var CARD_ATTRS = ['data-title', 'data-description', 'data-price', 'data-images', 'data-full'];

  function findCards(html) {
    var tokens = scanTokens(html), stack = [], cards = [];
    for (var k = 0; k < tokens.length; k++) {
      var t = tokens[k];
      if (t.type === 'open') {
        if (VOID[t.name] || t.selfClosing) continue;
        var isCard = (t.name === 'div' || t.name === 'article') && hasClass(t, 'card') && hasClass(t, 'service-card');
        stack.push({ token: t, isCard: isCard });
        if (RAWTEXT[t.name]) {
          var raw = null;
          for (var r = k + 1; r < tokens.length; r++) {
            if (tokens[r].type === 'raw' && tokens[r].name === t.name) { raw = tokens[r]; break; }
            if (tokens[r].type === 'close' && tokens[r].name === t.name) break;
          }
          if (raw) { while (k + 1 < tokens.length && tokens[k + 1].start < raw.end) k++; }
        }
      } else if (t.type === 'close') {
        for (var s = stack.length - 1; s >= 0; s--) {
          if (stack[s].token.name === t.name) {
            var popped = stack.splice(s, 1)[0];
            if (popped.isCard) cards.push({ open: popped.token, close: t, innerStart: popped.token.end, innerEnd: t.start });
            break;
          }
        }
      }
    }
    return cards;
  }

  function simpleTextInner(tokens, idx) {
    var open = tokens[idx];
    for (var i = idx + 1; i < tokens.length; i++) {
      var t = tokens[i];
      if (t.type === 'close' && t.name === open.name) return { start: open.end, end: t.start };
      if (t.type === 'open' && t.name === open.name && !VOID[t.name] && !t.selfClosing) {
        var depth = 1;
        for (var j = i + 1; j < tokens.length; j++) {
          var u = tokens[j];
          if (u.type === 'open' && u.name === open.name && !VOID[u.name] && !u.selfClosing) depth++;
          else if (u.type === 'close' && u.name === open.name) { depth--; if (!depth) return { start: open.end, end: u.start }; }
        }
        return null;
      }
      if (t.type === 'open' && (VOID[t.name] || t.selfClosing)) continue;
      if (t.type === 'open') return null;
    }
    return null;
  }

  function readCard(html, card, position) {
    var fields = {}, open = card.open;
    CARD_ATTRS.forEach(function (name) {
      var a = attrOf(open, name);
      if (!a || a.raw == null) return;
      var decoded = name === 'data-full' && open.name !== 'article' && !hasClass(open,'naf-admin-character') ? a.raw : decodeEntities(a.raw);
      fields['attr:' + name] = { kind: 'attr', name: name, value: decoded, raw: a.raw, start: a.valueStart, end: a.valueEnd, quote: a.quote };
    });
    var modern=open.name==='article' && hasClass(open,'quest-card');
    if((modern || hasClass(open,'naf-admin-character')) && fields['attr:data-full']) fields['attr:data-full'].encodedMarkup=true;
    var idAttr = attrOf(open, 'id');
    var innerHtml = html.slice(card.innerStart, card.innerEnd);
    var inner = scanTokens(innerHtml), off = card.innerStart;

    function addTextField(fieldId, tokenIdx) {
      var range = simpleTextInner(inner, tokenIdx);
      if (!range) return;
      fields[fieldId] = { kind: 'text', value: decodeEntities(innerHtml.slice(range.start, range.end)), raw: innerHtml.slice(range.start, range.end), start: off + range.start, end: off + range.end };
    }

    for (var i = 0; i < inner.length; i++) {
      var t = inner[i];
      if (t.type !== 'open') continue;
      if (t.name === 'h3' && !fields['text:h3']) addTextField('text:h3', i);
      if (hasClass(open, 'naf-admin-character') && t.name === 'span' && hasClass(t, 'character-name')) addTextField('text:h3', i);
      if (hasClass(open, 'naf-admin-character') && t.name === 'strong' && hasClass(t, 'catalog-card-price')) addTextField('__displayPrice', i);
      if (t.name === 'p' && !fields['text:p']) addTextField('text:p', i);
      if (t.name === 'img' && hasClass(t, 'card-img')) {
        ['src', 'alt'].forEach(function (name) {
          var a = attrOf(t, name);
          if (!a || a.raw == null) return;
          fields['img:' + name] = { kind: 'attr', name: name, value: decodeEntities(a.raw), raw: a.raw, start: off + a.valueStart, end: off + a.valueEnd, quote: a.quote };
        });
      }
      if (t.name === 'span' && (hasClass(t, 'service-card-info-pill-label') || hasClass(t, 'service-card-info-pill-value'))) {
        var range = simpleTextInner(inner, i);
        if (!range) continue;
        var label = hasClass(t, 'service-card-info-pill-label');
        var text = decodeEntities(innerHtml.slice(range.start, range.end));
        if (label) { fields['__lastPillLabel'] = { kind: 'meta', value: text }; }
        else {
          var key = fields['__lastPillLabel'] ? 'pill:' + fields['__lastPillLabel'].value : 'pill:' + text;
          fields[key] = { kind: 'text', value: text, raw: innerHtml.slice(range.start, range.end), start: off + range.start, end: off + range.end, label: fields['__lastPillLabel'] ? fields['__lastPillLabel'].value : '' };
        }
      }
    }
    delete fields['__lastPillLabel'];
    if(modern) {
      var m=/<strong><span class="service-card-info-pill-label" hidden>Цена<\/span>([^<]*)<\/strong>/.exec(innerHtml);
      if(m) {
        var a0=off+m.index+m[0].indexOf('</span>')+7;
        fields['pill:Цена']={kind:'text',value:decodeEntities(m[1]),raw:m[1],start:a0,end:a0+m[1].length,label:'Цена'};
      }
    }
    var displayPrice = fields.__displayPrice;
    delete fields.__displayPrice;
    return { catalogArticle:modern, pairedRates:/class="duo (?:compact|age)-rates"/.test(innerHtml), displayPrice: displayPrice || null, position: position, start: card.open.start, end: card.close.end, className: attrValueOf(card.open, 'class'), id: idAttr && idAttr.raw != null ? idAttr.raw : null, title: fields['attr:data-title'] ? fields['attr:data-title'].value : '', fields: fields };
  }

  function readCards(html) { return findCards(html).map(function (c, idx) { return readCard(html, c, idx); }); }

  function encodeFieldValue(field, value) {
    if (field.kind === 'attr') {
      if (field.name === 'data-full' && !field.encodedMarkup) return escapeHtmlAttr(value);
      return escapePlainAttr(value);
    }
    return escapeText(value);
  }

  function applyChanges(html, model, changes) {
    var edits = [], applied = [], skipped = [];
    if (model.displayPrice && changes && changes['attr:data-price'] != null) {
      var display = model.displayPrice, nextPrice = escapeText(changes['attr:data-price']);
      if (display.raw !== nextPrice) edits.push({ start: display.start, end: display.end, text: nextPrice });
    }
    Object.keys(changes || {}).forEach(function (fieldId) {
      var field = model.fields[fieldId], value = changes[fieldId];
      if (!field || field.kind === 'meta') { skipped.push(fieldId); return; }
      if (value === field.value) return;
      if (field.value === undefined || field.value === null) { skipped.push(fieldId); return; }
      var encoded = encodeFieldValue(field, value == null ? '' : String(value));
      if (encoded === field.raw) return;
      edits.push({ start: field.start, end: field.end, text: encoded });
      applied.push(fieldId);
    });
    return { html: applyEdits(html, edits), applied: applied, skipped: skipped };
  }

  // Linked catalog entries have a display, a search index and an order model.
  // Keep the low-level byte editor intact for legacy callers.
  function catalogEditable(model,key) {
    if(!model.catalogArticle && !model.pairedRates)return true;
    if(!model.catalogArticle)return key==='attr:data-description'||key==='attr:data-full';
    if(key==='attr:data-title'||key==='attr:data-description')return true;
    return key==='attr:data-price' && !model.pairedRates && !!model.fields['pill:Цена'] &&
      /^(?:от\s+)?\d[\d\s]*₽$/.test(model.fields[key].value);
  }
  function saveCatalog(html,model,input) {
    if(!model.catalogArticle && !model.pairedRates)return applyChanges(html,model,input);
    var changes={}, original=model.fields, id=model.id;
    Object.keys(input).forEach(function(k){
      if(original[k] && original[k].value===input[k])return;
      if(k==='pill:Цена' && input[k]===input['attr:data-price'])return;
      if(!catalogEditable(model,k))throw Error('Это поле связано с шаблоном программы. Измените его в исходных данных каталога.');
      changes[k]=input[k].trim();
      if(!changes[k])throw Error('Значение не должно быть пустым.');
    });
    if(!Object.keys(changes).length)return applyChanges(html,model,{});
    var title=changes['attr:data-title'],price=changes['attr:data-price'];
    if(title)changes['text:h3']=title;
    if(changes['attr:data-description'])changes['text:p']=changes['attr:data-description'];
    if(price){
      if(!/^(?:от\s+)?\d[\d\s]*₽$/.test(price))throw Error('Укажите цену в рублях, например 6 000 ₽.');
      changes['pill:Цена']=price;
    }
    var res=applyChanges(html,model,changes);
    if(res.skipped.length)throw Error('Не удалось обновить видимые поля карточки.');
    var out=res.html;
    if(title||price){
      var match=/window\.NAF_QUEST_DATA\s*=\s*(\{[\s\S]*?\})\s*;?\s*<\/script>/.exec(out);
      var data=match&&JSON.parse(match[1]), q=data&&data[id];
      if(!q||!q.options.length)throw Error('Проверьте параметры формы заказа.');
      var oldName=q.name;
      if(title){
        q.name=title;
        q.options.forEach(function(row){if(row[2].indexOf(oldName)===0)row[2]=title+row[2].slice(oldName.length);});
      }
      if(price){
        if(q.options.length!==1||q.animator||q.options[0][1].replace(/\s/g,'')!==original['attr:data-price'].value.replace(/\s/g,''))throw Error('Тарифы требуют отдельного изменения.');
        q.options[0][1]=price;
      }
      var start=match.index+match[0].indexOf(match[1]);
      // Replace only this object, keeping the other serialized cards byte-identical.
      var key=JSON.stringify(id), at=match[1].indexOf(key+':');
      if(at<0)throw Error('Нет записи программы.');
      var left=match[1].indexOf('{',at+key.length), depth=0, quoted=false, end=left;
      for(;end<match[1].length;end++){
        var c=match[1][end];
        if(quoted && c==='\\'){end++;continue;}
        if(c==='"')quoted=!quoted;
        if(!quoted&&c==='{')depth++;
        if(!quoted&&c==='}'&&!--depth)break;
      }
      if(left<0||end>=match[1].length)throw Error('Некорректная запись программы.');
      out=out.slice(0,start+left)+JSON.stringify(q).replace(/</g,'\\u003c')+out.slice(start+end+1);
      if(title){
        var opt=new RegExp('(<option value="'+escapeRegExpStr(id)+'">)[^<]*(</option>)');
        if(!opt.test(out))throw Error('Нет программы в списке заказа.');
        out=out.replace(opt,function(_,a,b){return a+escapeText(title)+b;});
      }
      if(price){
        var stop=out.indexOf('</article>',model.start);
        var fragment=out.slice(model.start,stop);
        if(stop<0||!/data-base="[^"]*"/.test(fragment))throw Error('Не найдена цена фильтра.');
        fragment=fragment.replace(/data-base="[^"]*"/,'data-base="'+price.replace(/\D/g,'')+'"');
        var prev=original['attr:data-price'].value;
        var rx=new RegExp('(?:от\\s+)?'+prev.replace(/\D/g,'').split('').join('\\s*')+'\\s*₽','g');
        fragment=fragment.replace(/data-full="[^"]*"|<div class="quest-program quest-program-body"[\s\S]*/g,function(block){
          return block.replace(rx,function(value,offset){return offset && /\d/.test(block[offset-1])?value:price;});
        });
        out=out.slice(0,model.start)+fragment+out.slice(stop);
      }
    }
    res.html=out;return res;
  }

  function applyEdits(html, edits) {
    var sorted = edits.slice().sort(function (a, b) { return b.start - a.start; });
    var out = html;
    for (var i = 0; i < sorted.length; i++) { out = out.slice(0, sorted[i].start) + sorted[i].text + out.slice(sorted[i].end); }
    return out;
  }

  function expandLine(html, start, end) {
    var lineStart = start;
    while (lineStart > 0 && /[ \t]/.test(html.charAt(lineStart - 1))) lineStart--;
    var prev = lineStart > 0 ? html.charAt(lineStart - 1) : '';
    if (prev === '\n') {
      var probe = lineStart - 1, before = '';
      while (probe > 0) { var ch = html.charAt(probe - 1); if (/[\s]/.test(ch) && ch !== '\n') { probe--; continue; } before = ch; break; }
      if (before === '\n' || before === '' || before === '>') lineStart = probe;
    }
    var lineEnd = end;
    while (lineEnd < html.length && /[ \t]/.test(html.charAt(lineEnd))) lineEnd++;
    if (html.charAt(lineEnd) === '\r') lineEnd++;
    if (html.charAt(lineEnd) === '\n') lineEnd++;
    return { start: lineStart, end: lineEnd };
  }

  function removeCard(html, model) { var r = expandLine(html, model.start, model.end); return html.slice(0, r.start) + html.slice(r.end); }

  function localField(html, card, fieldId) {
    var tmp = readCard(html, card, 0), f = tmp.fields[fieldId];
    if (!f) return null;
    return { start: f.start, end: f.end, encoded: function (v) { return encodeFieldValue(f, v == null ? '' : String(v)); } };
  }

  function duplicateCard(html, model, overrides) {
    var src = html.slice(model.start, model.end), fresh = src, cards = findCards(fresh);
    if (!cards.length) return null;
    var inner = cards[0], edits = [];
    var displayPrice = readCard(fresh, inner, 0).displayPrice;
    if (displayPrice && overrides && overrides['attr:data-price'] != null) {
      edits.push({ start: displayPrice.start, end: displayPrice.end, text: escapeText(overrides['attr:data-price']) });
    }
    Object.keys(overrides || {}).forEach(function (fieldId) {
      var value = overrides[fieldId], local = localField(fresh, inner, fieldId);
      if (!local) return;
      edits.push({ start: local.start, end: local.end, text: local.encoded(value) });
    });
    var idAttr = attrOf(inner.open, 'id');
    if (idAttr && idAttr.raw != null) edits.push({ start: idAttr.valueStart, end: idAttr.valueEnd, text: (idAttr.raw || '') + '-new' });
    fresh = applyEdits(fresh, edits);
    var nl = html.slice(model.start, model.end).match(/^(\s*)/);
    var indent = (nl && nl[1].indexOf('\n') >= 0) ? nl[1].split('\n').pop() : '\n' + (nl && nl[1] || '');
    var sep = html.charAt(model.end) === '\n' ? '\n' + indent : '\n' + indent;
    return html.slice(0, model.end) + sep + fresh + html.slice(model.end);
  }

  function updateSitemapLastmod(xml, urls, date) {
    var out = xml;
    urls.forEach(function (url) {
      var locTag = '<loc>' + url + '</loc>';
      var at = out.indexOf(locTag); if (at < 0) return;
      var blockEnd = out.indexOf('</url>', at);
      if (blockEnd < 0) blockEnd = out.length;
      var block = out.slice(at, blockEnd);
      var updated = block.replace(/<lastmod>[^<]*<\/lastmod>/, '<lastmod>' + date + '</lastmod>');
      if (updated === block) updated = block + '\n    <lastmod>' + date + '</lastmod>';
      out = out.slice(0, at) + updated + out.slice(blockEnd);
    });
    return out;
  }

  function urlForFile(file) { return file === 'index.html' ? 'https://nafnafiki.ru/' : 'https://nafnafiki.ru/' + file; }

  function fieldLabel(id, field) {
    if (id === 'attr:data-title') return 'Название (заказ по программе)';
    if (id === 'attr:data-price') return 'Цена (в карточке и модалке)';
    if (id === 'attr:data-description') return 'Краткое описание';
    if (id === 'attr:data-full') return 'Подробное описание (HTML)';
    if (id === 'attr:data-images') return 'Галерея фото (через ,)';
    if (id === 'text:h3') return 'Заголовок под фото';
    if (id === 'text:p') return 'Текст под заголовком';
    if (id === 'img:src') return 'Фото карточки';
    if (id === 'img:alt') return 'Подпись фото (alt)';
    if (id.indexOf('pill:') === 0) return 'Плашка: ' + id.slice(5);
    return id;
  }

  function formatNumber(digits, style) {
    if (style === 'plain') return String(digits);
    return String(digits).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  }

  function pricePattern(digits) {
    var parts = String(digits).split('').map(function (d) { return escapeRegExpStr(d); });
    return '(?<![\\d])' + parts.join('[\\s\\u00a0]?') + '(?![\\d])';
  }

  function replacePrice(value, oldPrice, newPrice, options) {
    options = options || {};
    var source = value == null ? '' : String(value);
    var oldDigits = String(oldPrice == null ? '' : oldPrice).replace(/[^\d]/g, '');
    var newDigits = String(newPrice == null ? '' : newPrice).replace(/[^\d]/g, '');
    if (!oldDigits || !newDigits || oldDigits === newDigits) return { value: source, count: 0 };

    var style = options.grouping || 'smart';
    var replacement = formatNumber(newDigits, style === 'smart' ? (/\s/.test(String(oldPrice)) ? 'grouped' : 'plain') : style);
    var out = source, count = 0;

    var loose;
    try { loose = new RegExp(pricePattern(oldDigits), 'g'); }
    catch (e) {
      // старые Safari без lookbehind: откат без границ числа
      loose = new RegExp(String(oldDigits).split('').join('[\\s\\u00a0]?'), 'g');
    }
    out = out.replace(loose, function (m) {
      count++;
      return /[\s\u00a0]/.test(m) ? formatNumber(newDigits, 'grouped') : formatNumber(newDigits, 'plain');
    });
    return { value: out, count: count };
  }

  function priceOccurrences(card) {
    var res = [], digits = null;
    var priceField = card.fields['attr:data-price'];
    if (priceField) digits = String(priceField.value).replace(/[^\d]/g, '');
    if(card.pairedRates && priceField)return [{id:'attr:data-price',hits:(priceField.value.match(/₽/g)||[]).length,label:'Цена'}];
    if (!digits || digits.length < 3) return res;
    try {
      var re = new RegExp(pricePattern(digits), 'g');
      Object.keys(card.fields).forEach(function (id) {
        var f = card.fields[id]; if (f.kind === 'meta') return;
        var hits = (String(f.value).match(re) || []).length;
        if (hits) res.push({ id: id, hits: hits, label: fieldLabel(id, f) });
      });
    } catch (e) {
      var fb = new RegExp(digits.split('').join('[\s\u00a0]?'), 'g');
      Object.keys(card.fields).forEach(function (id) {
        var f = card.fields[id]; if (f.kind === 'meta') return;
        var hits = (String(f.value).match(fb) || []).length;
        if (hits) res.push({ id: id, hits: hits, label: fieldLabel(id, f) });
      });
    }
    return res;
  }

  /* ---------- генерация новой карточки из данных ---------- */

  var _PILL_META = [
    { key: 'duration', icon: 'logotip/time-icon.webp', alt: 'Время', label: 'Длительность' },
    { key: 'age', icon: 'logotip/age-icon.webp', alt: 'Возраст', label: 'Возраст' },
    { key: 'count', icon: 'logotip/count-icon.webp', alt: 'Количество', label: 'Участники' },
    { key: 'price', icon: 'logotip/price-icon.webp', alt: 'Стоимость', label: 'Цена' }
  ];

  function buildModernCharacter(d, opts) {
    var img = d.img || {}, title = d.h3 || d.title || '', price = d.price || '', pills = d.pills || {};
    var paths = (d.images || []).filter(Boolean);
    if (img.src && paths.indexOf(img.src) < 0) paths.unshift(img.src);
    var a = escapePlainAttr, t = escapeText;
    var pic = img.src ? '<img class="card-img" src="' + a(img.src) + '" alt="' + a(img.alt || title) + '" loading="lazy">' : '';
    return '<div class="' + a(opts.className) + ' naf-admin-card-generated" data-genre-card="story" data-title="' + a(d.title || title) +
      '" data-description="' + a(d.desc || d.p || '') + '" data-price="' + a(price) + '" data-full="' + escapeHtmlAttr(d.full || '') +
      '" data-images="' + a(paths.join(',')) + '">\n' +
      '<div class="character-art">' + pic + '</div>\n' +
      '<div class="character-copy"><h3><span class="character-role">Аниматоры</span> <span class="character-name">' + t(title) + '</span></h3>' +
      '<p>' + t(pills.duration || d.p || '') + '</p><strong class="catalog-card-price">' + t(price) + '</strong>' +
      (pills.age ? '<span data-card-fact="age" hidden>' + t(pills.age) + '</span>' : '') +
      '<button class="btn" type="button" data-order="' + a(title) + '">Уточнить дату</button></div>' +
      '<button class="character-hit" type="button" aria-label="Фото и программа: ' + a(title) +
      '" aria-haspopup="dialog" aria-controls="costume-view" data-costume="cms" data-frame="0"><span class="costume-mark" aria-hidden="true">+</span></button></div>';
  }

  function buildCardHtml(d, opts) {
    opts = opts || {};
    if (/\bnaf-admin-character\b/.test(opts.className || '')) return buildModernCharacter(d, opts);
    var cls = opts.className || 'card service-card clickable-card reveal stagger';
    var indent = opts.indent || '            ';
    var img = d.img || {};
    var alt = img.alt || d.h3 || d.title || '';
    var imgHtml = '';
    if (img.src) {
      var imgAttrs = ' src="' + escapePlainAttr(img.src) + '" class="card-img" alt="' + escapePlainAttr(alt) + '" loading="lazy"';
      if (img.width && img.height) imgAttrs += ' width="' + img.width + '" height="' + img.height + '"';
      imgAttrs += ' decoding="async">';
      imgHtml = indent + '    <img' + imgAttrs + '\n';
    }

    var dataTitle = escapePlainAttr(d.title || '');
    var dataDesc = escapePlainAttr(d.desc || '');
    var dataFull = escapeHtmlAttr(d.full || '');
    var dataPrice = escapePlainAttr(d.price || '');
    var dataImages = escapePlainAttr((d.images || []).join(','));

    var h3 = d.h3 ? '<h3 class="reveal">' + escapeText(d.h3) + '</h3>' : '';
    var p = d.p ? '<p class="fade-in">' + escapeText(d.p) + '</p>' : '';

    var pills = d.pills || {};
    var pillsHtml = '';
    if (pills.duration || pills.age || pills.count || pills.price) {
      pillsHtml = indent + '<div class="service-card-info-pill">\n';
      _PILL_META.forEach(function (m) {
        if (pills[m.key]) {
          pillsHtml += indent + '    <div class="service-card-info-pill-item"><img src="' + m.icon + '" alt="' + m.alt + '" class="service-card-info-pill-icon" width="28" height="28" decoding="async"><div class="service-card-info-pill-text"><span class="service-card-info-pill-label">' + m.label + '</span><span class="service-card-info-pill-value">' + escapeText(pills[m.key]) + '</span></div></div>\n';
        }
      });
      pillsHtml += indent + '</div>\n';
    }

    var buttons = '<div class="service-card-buttons"><button class="btn-primary glow openOrder">Заказать</button><button class="btn-outline openService">Подробнее <span class="arrow">&gt;</span></button></div>';

    return indent + '<div class="' + cls + '" data-title="' + dataTitle + '" data-description="' + dataDesc + '" data-full="' + dataFull + '" data-price="' + dataPrice + '" data-images="' + dataImages + '">\n' +
      imgHtml +
      indent + '    ' + h3 + '\n' +
      indent + '    ' + p + '\n' +
      pillsHtml +
      indent + '    ' + buttons + '\n' +
      indent + '</div>';
  }

  function insertCardAfter(html, model, block) {
    var lineStart = model.start;
    while (lineStart > 0 && html.charAt(lineStart - 1) !== '\n') lineStart--;
    var indent = html.slice(lineStart, model.start).replace(/\n/g, '');
    if (!indent || /\S/.test(indent)) indent = '            ';
    return html.slice(0, model.end) + '\n' + indent + block + html.slice(model.end);
  }

  return {
    scanTokens: scanTokens,
    findCards: findCards,
    readCards: readCards,
    applyChanges: applyChanges, saveCatalog: saveCatalog, catalogEditable: catalogEditable,
    applyEdits: applyEdits,
    removeCard: removeCard,
    duplicateCard: duplicateCard,
    updateSitemapLastmod: updateSitemapLastmod,
    decodeEntities: decodeEntities,
    escapeText: escapeText,
    escapePlainAttr: escapePlainAttr,
    escapeHtmlAttr: escapeHtmlAttr,
    escapeRegExp: escapeRegExpStr,
    urlForFile: urlForFile,
    replacePrice: replacePrice,
    priceOccurrences: priceOccurrences,
    fieldLabel: fieldLabel,
    formatNumber: formatNumber,
    attrOf: attrOf,
    attrValueOf: attrValueOf,
    buildCardHtml: buildCardHtml,
    insertCardAfter: insertCardAfter
  };
});