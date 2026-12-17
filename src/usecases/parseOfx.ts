export interface OfxTransaction {
  type: string;
  date: string;    // YYYYMMDD
  amount: number;
  name: string;
  memo: string;
  fitId: string;
}

export function parseOfx(text: string): OfxTransaction[] {
  // Strip the SGML headers (OFXHEADERS...<OFX>), keep the body
  const body = text.slice(text.indexOf('<OFX>')) || text;

  const txns: OfxTransaction[] = [];
  const blocks = body.split(/<\/STMTTRN>/i).slice(0, -1);

  for (const block of blocks) {
    const get = (tag: string) =>
      block.match(new RegExp(`<${tag}>([^<]*)`, 'i'))?.[1]?.trim() ?? '';

    txns.push({
      type:   get('TRNTYPE'),
      date:   get('DTPOSTED').slice(0, 8),
      amount: parseFloat(get('TRNAMT')),
      name:   get('NAME') || get('PAYEE'),
      memo:   get('MEMO'),
      fitId:  get('FITID'),
    });
  }
  return txns;
}