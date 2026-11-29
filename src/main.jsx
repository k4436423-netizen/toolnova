import React,{useState as S} from 'react';import{createRoot}from'react-dom/client';import './style.css';
const groups={Image:['Image Compressor','Image Resizer','JPG to PNG','PNG to JPG','WebP Converter','Image Cropper'],PDF:['Merge PDF','Split PDF','Image to PDF','PDF to Image','Rotate PDF','Extract PDF Pages'],Text:['Word Counter','Character Counter','Case Converter','Remove Duplicate Lines','Text Sorter','Text to Base64'],Calculator:['Age Calculator','GPA Calculator','Percentage Calculator','BMI Calculator','Discount Calculator','Loan Calculator'],Utility:['QR Code Generator','Password Generator','Color Picker','JSON Formatter','Unit Converter','Anime Watch Time']};const tools=Object.entries(groups).flatMap(([g,ns])=>ns.map(n=>({g,n})));const slug=n=>n.toLowerCase().replaceAll(' ','-');const save=(data,name,type)=>{const u=URL.createObjectURL(new Blob([data],{type}));const a=document.createElement('a');a.href=u;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(u),1000)};
const specs={'Image Compressor':['Quality (0–1)'],'Image Resizer':['Width (px)','Height (px)'],'Image Cropper':['Left (px)','Top (px)','Width (px)','Height (px)'],'Split PDF':['Page number'],'Extract PDF Pages':['First page','Last page'],'Rotate PDF':['Degrees (90, 180, 270)'],'Age Calculator':['Birth date'],'GPA Calculator':['Grade points, comma separated','Credits, comma separated'],'Percentage Calculator':['Percentage','Number'],'BMI Calculator':['Weight (kg)','Height (cm)'],'Discount Calculator':['Original price','Discount (%)'],'Loan Calculator':['Principal','Annual interest (%)','Months'],'Password Generator':['Length'],'Color Picker':['Color'],'Unit Converter':['Kilometers'],'Anime Watch Time':['Episodes','Minutes per episode']};
function Tool({t}){const [v,V]=S([]),[txt,T]=S(''),[files,F]=S([]),[out,O]=S(''),[pic,P]=S(''),[busy,B]=S(false);const n=t.n;const a=v.map(Number);async function run(){B(true);O('');P('');try{let r; if(t.g==='Image'){if(!files[0])throw Error('Choose an image');const im=await createImageBitmap(files[0]);const c=document.createElement('canvas');c.width=n==='Image Resizer'?a[0]:n==='Image Cropper'?a[2]:im.width;c.height=n==='Image Resizer'?a[1]:n==='Image Cropper'?a[3]:im.height;if(!c.width||!c.height||c.width>12000||c.height>12000)throw Error('Invalid dimensions');const ctx=c.getContext('2d');ctx.fillStyle='white';ctx.fillRect(0,0,c.width,c.height);if(n==='Image Cropper')ctx.drawImage(im,a[0],a[1],a[2],a[3],0,0,c.width,c.height);else ctx.drawImage(im,0,0,c.width,c.height);const type=n==='JPG to PNG'?'image/png':n==='WebP Converter'?'image/webp':'image/jpeg';const b=await new Promise(resolve=>c.toBlob(resolve,type,n==='Image Compressor'?Math.max(0,Math.min(1,a[0]??.7)):.92));if(!b)throw Error('Conversion failed');save(b,'toolnova.'+type.split('/')[1],type);r=`Saved ${Math.round(b.size/1024)} KB`;im.close();}else if(t.g==='PDF'){if(!files.length)throw Error('Choose files');const {PDFDocument,degrees}=await import('pdf-lib');if(n==='PDF to Image'){const pdfjs=await import('pdfjs-dist');const worker=await import('pdfjs-dist/build/pdf.worker.min.mjs?url');pdfjs.GlobalWorkerOptions.workerSrc=worker.default;const d=await pdfjs.getDocument({data:await files[0].arrayBuffer()}).promise;for(let i=1;i<=d.numPages;i++){const p=await d.getPage(i),vp=p.getViewport({scale:1.5}),c=document.createElement('canvas');c.width=vp.width;c.height=vp.height;await p.render({canvasContext:c.getContext('2d'),viewport:vp}).promise;save(await new Promise(res=>c.toBlob(res)),'page-'+i+'.png','image/png')}r='Pages exported (allow multiple downloads if prompted).'}else{const d=await PDFDocument.create();if(n==='Image to PDF'){for(const f of files){const b=await f.arrayBuffer();const im=f.type==='image/png'?await d.embedPng(b):await d.embedJpg(b);const p=d.addPage([im.width,im.height]);p.drawImage(im,{x:0,y:0,width:im.width,height:im.height})}}else{for(const f of n==='Merge PDF'?files:files.slice(0,1)){const src=await PDFDocument.load(await f.arrayBuffer());let ids=src.getPageIndices();if(n==='Split PDF')ids=[a[0]-1];if(n==='Extract PDF Pages')ids=ids.filter(i=>i>=a[0]-1&&i<a[1]);if(!ids.length||ids.some(i=>i<0||i>=src.getPageCount()))throw Error('Invalid page range');for(const p of await d.copyPages(src,ids)){if(n==='Rotate PDF')p.setRotation(degrees(p.getRotation().angle+a[0]));d.addPage(p)}}}save(await d.save(),'toolnova.pdf','application/pdf');r='PDF exported.'}}else{switch(n){case'Word Counter':r=txt.trim()?txt.trim().split(/\s+/u).length:0;break;case'Character Counter':r=[...txt].length;break;case'Case Converter':r='UPPERCASE\n'+txt.toUpperCase()+'\n\nlowercase\n'+txt.toLowerCase();break;case'Remove Duplicate Lines':r=[...new Set(txt.split('\n'))].join('\n');break;case'Text Sorter':r=txt.split('\n').sort((a,b)=>a.localeCompare(b)).join('\n');break;case'Text to Base64':r=btoa(Array.from(new TextEncoder().encode(txt),x=>String.fromCharCode(x)).join(''));break;case'Age Calculator':{const d=new Date(v[0]+'T00:00:00'),now=new Date();if(!Number.isFinite(+d)||d>now)throw Error('Invalid birth date');let y=now.getFullYear()-d.getFullYear();if(now.getMonth()<d.getMonth()||(now.getMonth()===d.getMonth()&&now.getDate()<d.getDate()))y--;r=y+' years';break}case'GPA Calculator':{const g=v[0].split(',').map(Number),c=v[1].split(',').map(Number);if(g.length!==c.length||c.some(x=>x<=0)||g.some(x=>x<0||x>4))throw Error('Enter matching grades (0–4) and positive credits');r=g.reduce((s,x,i)=>s+x*c[i],0)/c.reduce((s,x)=>s+x,0);break}case'Percentage Calculator':r=a[0]*a[1]/100;break;case'BMI Calculator':r=a[0]/(a[1]/100)**2;break;case'Discount Calculator':r=a[0]*(1-a[1]/100);break;case'Loan Calculator':{const i=a[1]/1200;r=i?a[0]*i/(1-(1+i)**(-a[2])):a[0]/a[2];break}case'QR Code Generator':{const q=await import('qrcode');P(await q.default.toDataURL(txt));r='QR code ready';break}case'Password Generator':{const chars='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*';const len=a[0]||16;if(len<8||len>128||!Number.isInteger(len))throw Error('Choose 8–128 characters');let p='';while(p.length<len){const x=crypto.getRandomValues(new Uint8Array(1))[0];if(x<Math.floor(256/chars.length)*chars.length)p+=chars[x%chars.length]}r=p;break}case'Color Picker':r=v[0]||'#7856ef';break;case'JSON Formatter':r=JSON.stringify(JSON.parse(txt),null,2);break;case'Unit Converter':r=(a[0]/1.609344).toFixed(3)+' miles';break;case'Anime Watch Time':r=(a[0]*a[1]/60).toFixed(2)+' hours';break}}if(typeof r==='number'){if(!Number.isFinite(r))throw Error('Enter valid numbers');r=String(Math.round(r*100)/100)}O(String(r));}catch(e){O('Error: '+e.message)}finally{B(false)}}return <section className="panel"><h1>{n}</h1><p>Free browser-based tool. Files are processed locally.</p>{['Image','PDF'].includes(t.g)&&<input type="file" multiple={['Merge PDF','Image to PDF'].includes(n)} accept={t.g==='Image'||n==='Image to PDF'?'image/*':'application/pdf'} onChange={e=>F([...e.target.files])}/ >}{(t.g==='Text'||['QR Code Generator','JSON Formatter'].includes(n))&&<textarea placeholder="Enter text" value={txt} onChange={e=>T(e.target.value)}/ >}{(specs[n]||[]).map((s,i)=><label key={s}>{s}<input type={n==='Age Calculator'?'date':n==='Color Picker'?'color':n==='GPA Calculator'?'text':'number'} step="any" value={v[i]??(n==='Color Picker'?'#7856ef':'')} onChange={e=>V(old=>{const z=[...old];z[i]=e.target.value;return z})}/></label>)}<button className="primary" disabled={busy} onClick={run}>{busy?'Processing…':'Run tool'}</button>{out&&<pre>{out}</pre>}{pic&&<><img src={pic} alt="Generated QR code"/><a download="qr.png" href={pic}>Download QR</a></>}</section>}

