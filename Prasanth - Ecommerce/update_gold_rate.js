/**
 * Tamil Nadu Gold Market Price Calculator & Live Updater
 * Fetches live USD to INR rate from ExchangeRate-API (https://open.er-api.com/v6/latest/USD)
 * Usage:
 *   node update_gold_rate.js [international_rate_usd] [local_premium_pct]
 * Examples:
 *   node update_gold_rate.js 3556
 *   node update_gold_rate.js 3556 11.41
 *   node update_gold_rate.js 3556 0
 */

const fs = require('fs');
const path = require('path');

const API_URL = 'https://open.er-api.com/v6/latest/USD';
const TROY_OUNCE_GRAMS = 31.1034768;
const CUSTOMS_DUTY_PCT = 0.06; // 6% (5% BCD + 1% AIDC)
const GST_PCT = 0.03;          // 3% GST

async function fetchLiveGoldSpot() {
  try {
    const res = await fetch('https://latest.currency-api.pages.dev/v1/currencies/xau.json');
    if (res.ok) {
      const data = await res.json();
      if (data && data.xau && data.xau.usd && data.xau.usd > 1000) {
        return parseFloat(data.xau.usd);
      }
    }
  } catch (err) {}
  return 3556.00; // Default fallback
}

async function fetchUsdToInr() {
  try {
    const res = await fetch(API_URL);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    if (data && data.rates && data.rates.INR) {
      return { rate: data.rates.INR, date: data.time_last_update_utc || new Date().toISOString() };
    }
    throw new Error('Invalid response structure');
  } catch (err) {
    console.warn(`[!] Note: Could not reach live API (${err.message}). Using fallback rate ₹93.00.`);
    return { rate: 93.00, date: new Date().toISOString(), isFallback: true };
  }
}

function calculateGoldRates(goldUsdPerOz, usdInr, premiumPct) {
  const usdPerGram = goldUsdPerOz / TROY_OUNCE_GRAMS;
  const inrBasePerGram = usdPerGram * usdInr;
  const dutyPerGram = inrBasePerGram * CUSTOMS_DUTY_PCT;
  const landedCost = inrBasePerGram + dutyPerGram;
  const premiumPerGram = landedCost * (premiumPct / 100);
  const benchmark24k = landedCost + premiumPerGram;

  const board24kPerGram = Math.round(benchmark24k);
  const board24k8g = board24kPerGram * 8;
  const board22kPerGram = Math.round(board24kPerGram * (22 / 24));
  const board22k8g = board22kPerGram * 8;

  const retail24kPerGram = Math.round(board24kPerGram * (1 + GST_PCT));
  const retail24k8g = Math.round(board24k8g * (1 + GST_PCT));
  const retail22kPerGram = Math.round(board22kPerGram * (1 + GST_PCT));
  const retail22k8g = Math.round(board22k8g * (1 + GST_PCT));

  return {
    goldUsdPerOz,
    usdInr,
    premiumPct,
    usdPerGram,
    inrBasePerGram,
    dutyPerGram,
    landedCost,
    premiumPerGram,
    benchmark24k,
    board24kPerGram,
    board24k8g,
    board22kPerGram,
    board22k8g,
    retail24kPerGram,
    retail24k8g,
    retail22kPerGram,
    retail22k8g
  };
}

