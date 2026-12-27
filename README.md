# Amount in Words (GCC)

Write any Gulf currency amount in **English and Arabic words**, ready for a cheque, invoice or receipt.

**Live demo:** https://itsmefaijas.github.io/amount-in-words-gcc/

| Currency | Minor unit | Example |
|---|---|---|
| OMR | 1000 baisa | 3,500.250 → *Three Thousand Five Hundred Omani Rials and Two Hundred Fifty Baisa Only* / *فقط ثلاثة آلاف وخمسمائة ريال عماني ومائتان وخمسون بيسة لا غير* |
| AED | 100 fils | 1,250.75 → *One Thousand Two Hundred Fifty UAE Dirhams and Seventy-Five Fils Only* |
| SAR, QAR | 100 halala / dirham | |
| BHD, KWD | 1000 fils | |
| INR | 100 paise | 12,50,000.50 → *Twelve Lakh Fifty Thousand Indian Rupees and Fifty Paise Only* (or millions, if you prefer) |
| USD, EUR, GBP | 100 cents / pence | |

- Arabic numbers agree with the gender of the noun (ثلاثة for masculine, ثلاث for feminine, إحدى وعشرون, and so on)
- Exact parsing with no floating-point rounding; Arabic-Indic digits accepted
- "Only / فقط … لا غير" and CAPITALS options, copy buttons, shareable link (`?a=1250.75&c=AED`)
- Cheque preview: payee, date, the words broken into lines the way your cheque book needs, and the figures box, ready to print on plain paper for checking
- Many amounts at once: one per line, with a CSV download that opens in Excel with Arabic intact
- Figures with the right grouping (3,500.250 or 12,50,000.00)
- Up to 999,999,999,999
- No server, no tracking, works offline

## Use the library

```js
const { toWords } = require('./words.js');
toWords('3500.250', 'OMR').ar; // فقط ثلاثة آلاف وخمسمائة ريال عماني ومائتان وخمسون بيسة لا غير
```

In the browser, include `words.js` and call `AmountWords.toWords(...)`.

## Tests

```bash
node --test
```

## License

MIT © Faijas Thacharakkal