const descriptions = {
  'Image Compressor': 'Reduce image file size online with adjustable compression quality.',
  'Image Resizer': 'Resize images to your preferred width and height in pixels.',
  'JPG to PNG': 'Convert JPG images into PNG files online.',
  'PNG to JPG': 'Convert PNG images into JPG format online.',
  'WebP Converter': 'Convert images into efficient WebP files.',
  'Image Cropper': 'Crop images using custom dimensions.',
  'Merge PDF': 'Combine multiple PDF documents into one PDF file.',
  'Split PDF': 'Export an individual page from a PDF document.',
  'Image to PDF': 'Convert JPG and PNG images into a PDF document.',
  'PDF to Image': 'Convert PDF pages into PNG images.',
  'Rotate PDF': 'Rotate the pages of your PDF document.',
  'Extract PDF Pages': 'Extract a selected range of pages from a PDF.',
  'Word Counter': 'Count the number of words in your text.',
  'Character Counter': 'Count characters in your text instantly.',
  'Case Converter': 'Convert text to uppercase or lowercase.',
  'Remove Duplicate Lines': 'Remove repeated lines from your text.',
  'Text Sorter': 'Sort lines of text alphabetically.',
  'Text to Base64': 'Encode text into Base64 format.',
  'Age Calculator': 'Calculate your age in completed years using your birth date.',
  'GPA Calculator': 'Calculate your weighted GPA using grades and credits.',
  'Percentage Calculator': 'Calculate a percentage of any number.',
  'BMI Calculator': 'Calculate your body mass index using height and weight.',
  'Discount Calculator': 'Calculate the final price after a percentage discount.',
  'Loan Calculator': 'Estimate monthly loan repayments using interest and loan duration.',
  'QR Code Generator': 'Generate downloadable QR codes from text or links.',
  'Password Generator': 'Generate random passwords with customizable lengths.',
  'Color Picker': 'Select a color and find its hexadecimal color code.',
  'JSON Formatter': 'Format and validate JSON data online.',
  'Unit Converter': 'Convert kilometers into miles instantly.',
  'Anime Watch Time': 'Calculate total anime watching time using episode count and duration.'
};