function updateCsv(calc) {
  const csvPath = path.join(__dirname, 'TamilNadu_Gold_Rate_Calculator.csv');
  const csv = `TAMIL NADU GOLD MARKET PRICE CALCULATOR (DAILY TRACKER)
"Instructions: Enter your daily International Gold Rate ($/oz) in cell B5 and USD/INR rate in cell B6."

"--- 1. DAILY USER INPUTS ---",Value,Notes
"International Gold Rate (USD / Troy Ounce)",${calc.goldUsdPerOz.toFixed(2)},"<- UPDATE DAILY (USD/oz from COMEX / Kitco / Live Spot)"
"USD to INR Exchange Rate (INR / USD)",${calc.usdInr.toFixed(2)},"<- Auto-fetched via ExchangeRate-API"
"Import Duty & Cess (%)",${CUSTOMS_DUTY_PCT}," (5% BCD + 1% AIDC = 6%)"
"Local Market / Association Premium (%)",${(calc.premiumPct / 100).toFixed(4)}," (0% for pure landed; ~11.4% to match LiveChennai / MJDMA)"
"Troy Ounce to Grams Constant",31.1035," (1 Troy Ounce = 31.1035 Grams)"
"GST on Gold (%)",${GST_PCT}," (3% GST)"

"--- 2. LANDED COST BREAKDOWN ---",Value,Unit
"Base Price per Gram (USD)","=B5/B9",USD / Gram
"Base Price per Gram (INR)","=B13*B6",INR / Gram (ex-duty)
"Import Customs Duty (6%)","=B14*B7",INR / Gram
"Landed Import Cost (ex-premium)","=B14+B15",INR / Gram (at Chennai Port/Airport)
"Local Market Premium / MJDMA Margin","=B16*B8",INR / Gram (Association spread)
"Effective 24K Benchmark (INR/g)","=B16+B17",INR / Gram

"--- 3. TAMIL NADU DAILY BOARD RATES (MJDMA / LiveChennai Format) ---",Rate per 1 Gram (INR),Rate per 8 Grams / 1 Sovereign (INR)
"Pure Gold - 24K (999 Fineness)","=ROUND(B18, 0)","=B22*8"
"Standard Gold - 22K (916 Hallmark)","=ROUND(B22*(22/24), 0)","=B23*8"

"--- 4. RETAIL PURCHASE PRICE (INCL. 3% GST) ---",Retail Price per 1 Gram (INR),Retail Price per 8 Grams (INR)
"Pure Gold - 24K (with 3% GST)","=ROUND(B22*(1+B10), 0)","=B27*8"
"Standard Gold - 22K (with 3% GST)","=ROUND(B23*(1+B10), 0)","=B28*8"

"--- 5. JEWELLERY ESTIMATION CALCULATOR (OPTIONAL) ---",Input Value,Unit
"Ornament Type / Category","Rings / Studs / Daily Wear","(Reference standard)"
"Enter Ornament Weight (Grams)",16.00,"Grams (e.g. 2 Sovereigns / Pavans = 16g)"
"Enter Wastage / VA (%)",0.12,"<- EDITABLE: Coins 2%, Chains 8%, Bangles 10%, Earrings 12-14%, Antique 18%, Bridal 22%"
"22K Gold Cost","=B33*B23",INR
"Making Charges / Wastage Value","=B35*B34",INR
"Subtotal (Gold + Making)","=B35+B36",INR
"GST on Total (3%)","=ROUND(B37*B10, 0)",INR
"Hallmarking Charge (HUID) + GST",53.10,"Flat fee per jewel (INR 45 + 18% GST)"
"Total Estimated Invoice Bill","=ROUND(B37+B38+B39, 0)",INR
`;
  try {
    fs.writeFileSync(csvPath, csv, 'utf8');
    console.log('[✓] Updated TamilNadu_Gold_Rate_Calculator.csv');
  } catch (err) {
    if (err.code === 'EBUSY') {
      console.warn('[!] Notice: TamilNadu_Gold_Rate_Calculator.csv is open in Excel. Close it to overwrite.');
    } else {
      console.warn(`[!] Warning writing CSV: ${err.message}`);
    }
  }
}

