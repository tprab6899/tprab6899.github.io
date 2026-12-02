/* PainMap: turns the report (the same HTML the app prints) into a PDF file on the phone.
   Nothing is uploaded: html2canvas draws each report page, jsPDF puts the drawings on letter pages
   at the same size and margins as printing. Loaded only when someone taps "Send to my physio". */
(function () {
  'use strict';
  var IN = 72; // PDF points per inch
  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  // reportHtml: the full report document. Resolves to a Blob (application/pdf).
  window.pmMakePdf = function (reportHtml, opts) {
    opts = opts || {};
    var H2C = window.html2canvas, JSPDF = window.jspdf && window.jspdf.jsPDF;
    if (!H2C || !JSPDF) return Promise.reject(new Error('pdf libraries missing'));
    var f = document.createElement('iframe');
    f.setAttribute('aria-hidden', 'true');
    f.setAttribute('tabindex', '-1');
    // Off screen, at the width of a printed page, so the layout matches print.
    f.style.cssText = 'position:fixed;left:-10000px;top:0;width:840px;height:1100px;border:0;opacity:0;pointer-events:none';
    document.body.appendChild(f);
    var done = function () { try { f.remove(); } catch (e) {} };
    return new Promise(function (resolve, reject) {
      f.onload = function () { resolve(); };
      f.srcdoc = reportHtml;
      setTimeout(resolve, 3000);
    }).then(function () { return wait(400); }).then(function () {
      var d = f.contentDocument;
      try { d.documentElement.style.zoom = 1; } catch (e) {}
      var pages = Array.prototype.slice.call(d.querySelectorAll('.page'));
      if (!pages.length) throw new Error('no report pages');
      // Remember each page's print scale, then draw it at full size (no zoom) for a sharp picture.
      var scales = pages.map(function (p) { var z = parseFloat(getComputedStyle(p).getPropertyValue('--pz')); return z > 0 && z <= 1 ? z : 0.9; });
      pages.forEach(function (p) { p.style.zoom = 1; });
      var pdf = new JSPDF({ unit: 'pt', format: 'letter', compress: true });
      var chain = Promise.resolve();
      pages.forEach(function (p, i) {
        chain = chain.then(function () {
          return H2C(p, { scale: opts.scale || 2, backgroundColor: '#ffffff', logging: false, useCORS: false, windowWidth: 840 });
        }).then(function (canvas) {
          if (i > 0) pdf.addPage('letter', 'portrait');
          var z = scales[i];
          var boxW = 7.4 * IN, w = boxW * z, h = w * canvas.height / canvas.width;
          var x = 0.55 * IN + (boxW - w) / 2, y = 0.45 * IN;
          var maxH = 11 * IN - y - 0.3 * IN;
          if (h > maxH) { w = w * maxH / h; h = maxH; x = (8.5 * IN - w) / 2; }
          pdf.addImage(canvas.toDataURL('image/jpeg', 0.9), 'JPEG', x, y, w, h, undefined, 'FAST');
        });
      });
      return chain.then(function () { var b = pdf.output('blob'); done(); return b; });
    }).catch(function (e) { done(); throw e; });
  };
  // Loads the two libraries from this site, once.
  var loading = null;
  window.pmLoadPdfLibs = function (base) {
    if (window.html2canvas && window.jspdf) return Promise.resolve();
    if (loading) return loading;
    var add = function (src) { return new Promise(function (res, rej) { var s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = function () { rej(new Error('could not load ' + src)); }; document.head.appendChild(s); }); };
    loading = Promise.all([add(base + 'vendor/html2canvas-1.4.1.min.js'), add(base + 'vendor/jspdf-4.2.1.umd.min.js')]).catch(function (e) { loading = null; throw e; });
    return loading;
  };
})();