const seoContent = {
  "Image Compressor": {
    "steps": [
      "Choose an image",
      "Enter a quality between 0 and 1",
      "Run the tool and download the JPEG"
    ],
    "feature": "Adjustable JPEG quality for sharing and web use",
    "question": "Will the file always be smaller?",
    "answer": "No. Output size depends on the original image and selected quality."
  },
  "Image Resizer": {
    "steps": [
      "Choose an image",
      "Enter the desired width and height in pixels",
      "Run the tool to download the resized JPEG"
    ],
    "feature": "Custom pixel dimensions for thumbnails and uploads",
    "question": "Is the aspect ratio preserved automatically?",
    "answer": "No. Enter proportional dimensions to avoid stretching."
  },
  "JPG to PNG": {
    "steps": [
      "Select a JPG image",
      "Click Run tool",
      "Download the PNG file"
    ],
    "feature": "PNG output for workflows requiring that format",
    "question": "Does conversion restore lost detail?",
    "answer": "No. Converting a JPEG cannot recover detail lost during compression."
  },
  "PNG to JPG": {
    "steps": [
      "Select a PNG image",
      "Click Run tool",
      "Download the JPEG"
    ],
    "feature": "JPEG output for sharing and compatibility",
    "question": "What happens to transparency?",
    "answer": "Transparent areas are filled with white."
  },
  "WebP Converter": {
    "steps": [
      "Select an image",
      "Click Run tool",
      "Download the converted WebP"
    ],
    "feature": "WebP output in browsers supporting WebP encoding",
    "question": "Is transparency preserved?",
    "answer": "No. This tool fills the background with white."
  },
  "Image Cropper": {
    "steps": [
      "Select an image",
      "Enter left and top offsets and crop width and height",
      "Run the tool to export the crop"
    ],
    "feature": "Pixel-based crop selection",
    "question": "What are the offsets measured from?",
    "answer": "The top-left corner of the original image."
  },
  "Merge PDF": {
    "steps": [
      "Select multiple PDF files",
      "Check the selection order",
      "Run the tool to download one PDF"
    ],
    "feature": "Combine documents into a single file",
    "question": "Can I merge password-protected PDFs?",
    "answer": "Encrypted PDFs may not be supported."
  },
  "Split PDF": {
    "steps": [
      "Select a PDF",
      "Enter the page number starting at 1",
      "Run the tool to download that page"
    ],
    "feature": "Export one selected page as a PDF",
    "question": "Does this split every page at once?",
    "answer": "No. It exports one page per run."
  },
  "Image to PDF": {
    "steps": [
      "Select JPG or PNG images",
      "Check their selection order",
      "Run the tool to download the PDF"
    ],
    "feature": "One PDF page per selected image",
    "question": "Which formats are supported?",
    "answer": "Use JPEG or PNG files."
  },
  "PDF to Image": {
    "steps": [
      "Select a PDF",
      "Click Run tool",
      "Allow multiple downloads if prompted"
    ],
    "feature": "Export each page as a PNG image",
    "question": "Does it export every page?",
    "answer": "Yes. Each page is rendered and downloaded separately."
  },
  "Rotate PDF": {
    "steps": [
      "Select a PDF",
      "Enter 90, 180 or 270 degrees",
      "Run the tool to save the rotated PDF"
    ],
    "feature": "Rotate all pages together",
    "question": "Can I rotate just one page?",
    "answer": "Not directly. Extract that page first if needed."
  },
  "Extract PDF Pages": {
    "steps": [
      "Select a PDF",
      "Enter first and last page numbers starting at 1",
      "Run the tool to download the range"
    ],
    "feature": "Export a consecutive page range",
    "question": "Is the last page included?",
    "answer": "Yes, both endpoints are included for a valid range."
  },
  "Word Counter": {
    "steps": [
      "Paste your text",
      "Click Run tool",
      "Read the word count"
    ],
    "feature": "Quick whitespace-based word counting",
    "question": "How are words counted?",
    "answer": "Text is split at whitespace, so linguistic word boundaries may differ."
  },
  "Character Counter": {
    "steps": [
      "Paste your text",
      "Click Run tool",
      "Read the character count"
    ],
    "feature": "Counts Unicode code points including spaces",
    "question": "Does an emoji always count as one?",
    "answer": "No. Some displayed emoji contain multiple code points."
  },
  "Case Converter": {
    "steps": [
      "Paste your text",
      "Click Run tool",
      "Copy the uppercase or lowercase result"
    ],
    "feature": "Both case variants in one result",
    "question": "Does it support title case?",
    "answer": "No. This version produces uppercase and lowercase only."
  },
  "Remove Duplicate Lines": {
    "steps": [
      "Paste text with one item per line",
      "Click Run tool",
      "Copy the cleaned list"
    ],
    "feature": "Keeps the first occurrence of each exact line",
    "question": "Are differently capitalized lines duplicates?",
    "answer": "No. Matching is case-sensitive."
  },
  "Text Sorter": {
    "steps": [
      "Paste one item per line",
      "Click Run tool",
      "Copy the sorted list"
    ],
    "feature": "Locale-aware alphabetical sorting",
    "question": "Does it remove duplicates?",
    "answer": "No. Repeated lines remain in the result."
  },
  "Text to Base64": {
    "steps": [
      "Paste text",
      "Click Run tool",
      "Copy the encoded output"
    ],
    "feature": "UTF-8 text encoding for development workflows",
    "question": "Is Base64 encryption?",
    "answer": "No. It is reversible encoding and does not protect secrets."
  },
  "Age Calculator": {
    "steps": [
      "Select your birth date",
      "Click Run tool",
      "Read your age in completed years"
    ],
    "feature": "Birthday-aware age calculation",
    "question": "Does it show months and days?",
    "answer": "No. This version reports completed years only."
  },
  "GPA Calculator": {
    "steps": [
      "Enter comma-separated grade points from 0 to 4",
      "Enter matching positive credits",
      "Run the tool to calculate weighted GPA"
    ],
    "feature": "Credit-weighted calculation on a 4-point scale",
    "question": "Does it convert letter grades?",
    "answer": "No. Enter numerical grade points yourself."
  },
  "Percentage Calculator": {
    "steps": [
      "Enter the percentage",
      "Enter the number",
      "Click Run tool"
    ],
    "feature": "Find a percentage of a number",
    "question": "What is 15 percent of 200?",
    "answer": "30, calculated as 15 × 200 ÷ 100."
  },
  "BMI Calculator": {
    "steps": [
      "Enter weight in kilograms",
      "Enter height in centimeters",
      "Click Run tool"
    ],
    "feature": "Metric BMI calculation",
    "question": "Does BMI diagnose health conditions?",
    "answer": "No. BMI is a screening measure and not a diagnosis."
  },
  "Discount Calculator": {
    "steps": [
      "Enter the original price",
      "Enter the discount percentage",
      "Click Run tool"
    ],
    "feature": "Calculate the discounted price",
    "question": "Does it include tax?",
    "answer": "No. The result applies only the entered discount."
  },
  "Loan Calculator": {
    "steps": [
      "Enter principal and annual interest rate",
      "Enter repayment duration in months",
      "Click Run tool"
    ],
    "feature": "Estimate fixed monthly amortizing payments",
    "question": "Does it include fees?",
    "answer": "No. Actual lender payments may include fees and other charges."
  },
  "QR Code Generator": {
    "steps": [
      "Enter text or a URL",
      "Click Run tool",
      "Download the QR image"
    ],
    "feature": "Downloadable QR code for text or links",
    "question": "Does it host my link?",
    "answer": "No. It encodes the text or URL you enter."
  },
  "Password Generator": {
    "steps": [
      "Enter a length from 8 to 128",
      "Click Run tool",
      "Copy the generated password"
    ],
    "feature": "Browser cryptographic randomness with letters, numbers and symbols",
    "question": "Is the password sent to a server by the generator?",
    "answer": "No. Generation takes place locally in the browser."
  },
  "Color Picker": {
    "steps": [
      "Choose a color",
      "Click Run tool",
      "Copy its hexadecimal value"
    ],
    "feature": "Hex color codes for web design",
    "question": "What format is the result?",
    "answer": "A six-digit hexadecimal RGB color code."
  },
  "JSON Formatter": {
    "steps": [
      "Paste valid JSON",
      "Click Run tool",
      "Copy the formatted output"
    ],
    "feature": "Two-space indentation and syntax checking",
    "question": "Does it repair invalid JSON?",
    "answer": "No. Invalid JSON produces an error."
  },
  "Unit Converter": {
    "steps": [
      "Enter a distance in kilometers",
      "Click Run tool",
      "Read the distance in miles"
    ],
    "feature": "Kilometer-to-mile conversion to three decimal places",
    "question": "Can it convert weight or temperature?",
    "answer": "No. This version converts kilometers to miles only."
  },
  "Anime Watch Time": {
    "steps": [
      "Enter the episode count",
      "Enter minutes per episode",
      "Click Run tool"
    ],
    "feature": "Estimate total viewing hours",
    "question": "Does it include movies or breaks?",
    "answer": "Only if you account for their duration separately."
  }
};

