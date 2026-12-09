const FEEDS = [
  { name: 'PANROTAS', url: 'https://www.panrotas.com.br/feed/hotelaria', type: 'setorial', category: 'hotelaria', label: 'Hotelaria' },
  { name: 'Hotelier News', url: 'https://hoteliernews.com.br/feed/', type: 'setorial', category: 'hotelaria', label: 'Hotelaria' },
  { name: 'Receita Federal', url: 'https://www.gov.br/receitafederal/RSS', type: 'oficial', category: 'tributario', label: 'Tributário e fiscal', filter: /tribut|imposto|fiscal|nota fiscal|nfse|nfs-e|csll|irrf|reten|reforma|cbs|ibs|simples nacional|sped|obrigação|prazo|arrecadação|empresa|declaração|e-social|esocial|contribui/i },
  { name: 'Ministério do Turismo', url: 'https://www.gov.br/turismo/RSS', type: 'oficial', category: 'hotelaria', label: 'Hotelaria' },
  { name: 'Ministério da Fazenda', url: 'https://www.gov.br/fazenda/RSS', type: 'oficial', category: 'tributario', label: 'Tributário e fiscal', filter: /tribut|imposto|fiscal|nota fiscal|nfse|nfs-e|csll|irrf|reten|reforma|cbs|ibs|empresa|econom|crédito|juros|inflação|prazo|contribui/i }
];

function decodeXml(s = '') {
  return String(s)
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&').replace(/&lt;/gi, '<').replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"').replace(/&#39;|&apos;/gi, "'")
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([\da-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/\s+/g, ' ').trim();
}
function tag(block, name) {
  const re = new RegExp(`<${name}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/${name}>`, 'i');
  return (block.match(re) || [])[1] || '';
}
function parseFeed(xml, feed) {
  const blocks = [...xml.matchAll(/<(item|entry)(?:\s[^>]*)?>([\s\S]*?)<\/\1>/gi)].map(m => m[2]);
  return blocks.map(block => {
    const title = decodeXml(tag(block, 'title'));
    const description = tag(block, 'description') || tag(block, 'summary') || tag(block, 'content:encoded') || tag(block, 'content');
    let rawLink = tag(block, 'link');
    if (!rawLink) {
      const m = block.match(/<link[^>]+href=["']([^"']+)["']/i);
      rawLink = m ? m[1] : '';
    }
    const url = decodeXml(rawLink);
    const publishedAt = decodeXml(tag(block, 'pubDate') || tag(block, 'published') || tag(block, 'updated') || tag(block, 'dc:date'));
    const summary = decodeXml(description).slice(0, 360);
    if (!title || !/^https:\/\//i.test(url)) return null;
    if (feed.filter && !feed.filter.test(`${title} ${summary}`)) return null;
    const text = `${title} ${summary}`;
    const isManagement = /gestão|gestao|custos|rentabilidade|revenue|ocupação|ocupacao|tarifa|receita|distribuição|distribuicao|tecnologia|equipe|trabalhista|mão de obra|mao de obra/i.test(text);
    const category = feed.category === 'hotelaria' && isManagement ? 'gestao' : feed.category;
    const categoryLabel = category === 'gestao' ? 'Gestão e negócios' : feed.label;
    return { title, summary, url, publishedAt, source: feed.name, sourceType: feed.type, category, categoryLabel };
  }).filter(Boolean);
}

module.exports = async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).json({ error: 'Método não permitido.' });
  res.setHeader('Cache-Control', 's-maxage=900, stale-while-revalidate=1800');
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  const results = await Promise.all(FEEDS.map(async feed => {
    try {
      const response = await fetch(feed.url, { headers: { 'User-Agent': 'GreeHotelFinanceNews/2.0 (+https://financeiro-gree-hotel.vercel.app)' }, signal: AbortSignal.timeout(9000) });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const xml = await response.text();
      const items = parseFeed(xml, feed);
      if (!items.length) throw new Error('Feed sem itens compatíveis');
      return { ok: true, name: feed.name, items };
    } catch (error) {
      return { ok: false, name: feed.name, error: String(error.message || error).slice(0, 120), items: [] };
    }
  }));
  const items = results.flatMap(x => x.items)
    .sort((a, b) => (Date.parse(b.publishedAt) || 0) - (Date.parse(a.publishedAt) || 0))
    .filter((item, index, all) => all.findIndex(other => other.url === item.url) === index)
    .slice(0, 60);
  return res.status(200).json({ fetchedAt: new Date().toISOString(), items, sources: results.map(({ ok, name, error }) => ({ ok, name, error: error || null })) });
};
