import { describe, it, expect } from 'vitest';
import { parseCsvWithIssues, parseOfxWithIssues } from '../parse-transaction';
import { parseAmount } from '../parse-amount';

describe('statement parsers', () => {

  it('preserves signed amounts and reports malformed dated rows', () => {
    const result = parseCsvWithIssues([
      'Date;Libellé;Débit;Crédit',
      '01/12/2026;Course;12,50;',
      '02/12/2026;Remboursement;;4,25',
      '03/12/2026;Erreur;abc;',
    ].join('\n'));

    expect(result.transactions.map(transaction => transaction.amount)).toEqual([-12.5, 4.25]);
    expect(result.issues).toHaveLength(1);
    expect(result.issues[0]).toMatchObject({ line: 4, reason: 'Montant invalide ou colonnes débit/crédit contradictoires.' });
  });

  it('supports a single signed amount column identified by its header', () => {
    const result = parseCsvWithIssues([
      'Date opération;Libellé;Montant',
      '01/12/2026;Débit direct;-18,20',
      '02/12/2026;Remboursement;7,40',
    ].join('\n'));

    expect(result.transactions.map(transaction => transaction.amount)).toEqual([-18.2, 7.4]);
    expect(result.issues).toHaveLength(0);
  });

  it('reports data rows with invalid dates and does not ignore valid-looking rows', () => {
    const result = parseCsvWithIssues([
      'Date;Libellé;Débit;Crédit',
      '31/02/2026;Invalid date;1,00;',
      '01/03/2026;Valid;2,00;',
    ].join('\n'));

    expect(result.transactions.map(transaction => transaction.bankLabel)).toEqual(['Valid']);
    expect(result.issues).toMatchObject([{ line: 2, reason: 'Date invalide.' }]);
  });

  it('reports malformed OFX transactions and keeps signed valid amounts', () => {
    const result = parseOfxWithIssues(`<OFX><BANKMSGSRSV1><STMTTRNRS><STMTRS><BANKTRANLIST>
      <STMTTRN><DTPOSTED>20261201</DTPOSTED><TRNAMT>-12.50</TRNAMT><FITID>one</FITID><NAME>Purchase</NAME></STMTTRN>
      <STMTTRN><DTPOSTED>20261202</DTPOSTED><TRNAMT>bad</TRNAMT><FITID>two</FITID><NAME>Bad amount</NAME></STMTTRN>
    </BANKTRANLIST></STMTRS></STMTTRNRS></BANKMSGSRSV1></OFX>`);

    expect(result.transactions.map(transaction => transaction.amount)).toEqual([-12.5]);
    expect(result.issues).toHaveLength(1);
    expect(result.issues[0].reason).toContain('Montant OFX invalide');
  });
});