const GA_ID = 'G-CM7ZZ5EJHX';
function startAnalytics() {
  if (localStorage.getItem('toolnova-consent') !== 'accepted') return;
  if (document.getElementById('toolnova-ga')) return;
  window['ga-disable-' + GA_ID] = false;
  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { window.dataLayer.push(arguments); };
  window.gtag('js', new Date());
  window.gtag('config', GA_ID, {allow_google_signals: false, allow_ad_personalization_signals: false});
  const script = document.createElement('script');
  script.id = 'toolnova-ga';
  script.async = true;
  script.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_ID;
  document.head.appendChild(script);
}
function CookieConsent({dark}) {
  const [open, setOpen] = S(!['accepted','rejected'].includes(localStorage.getItem('toolnova-consent')));
  React.useEffect(() => {
    startAnalytics();
    const show = () => setOpen(true);
    window.addEventListener('toolnova-cookie-settings', show);
    return () => window.removeEventListener('toolnova-cookie-settings', show);
  }, []);
  function choose(accepted) {
    localStorage.setItem('toolnova-consent', accepted ? 'accepted' : 'rejected');
    setOpen(false);
    if (accepted) startAnalytics();
    else {
      window['ga-disable-' + GA_ID] = true;
      document.cookie.split(';').forEach(cookie => {
        const name = cookie.split('=')[0].trim();
        if (name === '_ga' || name.startsWith('_ga_')) {
          document.cookie = name + '=; Max-Age=0; path=/';
          document.cookie = name + '=; Max-Age=0; path=/; domain=' + location.hostname;
        }
      });
      if (document.getElementById('toolnova-ga')) location.reload();
    }
  }
  if (!open) return null;
  return <aside className="panel" aria-label="Cookie preferences" style={{position:'fixed',bottom:16,right:16,left:'auto',width:'min(420px, calc(100% - 32px))',boxSizing:'border-box',zIndex:9999,boxShadow:'0 8px 40px #0005',background:dark?'#171b2b':'#fff',color:dark?'#fff':'#172033',borderRadius:16,padding:20}}>
    <h2>Your privacy matters</h2>
    <p>ToolNova uses optional Google Analytics cookies to understand website traffic. Your selected files are processed locally.</p>
    <a href="/privacy" style={{color:dark?'#b9a7ff':'#5935bd'}}>Privacy Policy</a>
    <div style={{display:'flex',gap:12,marginTop:16}}>
      <button style={{flex:1,background:'#7856ef',color:'#fff'}} onClick={() => choose(false)}>Reject</button>
      <button style={{flex:1,background:'#7856ef',color:'#fff'}} onClick={() => choose(true)}>Accept</button>
    </div>
  </aside>;
}