function updateXls(calc) {
  const xlsPath = path.join(__dirname, 'TamilNadu_Gold_Rate_Calculator.xls');
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<?mso-application progid="Excel.Sheet"?>
<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet"
 xmlns:o="urn:schemas-microsoft-com:office:office"
 xmlns:x="urn:schemas-microsoft-com:office:excel"
 xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">
 <Styles>
  <Style ss:ID="Default" ss:Name="Normal"><Alignment ss:Vertical="Center"/><Font ss:FontName="Segoe UI" ss:Size="10"/></Style>
  <Style ss:ID="Title"><Font ss:FontName="Segoe UI" ss:Size="14" ss:Color="#783F04" ss:Bold="1"/><Interior ss:Color="#FFF2CC" ss:Pattern="Solid"/><Alignment ss:Horizontal="Left" ss:Vertical="Center"/></Style>
  <Style ss:ID="Subtitle"><Font ss:FontName="Segoe UI" ss:Size="9" ss:Italic="1" ss:Color="#555555"/></Style>
  <Style ss:ID="Header"><Font ss:FontName="Segoe UI" ss:Size="11" ss:Color="#FFFFFF" ss:Bold="1"/><Interior ss:Color="#B45F06" ss:Pattern="Solid"/><Alignment ss:Horizontal="Left" ss:Vertical="Center"/></Style>
  <Style ss:ID="SubHeader"><Font ss:FontName="Segoe UI" ss:Size="10" ss:Color="#783F04" ss:Bold="1"/><Interior ss:Color="#FCE5CD" ss:Pattern="Solid"/><Alignment ss:Horizontal="Center" ss:Vertical="Center"/><Borders><Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#B45F06"/></Borders></Style>
  <Style ss:ID="UserInput"><Font ss:FontName="Segoe UI" ss:Size="10" ss:Bold="1" ss:Color="#990000"/><Interior ss:Color="#FFF2CC" ss:Pattern="Solid"/><Alignment ss:Horizontal="Right" ss:Vertical="Center"/><Borders><Border ss:Position="Left" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#CCCCCC"/><Border ss:Position="Right" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#CCCCCC"/><Border ss:Position="Top" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#CCCCCC"/><Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#CCCCCC"/></Borders><NumberFormat ss:Format="#,##0.00"/></Style>
  <Style ss:ID="UserInputPct"><Font ss:FontName="Segoe UI" ss:Size="10" ss:Bold="1" ss:Color="#990000"/><Interior ss:Color="#FFF2CC" ss:Pattern="Solid"/><Alignment ss:Horizontal="Right" ss:Vertical="Center"/><Borders><Border ss:Position="Left" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#CCCCCC"/><Border ss:Position="Right" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#CCCCCC"/><Border ss:Position="Top" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#CCCCCC"/><Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#CCCCCC"/></Borders><NumberFormat ss:Format="0.00%"/></Style>
  <Style ss:ID="CurrencyCell"><Font ss:FontName="Segoe UI" ss:Size="10" ss:Bold="1" ss:Color="#134F5C"/><Alignment ss:Horizontal="Right" ss:Vertical="Center"/><NumberFormat ss:Format="&quot;₹&quot;\\ #,##0"/></Style>
  <Style ss:ID="DecimalCell"><Font ss:FontName="Segoe UI" ss:Size="10"/><Alignment ss:Horizontal="Right" ss:Vertical="Center"/><NumberFormat ss:Format="#,##0.00"/></Style>
  <Style ss:ID="LabelCell"><Font ss:FontName="Segoe UI" ss:Size="10"/><Alignment ss:Horizontal="Left" ss:Vertical="Center"/></Style>
  <Style ss:ID="BoldLabel"><Font ss:FontName="Segoe UI" ss:Size="10" ss:Bold="1"/><Alignment ss:Horizontal="Left" ss:Vertical="Center"/></Style>
  <Style ss:ID="NoteCell"><Font ss:FontName="Segoe UI" ss:Size="9" ss:Italic="1" ss:Color="#666666"/><Alignment ss:Horizontal="Left" ss:Vertical="Center"/></Style>
  <Style ss:ID="ResultRow22K"><Font ss:FontName="Segoe UI" ss:Size="11" ss:Bold="1" ss:Color="#274E13"/><Interior ss:Color="#D9EAD3" ss:Pattern="Solid"/><Alignment ss:Horizontal="Right" ss:Vertical="Center"/><NumberFormat ss:Format="&quot;₹&quot;\\ #,##0"/><Borders><Border ss:Position="Top" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#274E13"/><Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#274E13"/></Borders></Style>
  <Style ss:ID="ResultLabel22K"><Font ss:FontName="Segoe UI" ss:Size="11" ss:Bold="1" ss:Color="#274E13"/><Interior ss:Color="#D9EAD3" ss:Pattern="Solid"/><Alignment ss:Horizontal="Left" ss:Vertical="Center"/><Borders><Border ss:Position="Top" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#274E13"/><Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#274E13"/></Borders></Style>
  <Style ss:ID="ResultRow24K"><Font ss:FontName="Segoe UI" ss:Size="10" ss:Bold="1" ss:Color="#0B5394"/><Interior ss:Color="#CFE2F3" ss:Pattern="Solid"/><Alignment ss:Horizontal="Right" ss:Vertical="Center"/><NumberFormat ss:Format="&quot;₹&quot;\\ #,##0"/></Style>
  <Style ss:ID="ResultLabel24K"><Font ss:FontName="Segoe UI" ss:Size="10" ss:Bold="1" ss:Color="#0B5394"/><Interior ss:Color="#CFE2F3" ss:Pattern="Solid"/><Alignment ss:Horizontal="Left" ss:Vertical="Center"/></Style>
 </Styles>
 <Worksheet ss:Name="Gold Price Calculator">
  <Table ss:ExpandedColumnCount="4" x:FullColumns="1" x:FullRows="1" ss:DefaultRowHeight="20">
   <Column ss:AutoFitWidth="0" ss:Width="260"/>
   <Column ss:AutoFitWidth="0" ss:Width="160"/>
   <Column ss:AutoFitWidth="0" ss:Width="180"/>
   <Column ss:AutoFitWidth="0" ss:Width="300"/>
   <Row ss:Height="26"><Cell ss:MergeAcross="3" ss:StyleID="Title"><Data ss:Type="String">  TAMIL NADU GOLD MARKET PRICE CALCULATOR (DAILY TRACKER)</Data></Cell></Row>
   <Row ss:Height="18"><Cell ss:MergeAcross="3" ss:StyleID="Subtitle"><Data ss:Type="String">  Exchange Rate automatically updated via ExchangeRate-API (open.er-api.com).</Data></Cell></Row>
   <Row ss:Height="10"/>
   <Row ss:Height="22"><Cell ss:MergeAcross="3" ss:StyleID="Header"><Data ss:Type="String">  1. DAILY INPUTS</Data></Cell></Row>
   <Row>
    <Cell ss:StyleID="BoldLabel"><Data ss:Type="String">International Gold Rate (USD / Troy Ounce)</Data></Cell>
    <Cell ss:StyleID="UserInput"><Data ss:Type="Number">${calc.goldUsdPerOz.toFixed(2)}</Data></Cell>
    <Cell ss:StyleID="LabelCell"><Data ss:Type="String">USD / oz</Data></Cell>
    <Cell ss:StyleID="NoteCell"><Data ss:Type="String">&lt;== UPDATE DAILY (Spot Gold)</Data></Cell>
   </Row>
   <Row>
    <Cell ss:StyleID="BoldLabel"><Data ss:Type="String">USD to INR Exchange Rate (₹ / $)</Data></Cell>
    <Cell ss:StyleID="UserInput"><Data ss:Type="Number">${calc.usdInr.toFixed(2)}</Data></Cell>
    <Cell ss:StyleID="LabelCell"><Data ss:Type="String">INR / USD</Data></Cell>
    <Cell ss:StyleID="NoteCell"><Data ss:Type="String">Source: https://open.er-api.com/v6/latest/USD</Data></Cell>
   </Row>
   <Row>
    <Cell ss:StyleID="LabelCell"><Data ss:Type="String">Basic Customs Duty &amp; Cess (%)</Data></Cell>
    <Cell ss:StyleID="UserInputPct"><Data ss:Type="Number">${CUSTOMS_DUTY_PCT}</Data></Cell>
    <Cell ss:StyleID="LabelCell"><Data ss:Type="String">Effective Duty</Data></Cell>
    <Cell ss:StyleID="NoteCell"><Data ss:Type="String">Govt standard: 5% BCD + 1% AIDC = 6%</Data></Cell>
   </Row>
   <Row>
    <Cell ss:StyleID="LabelCell"><Data ss:Type="String">Local Market / Association Premium (%)</Data></Cell>
    <Cell ss:StyleID="UserInputPct"><Data ss:Type="Number">${(calc.premiumPct / 100).toFixed(4)}</Data></Cell>
    <Cell ss:StyleID="LabelCell"><Data ss:Type="String">Spread</Data></Cell>
    <Cell ss:StyleID="NoteCell"><Data ss:Type="String">0% for pure landed; ~11.4% to match LiveChennai/MJDMA</Data></Cell>
   </Row>
   <Row>
    <Cell ss:StyleID="LabelCell"><Data ss:Type="String">Troy Ounce Conversion Constant</Data></Cell>
    <Cell ss:StyleID="DecimalCell"><Data ss:Type="Number">31.1035</Data></Cell>
    <Cell ss:StyleID="LabelCell"><Data ss:Type="String">Grams / oz</Data></Cell>
    <Cell ss:StyleID="NoteCell"><Data ss:Type="String">Standard 1 Troy Ounce = 31.1034768 grams</Data></Cell>
   </Row>
   <Row>
    <Cell ss:StyleID="LabelCell"><Data ss:Type="String">Goods and Services Tax (GST %)</Data></Cell>
    <Cell ss:StyleID="UserInputPct"><Data ss:Type="Number">${GST_PCT}</Data></Cell>
    <Cell ss:StyleID="LabelCell"><Data ss:Type="String">GST</Data></Cell>
    <Cell ss:StyleID="NoteCell"><Data ss:Type="String">Standard 3% GST</Data></Cell>
   </Row>
   <Row ss:Height="12"/>
   <Row ss:Height="22"><Cell ss:MergeAcross="3" ss:StyleID="Header"><Data ss:Type="String">  2. IMPORT LANDED COST BREAKDOWN</Data></Cell></Row>
   <Row>
    <Cell ss:StyleID="LabelCell"><Data ss:Type="String">Base Price per Gram in USD</Data></Cell>
    <Cell ss:StyleID="DecimalCell" ss:Formula="=R5C2/R9C2"><Data ss:Type="Number">${calc.usdPerGram.toFixed(2)}</Data></Cell>
    <Cell ss:StyleID="LabelCell"><Data ss:Type="String">USD / gram</Data></Cell>
    <Cell ss:StyleID="NoteCell"><Data ss:Type="String">Formula: [Rate in USD] / 31.1035</Data></Cell>
   </Row>
   <Row>
    <Cell ss:StyleID="LabelCell"><Data ss:Type="String">Base Price per Gram in INR (ex-duty)</Data></Cell>
    <Cell ss:StyleID="CurrencyCell" ss:Formula="=R13C2*R6C2"><Data ss:Type="Number">${calc.inrBasePerGram.toFixed(2)}</Data></Cell>
    <Cell ss:StyleID="LabelCell"><Data ss:Type="String">INR / gram</Data></Cell>
    <Cell ss:StyleID="NoteCell"><Data ss:Type="String">Formula: [USD/g] * [USD/INR Rate]</Data></Cell>
   </Row>
   <Row>
    <Cell ss:StyleID="LabelCell"><Data ss:Type="String">Customs Duty &amp; Cess (6%)</Data></Cell>
    <Cell ss:StyleID="CurrencyCell" ss:Formula="=R14C2*R7C2"><Data ss:Type="Number">${calc.dutyPerGram.toFixed(2)}</Data></Cell>
    <Cell ss:StyleID="LabelCell"><Data ss:Type="String">INR / gram</Data></Cell>
    <Cell ss:StyleID="NoteCell"><Data ss:Type="String">Formula: [Base INR/g] * 6%</Data></Cell>
   </Row>
   <Row>
    <Cell ss:StyleID="LabelCell"><Data ss:Type="String">Landed Cost at Port (ex-premium)</Data></Cell>
    <Cell ss:StyleID="CurrencyCell" ss:Formula="=R14C2+R15C2"><Data ss:Type="Number">${calc.landedCost.toFixed(2)}</Data></Cell>
    <Cell ss:StyleID="LabelCell"><Data ss:Type="String">INR / gram</Data></Cell>
    <Cell ss:StyleID="NoteCell"><Data ss:Type="String">Formula: [Base INR/g] + [Duty]</Data></Cell>
   </Row>
   <Row>
    <Cell ss:StyleID="LabelCell"><Data ss:Type="String">Local Market / Association Margin</Data></Cell>
    <Cell ss:StyleID="CurrencyCell" ss:Formula="=R16C2*R8C2"><Data ss:Type="Number">${calc.premiumPerGram.toFixed(2)}</Data></Cell>
    <Cell ss:StyleID="LabelCell"><Data ss:Type="String">INR / gram</Data></Cell>
    <Cell ss:StyleID="NoteCell"><Data ss:Type="String">Formula: [Landed Cost] * [Premium %]</Data></Cell>
   </Row>
   <Row>
    <Cell ss:StyleID="BoldLabel"><Data ss:Type="String">Effective 24K Benchmark (INR/g)</Data></Cell>
    <Cell ss:StyleID="CurrencyCell" ss:Formula="=R16C2+R17C2"><Data ss:Type="Number">${calc.benchmark24k.toFixed(2)}</Data></Cell>
    <Cell ss:StyleID="LabelCell"><Data ss:Type="String">INR / gram</Data></Cell>
    <Cell ss:StyleID="NoteCell"><Data ss:Type="String">Formula: [Landed Cost] + [Local Margin]</Data></Cell>
   </Row>
   <Row ss:Height="12"/>
   <Row ss:Height="22"><Cell ss:MergeAcross="3" ss:StyleID="Header"><Data ss:Type="String">  3. TAMIL NADU DAILY BOARD RATES (MJDMA / LiveChennai Format)</Data></Cell></Row>
   <Row ss:Height="20">
    <Cell ss:StyleID="SubHeader"><Data ss:Type="String">Gold Purity Category</Data></Cell>
    <Cell ss:StyleID="SubHeader"><Data ss:Type="String">Rate per 1 Gram (₹)</Data></Cell>
    <Cell ss:StyleID="SubHeader"><Data ss:Type="String">Rate per 8 Grams / 1 Sovereign (₹)</Data></Cell>
    <Cell ss:StyleID="SubHeader"><Data ss:Type="String">Calculation Rule</Data></Cell>
   </Row>
   <Row ss:Height="22">
    <Cell ss:StyleID="ResultLabel24K"><Data ss:Type="String">Pure Gold - 24 Karat (999 Purity)</Data></Cell>
    <Cell ss:StyleID="ResultRow24K" ss:Formula="=ROUND(R18C2,0)"><Data ss:Type="Number">${calc.board24kPerGram}</Data></Cell>
    <Cell ss:StyleID="ResultRow24K" ss:Formula="=RC[-1]*8"><Data ss:Type="Number">${calc.board24k8g}</Data></Cell>
    <Cell ss:StyleID="NoteCell"><Data ss:Type="String">Rounded to nearest rupee; 8g = 1g * 8</Data></Cell>
   </Row>
   <Row ss:Height="24">
    <Cell ss:StyleID="ResultLabel22K"><Data ss:Type="String">Standard Gold - 22 Karat (916 Hallmarked)</Data></Cell>
    <Cell ss:StyleID="ResultRow22K" ss:Formula="=ROUND(R22C2*(22/24),0)"><Data ss:Type="Number">${calc.board22kPerGram}</Data></Cell>
    <Cell ss:StyleID="ResultRow22K" ss:Formula="=RC[-1]*8"><Data ss:Type="Number">${calc.board22k8g}</Data></Cell>
    <Cell ss:StyleID="NoteCell"><Data ss:Type="String">★ TAMIL NADU DAILY SOVEREIGN (பவுன்) BENCHMARK</Data></Cell>
   </Row>
   <Row ss:Height="12"/>
   <Row ss:Height="22"><Cell ss:MergeAcross="3" ss:StyleID="Header"><Data ss:Type="String">  4. RETAIL PURCHASE PRICE (INCL. 3% GST)</Data></Cell></Row>
   <Row ss:Height="20">
    <Cell ss:StyleID="SubHeader"><Data ss:Type="String">Gold Purity Category</Data></Cell>
    <Cell ss:StyleID="SubHeader"><Data ss:Type="String">Retail Price / 1 Gram (₹)</Data></Cell>
    <Cell ss:StyleID="SubHeader"><Data ss:Type="String">Retail Price / 8 Grams (₹)</Data></Cell>
    <Cell ss:StyleID="SubHeader"><Data ss:Type="String">Notes</Data></Cell>
   </Row>
   <Row>
    <Cell ss:StyleID="BoldLabel"><Data ss:Type="String">Pure Gold - 24K (with 3% GST)</Data></Cell>
    <Cell ss:StyleID="CurrencyCell" ss:Formula="=ROUND(R22C2*(1+R10C2),0)"><Data ss:Type="Number">${calc.retail24kPerGram}</Data></Cell>
    <Cell ss:StyleID="CurrencyCell" ss:Formula="=ROUND(R22C3*(1+R10C2),0)"><Data ss:Type="Number">${calc.retail24k8g}</Data></Cell>
    <Cell ss:StyleID="NoteCell"><Data ss:Type="String">For gold coins &amp; mint bullion biscuits</Data></Cell>
   </Row>
   <Row ss:Height="22">
    <Cell ss:StyleID="BoldLabel"><Data ss:Type="String">Standard Gold - 22K (with 3% GST)</Data></Cell>
    <Cell ss:StyleID="CurrencyCell" ss:Formula="=ROUND(R23C2*(1+R10C2),0)"><Data ss:Type="Number">${calc.retail22kPerGram}</Data></Cell>
    <Cell ss:StyleID="CurrencyCell" ss:Formula="=ROUND(R23C3*(1+R10C2),0)"><Data ss:Type="Number">${calc.retail22k8g}</Data></Cell>
    <Cell ss:StyleID="NoteCell"><Data ss:Type="String">Base retail gold cost before making charges / VA</Data></Cell>
   </Row>
  </Table>
 </Worksheet>
</Workbook>`;
  try {
    fs.writeFileSync(xlsPath, xml, 'utf8');
    console.log('[✓] Updated TamilNadu_Gold_Rate_Calculator.xls');
  } catch (err) {
    if (err.code === 'EBUSY') {
      console.warn('[!] Notice: TamilNadu_Gold_Rate_Calculator.xls is open in Excel. Close it to overwrite.');
    } else {
      console.warn(`[!] Warning writing XLS: ${err.message}`);
    }
  }
}

async function main() {
  let goldPriceUsd = parseFloat(process.argv[2]);
  if (!goldPriceUsd) {
    goldPriceUsd = await fetchLiveGoldSpot();
  }
  const premiumPct = process.argv[3] !== undefined ? parseFloat(process.argv[3]) : 11.41;

  console.log('=====================================================');
  console.log('  TAMIL NADU GOLD MARKET PRICE CALCULATOR');
  console.log('=====================================================');
  console.log(`Input Gold Spot Rate : $${goldPriceUsd.toFixed(2)} / Troy Ounce`);
  console.log(`Connecting to        : ${API_URL}`);

  const fxData = await fetchUsdToInr();
  const usdInr = fxData.rate;

  console.log(`USD to INR Rate      : ₹${usdInr.toFixed(2)} per USD`);
  console.log(`Local MJDMA Premium  : ${premiumPct.toFixed(2)}%`);
  console.log('-----------------------------------------------------');

  const calc = calculateGoldRates(goldPriceUsd, usdInr, premiumPct);

  console.log('  TAMIL NADU BENCHMARK BOARD RATES (Shop Display)');
  console.log('-----------------------------------------------------');
  console.log(`24K Pure Gold (1 Gram)          : ₹ ${calc.board24kPerGram.toLocaleString('en-IN')}`);
  console.log(`24K Pure Gold (8 Grams / Coin)  : ₹ ${calc.board24k8g.toLocaleString('en-IN')}`);
  console.log(`22K Standard (1 Gram)           : ₹ ${calc.board22kPerGram.toLocaleString('en-IN')}`);
  console.log(`22K Sovereign (8g / 1 Pavan)    : ₹ ${calc.board22k8g.toLocaleString('en-IN')} (பவுன்)`);
  console.log('-----------------------------------------------------');
  console.log('  RETAIL BUYING RATES (With 3% GST)');
  console.log('-----------------------------------------------------');
  console.log(`22K 1 Gram (incl. 3% GST)       : ₹ ${calc.retail22kPerGram.toLocaleString('en-IN')}`);
  console.log(`22K 1 Sovereign (incl. 3% GST)  : ₹ ${calc.retail22k8g.toLocaleString('en-IN')}`);
  console.log('-----------------------------------------------------');

  updateCsv(calc);
  updateXls(calc);
  console.log('=====================================================\n');
}

main();