function App() {
  const [dark, D] = S(localStorage.theme !== 'light');
  const [q, Q] = S('');
  const [g, G] = S('All');
  const [fav, F] = S(
    JSON.parse(localStorage.favorites || '[]')
  );

  const path = location.pathname.replace(/^\/+|\/+$/g, '');

  const t = tools.find(item => slug(item.n) === path);

  const legal = {
  about: `Welcome to ToolNova, a free online platform designed to make everyday digital tasks easier.

ToolNova provides 30 online tools for image editing, PDF management, text processing, calculations and general utilities.

Our goal is to provide simple, accessible and convenient tools for students, professionals, creators and everyday users.

Our tools work directly in your browser without requiring software installation or account registration.

We are committed to improving ToolNova and providing a useful experience for everyone.`,

  privacy: `Privacy Policy

Last updated: November 29, 2026

ToolNova respects your privacy.

1. File Processing
Files selected for our tools are processed locally in your browser. ToolNova does not intentionally upload these files to its servers.

2. Local Storage
We use browser local storage to remember your theme, favorite tools and cookie preferences.

3. Google Analytics
With your consent, we use Google Analytics to understand website usage, device information and visitor interactions.

4. Cookies
You can accept or reject optional analytics cookies and change your preferences through Cookie Settings in the footer.

5. Advertising
ToolNova is preparing to use Google AdSense. Advertising is not currently enabled. This policy will be updated before advertising is activated.

6. Hosting
Our hosting provider may process technical information such as IP addresses and browser requests to deliver and protect the website.

7. External Services
Third-party services may have their own privacy policies.

8. Your Privacy Choices
You can manage cookies, clear local storage and contact us regarding privacy concerns.

9. Contact
For privacy-related questions, email k4436423@gmail.com.`,

  terms: `Terms and Conditions

By using ToolNova, you agree to these terms.

1. Free Access
ToolNova provides free online utilities for personal and lawful use.

2. Acceptable Use
Users must not misuse the website, distribute malicious content or interfere with its operation.

3. User Responsibility
You are responsible for the files and information you process using our tools.

4. Accuracy
We aim to provide useful results but cannot guarantee complete accuracy or uninterrupted availability.

5. Limitation of Liability
To the extent permitted by applicable law, ToolNova is not responsible for losses resulting from reliance on tool results.

6. Changes
We may update, improve or discontinue tools and website features.

7. Contact
For questions about these terms, contact k4436423@gmail.com.`,

  contact: `Contact Us

Thank you for visiting ToolNova.

We welcome your questions, feedback, suggestions and reports about website issues.

You can contact us for:

- Technical support
- Tool errors
- Feature requests
- Privacy concerns
- Business inquiries

Email: k4436423@gmail.com

Please do not include passwords, confidential documents or sensitive personal information in your messages.`,

  disclaimer: `Disclaimer

ToolNova provides online tools for general informational and practical purposes.

Although we aim to provide accurate results, all tools are provided without guarantees of accuracy or suitability for a particular purpose.

Financial calculations are estimates and do not constitute financial advice.

BMI calculations are general screening estimates and do not constitute medical advice.

Users should independently verify important results and keep backups of original files.

For questions, contact k4436423@gmail.com.`
};

  React.useEffect(() => {
    const oldPath = location.hash.slice(1);

    if (
      oldPath &&
      !path &&
      (tools.some(item => slug(item.n) === oldPath) ||
        Object.hasOwn(legal, oldPath))
    ) {
      location.replace('/' + oldPath);
    }
  }, []);

  React.useEffect(() => {
    const title = t
      ? t.n + ' Online Free | ToolNova'
      : Object.hasOwn(legal, path)
      ? path.charAt(0).toUpperCase() + path.slice(1) + ' | ToolNova'
      : path
      ? 'Page Not Found | ToolNova'
      : 'ToolNova - Free Online Tools';

    const description = t
      ? descriptions[t.n] + ' Free browser-based tool.'
      : legal[path] ||
        'Use 30 free online image, PDF, text, calculator and utility tools.';

    document.title = title;

    let meta = document.querySelector('meta[name="description"]');

    if (!meta) {
      meta = document.createElement('meta');
      meta.name = 'description';
      document.head.appendChild(meta);
    }

    meta.content = description;

    let canonical = document.querySelector('link[rel="canonical"]');

    if (!canonical) {
      canonical = document.createElement('link');
      canonical.rel = 'canonical';
      document.head.appendChild(canonical);
    }

    canonical.href =
      'https://toolnova-96x.pages.dev/' + path;
  }, [path]);

  return (
    <div className={dark ? 'site' : 'site light'}>
      <header>
        <a href="/">◈ ToolNova</a>

        <button onClick={() => {
          D(!dark);
          localStorage.theme = dark ? 'light' : 'dark';
        }}>
          {dark ? '☀ Light' : '☾ Dark'}
        </button>
      </header>

      <main>
        {t ? (
          <>
            <a href="/">← All tools</a>

            <Tool key={path} t={t} />

            <section className="panel">
              <h2>About {t.n}</h2>
              <p>{descriptions[t.n]}</p>

              <h2>How to use {t.n}</h2>
              <ol>
                {seoContent[t.n].steps.map(step => <li key={step}>{step}</li>)}
              </ol>

              <h2>Features and benefits</h2>
              <ul>
                <li>{seoContent[t.n].feature}</li>
                <li>Free to use without creating an account.</li>
                <li>Tool inputs are processed in your browser.</li>
              </ul>

              <h2>Frequently asked questions</h2>
              <h3>{seoContent[t.n].question}</h3>
              <p>{seoContent[t.n].answer}</p>
              <h3>Is {t.n} free to use?</h3>
              <p>Yes. ToolNova does not require a subscription or account to use this tool.</p>

              <h2>Related tools</h2>

              <div className="grid">
                {tools
                  .filter(item => item.g === t.g && item.n !== t.n)
                  .map(item => (
                    <article key={item.n}>
                      <a href={'/' + slug(item.n)}>
                        <h3>{item.n}</h3>
                        <p>{descriptions[item.n]}</p>
                      </a>
                    </article>
                  ))}
              </div>
            </section>
          </>
        ) : Object.hasOwn(legal, path) ? (
          <section className="panel">
            <h1>{path.charAt(0).toUpperCase() + path.slice(1)}</h1>
            <p style={{whiteSpace: 'pre-line', lineHeight: 1.8}}>
  {legal[path]}
</p>
          </section>
        ) : path ? (
          <section className="panel">
            <h1>Page not found</h1>
            <a href="/">Return to all tools</a>
          </section>
        ) : (
          <>
            <section className="hero">
              <small>YOUR ALL-IN-ONE DIGITAL TOOLBOX</small>

              <h1>
                Every tool you need.<br />
                <em>Absolutely free.</em>
              </h1>

              <p>Fast, simple and private online tools.</p>

              <input
                placeholder="Search for a tool…"
                value={q}
                onChange={e => Q(e.target.value)}
              />
            </section>

            <h2>Explore tools</h2>

            <nav>
              {['All', ...Object.keys(groups), 'Favorites'].map(x => (
                <button
                  className={g === x ? 'primary' : ''}
                  key={x}
                  onClick={() => G(x)}
                >
                  {x}
                </button>
              ))}
            </nav>

            <div className="grid">
              {tools
                .filter(t =>
                  (g === 'All' ||
                    g === t.g ||
                    (g === 'Favorites' && fav.includes(t.n))) &&
                  t.n.toLowerCase().includes(q.toLowerCase())
                )
                .map(t => (
                  <article key={t.n}>
                    <button
                      className="star"
                      aria-label="Toggle favorite"
                      onClick={() => {
                        const f = fav.includes(t.n)
                          ? fav.filter(x => x !== t.n)
                          : [...fav, t.n];

                        F(f);
                        localStorage.favorites = JSON.stringify(f);
                      }}
                    >
                      {fav.includes(t.n) ? '★' : '☆'}
                    </button>

                    <a href={'/' + slug(t.n)}>
                      <small>{t.g}</small>
                      <h3>{t.n} ↗</h3>
                      <p>{descriptions[t.n]}</p>
                    </a>
                  </article>
                ))}
            </div>
          </>
        )}
      </main>

      <footer>
        {Object.keys(legal).map(x => (
          <a key={x} href={'/' + x}>{x}</a>
        ))}
        <button onClick={() => window.dispatchEvent(new Event('toolnova-cookie-settings'))}>Cookie Settings</button>
        <p>© 2026 ToolNova</p>
      </footer>
      <CookieConsent dark={dark} />
    </div>
  );
}

createRoot(document.getElementById('root')).render(<App/>);
