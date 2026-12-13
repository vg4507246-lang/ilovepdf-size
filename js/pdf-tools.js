(function () {
  'use strict';

  var COMPRESSION_STEPS = [
    { scale: 1.4, quality: 0.7 },
    { scale: 1.2, quality: 0.55 },
    { scale: 1.0, quality: 0.45 },
    { scale: 0.85, quality: 0.35 },
    { scale: 0.7, quality: 0.28 },
    { scale: 0.55, quality: 0.22 }
  ];

  var isHindi = document.documentElement.lang === 'hi';

  var STRINGS = {
    en: {
      invalidPdfType: 'Please select a valid PDF file (.pdf).',
      invalidImageType: 'Please select valid JPG or PNG images.',
      invalidTarget: 'Enter a target size greater than 0 KB.',
      passwordError: 'This PDF is password-protected. Please remove the password from the file first, then try again.',
      corruptError: 'This file appears to be damaged or is not a readable PDF.',
      libraryMissing: 'PDF processing libraries could not load. Please check your internet connection and reload the page.',
      readingPdf: 'Checking PDF file...',
      alreadyUnderTitle: 'Already under target size',
      alreadyUnderDesc: function (sizeStr, targetStr) {
        return 'Your PDF (' + sizeStr + ') is already at or under ' + targetStr + '. Compression was skipped so original text clarity stays intact.';
      },
      stepProgress: function (stepIdx, totalSteps, pageIdx, totalPages) {
        return 'Pass ' + stepIdx + ' of ' + totalSteps + ' · rendering page ' + pageIdx + ' of ' + totalPages;
      },
      savingPdf: 'Building compressed PDF...',
      targetReachedTitle: 'Target size reached',
      targetReachedDesc: function (afterStr, targetStr) {
        return 'Compressed PDF is ' + afterStr + ', ready for portals requiring ' + targetStr + ' or less. Keep your original file because text in the compressed PDF is non-selectable.';
      },
      targetMissedTitle: 'Smallest possible size reached',
      targetMissedDesc: function (afterStr, targetStr) {
        return 'Even at the lowest quality step, this PDF is ' + afterStr + ' (above your ' + targetStr + ' target). You can download this smallest result below, or split the PDF into fewer pages first. Keep your original file.';
      },
      genericCompressError: 'Could not compress this PDF. Please try another file.',
      mergePasswordError: function (name) {
        return '"' + name + '" is password-protected and cannot be merged until unlocked.';
      },
      mergeCorruptError: function (name) {
        return '"' + name + '" could not be read. It may be damaged or not a valid PDF.';
      },
      mergeNeedTwo: 'Please add at least 2 PDF files to merge.',
      mergingFile: function (idx, total, name) {
        return 'Copying pages from file ' + idx + ' of ' + total + ': ' + name;
      },
      mergingSave: 'Saving merged PDF...',
      mergeDoneTitle: 'PDFs merged successfully',
      mergeDoneDesc: function (count, pages, sizeStr) {
        return 'Combined ' + count + ' files (' + pages + ' total pages, ' + sizeStr + '). Ready to download.';
      },
      pagesLabel: function (n) {
        return n === 1 ? '1 page' : n + ' pages';
      },
      moveUp: 'Move up',
      moveDown: 'Move down',
      remove: 'Remove',
      downloadOriginal: 'Download Original PDF',
      downloadCompressed: 'Download Compressed PDF',
      splitInvalidRange: function (maxPages) {
        return 'Enter valid page numbers between 1 and ' + maxPages + ' (for example: 1-3, 5).';
      },
      splitWorking: 'Extracting selected pages...',
      splitDoneTitle: 'PDF split successfully',
      splitDoneDesc: function (count, sizeStr) {
        return 'Extracted ' + count + (count === 1 ? ' page' : ' pages') + ' (' + sizeStr + '). Ready to download.';
      },
      rotateWorking: 'Rotating PDF pages...',
      rotateDoneTitle: 'PDF rotated successfully',
      rotateDoneDesc: function (angle, pages) {
        return 'Rotated ' + pages + ' ' + (pages === 1 ? 'page' : 'pages') + ' by ' + angle + '° clockwise.';
      },
      pdfToJpgProgress: function (page, total) {
        return 'Rendering page ' + page + ' of ' + total + ' to JPEG...';
      },
      pdfToJpgDoneTitle: 'Pages converted to JPEG',
      pdfToJpgDoneDesc: function (total) {
        return 'Converted ' + total + ' ' + (total === 1 ? 'page' : 'pages') + '. Download any page image below.';
      },
      downloadPage: function (page) {
        return 'Download Page ' + page + ' JPG';
      },
      imgToPdfNeedOne: 'Please add at least 1 JPG or PNG image.',
      imgToPdfProgress: function (idx, total) {
        return 'Adding image ' + idx + ' of ' + total + '...';
      },
      imgToPdfDoneTitle: 'PDF created from images',
      imgToPdfDoneDesc: function (count, sizeStr) {
        return 'Combined ' + count + ' ' + (count === 1 ? 'image' : 'images') + ' into one PDF (' + sizeStr + ').';
      },
      contactMissing: 'Please fill in your name, a valid email address, and your message.',
      contactSuccess: 'Message prepared. Click the email link below to open your mail app, or copy our contact address directly.',
      orgPageNum: function (p) { return 'Page ' + p; },
      orgMoveLeft: 'Move earlier',
      orgMoveRight: 'Move later',
      orgNeedOne: 'Keep at least 1 page before saving.',
      orgRendering: function (p, total) { return 'Loading page ' + p + ' of ' + total + '...'; },
      orgSaving: 'Rebuilding organized PDF...',
      orgDoneTitle: 'PDF organized successfully',
      orgDoneDesc: function (count, sizeStr) { return 'Saved ' + count + ' ' + (count === 1 ? 'page' : 'pages') + ' (' + sizeStr + ').'; },
      numWorking: 'Adding page numbers...',
      numDoneTitle: 'Page numbers added',
      numDoneDesc: function (count, sizeStr) { return 'Numbered ' + count + ' ' + (count === 1 ? 'page' : 'pages') + ' (' + sizeStr + ').'; },
      wmNeedText: 'Enter watermark text to stamp onto your PDF.',
      wmWorking: 'Applying watermark...',
      wmDoneTitle: 'Watermark added',
      wmDoneDesc: function (count, sizeStr) { return 'Stamped watermark on ' + count + ' ' + (count === 1 ? 'page' : 'pages') + ' (' + sizeStr + ').'; },
      cropTooLarge: 'Crop margins are larger than the page dimensions.',
      cropWorking: 'Cropping PDF pages...',
      cropDoneTitle: 'PDF cropped successfully',
      cropDoneDesc: function (count, sizeStr) { return 'Cropped ' + count + ' ' + (count === 1 ? 'page' : 'pages') + ' (' + sizeStr + ').'; },
      flattenProgress: function (p, total) { return 'Flattening page ' + p + ' of ' + total + '...'; },
      flattenDoneTitle: 'PDF flattened successfully',
      flattenDoneDesc: function (count, sizeStr) { return 'Flattened ' + count + ' ' + (count === 1 ? 'page' : 'pages') + ' into non-editable images (' + sizeStr + ').'; }
    },
    hi: {
      invalidPdfType: 'कृपया एक मान्य PDF फ़ाइल (.pdf) चुनें।',
      invalidImageType: 'कृपया मान्य JPG या PNG इमेज चुनें।',
      invalidTarget: 'कृपया 0 KB से बड़ा लक्ष्य आकार (Target Size) दर्ज करें।',
      passwordError: 'यह PDF पासवर्ड से सुरक्षित है। कृपया पहले इसका पासवर्ड हटाएं और फिर प्रयास करें।',
      corruptError: 'यह फ़ाइल क्षतिग्रस्त है या मान्य PDF नहीं है।',
      libraryMissing: 'PDF प्रोसेसिंग लाइब्रेरी लोड नहीं हो सकी। कृपया इंटरनेट कनेक्शन जांचें और पेज रीलोड करें।',
      readingPdf: 'PDF फ़ाइल की जांच की जा रही है...',
      alreadyUnderTitle: 'फ़ाइल पहले से लक्ष्य से छोटी है',
      alreadyUnderDesc: function (sizeStr, targetStr) {
        return 'आपकी PDF (' + sizeStr + ') पहले से ही ' + targetStr + ' या उससे कम है। मूल टेक्स्ट की गुणवत्ता बनाए रखने के लिए कम्प्रेशन नहीं किया गया।';
      },
      stepProgress: function (stepIdx, totalSteps, pageIdx, totalPages) {
        return 'चरण ' + stepIdx + ' / ' + totalSteps + ' · पेज ' + pageIdx + ' / ' + totalPages + ' प्रोसेस हो रहा है';
      },
      savingPdf: 'कम्प्रेस्ड PDF तैयार की जा रही है...',
      targetReachedTitle: 'लक्ष्य आकार प्राप्त हो गया',
      targetReachedDesc: function (afterStr, targetStr) {
        return 'आपकी PDF अब ' + afterStr + ' की है और ' + targetStr + ' या उससे कम वाले पोर्टल पर अपलोड के लिए तैयार है। कृपया मूल फ़ाइल संभाल कर रखें क्योंकि कम्प्रेस्ड PDF का टेक्स्ट सेलेक्ट नहीं होगा।';
      },
      targetMissedTitle: 'सबसे छोटा संभव आकार तैयार है',
      targetMissedDesc: function (afterStr, targetStr) {
        return 'न्यूनतम क्वालिटी स्तर पर भी यह PDF ' + afterStr + ' की है (आपके ' + targetStr + ' लक्ष्य से अधिक)। आप नीचे से यह सबसे छोटी फ़ाइल डाउनलोड कर सकते हैं, या पहले पेज कम करके पुनः प्रयास करें। मूल फ़ाइल सुरक्षित रखें।';
      },
      genericCompressError: 'इस PDF को कम्प्रेस नहीं किया जा सका। कृपया दूसरी फ़ाइल आज़माएं।',
      mergePasswordError: function (name) {
        return '"' + name + '" पासवर्ड से सुरक्षित है। पासवर्ड हटाए बिना इसे मर्ज नहीं किया जा सकता।';
      },
      mergeCorruptError: function (name) {
        return '"' + name + '" को पढ़ा नहीं जा सका। यह फ़ाइल क्षतिग्रस्त हो सकती है या मान्य PDF नहीं है।';
      },
      mergeNeedTwo: 'मर्ज करने के लिए कृपया कम से कम 2 PDF फ़ाइलें जोड़ें।',
      mergingFile: function (idx, total, name) {
        return 'फ़ाइल ' + idx + ' / ' + total + ' के पेज जोड़े जा रहे हैं: ' + name;
      },
      mergingSave: 'मर्ज की गई PDF सहेजी जा रही है...',
      mergeDoneTitle: 'PDF सफलतापूर्वक मर्ज हो गई',
      mergeDoneDesc: function (count, pages, sizeStr) {
        return count + ' फ़ाइलें (' + pages + ' कुल पेज, ' + sizeStr + ') सफलतापूर्वक जुड़ गईं। डाउनलोड के लिए तैयार।';
      },
      pagesLabel: function (n) {
        return n + ' पेज';
      },
      moveUp: 'ऊपर ले जाएं',
      moveDown: 'नीचे ले जाएं',
      remove: 'हटाएं',
      downloadOriginal: 'मूल PDF डाउनलोड करें',
      downloadCompressed: 'कम्प्रेस्ड PDF डाउनलोड करें',
      splitInvalidRange: function (maxPages) {
        return 'कृपया 1 से ' + maxPages + ' के बीच मान्य पेज नंबर लिखें (जैसे: 1-3, 5)।';
      },
      splitWorking: 'चुने हुए पेज निकाले जा रहे हैं...',
      splitDoneTitle: 'PDF सफलतापूर्वक विभाजित हुई',
      splitDoneDesc: function (count, sizeStr) {
        return count + ' पेज अलग किए गए (' + sizeStr + ')। डाउनलोड के लिए तैयार।';
      },
      rotateWorking: 'PDF पेज घुमाए जा रहे हैं...',
      rotateDoneTitle: 'PDF सफलतापूर्वक रोटेट हुई',
      rotateDoneDesc: function (angle, pages) {
        return pages + ' पेज ' + angle + '° घड़ी की दिशा में घुमाए गए।';
      },
      pdfToJpgProgress: function (page, total) {
        return 'पेज ' + page + ' / ' + total + ' को JPEG में बदला जा रहा है...';
      },
      pdfToJpgDoneTitle: 'पेज JPEG में बदल गए',
      pdfToJpgDoneDesc: function (total) {
        return total + ' पेज तैयार हैं। नीचे से प्रत्येक पेज की इमेज डाउनलोड करें।';
      },
      downloadPage: function (page) {
        return 'पेज ' + page + ' JPG डाउनलोड करें';
      },
      imgToPdfNeedOne: 'कृपया कम से कम 1 JPG या PNG इमेज जोड़ें।',
      imgToPdfProgress: function (idx, total) {
        return 'इमेज ' + idx + ' / ' + total + ' जोड़ी जा रही है...';
      },
      imgToPdfDoneTitle: 'इमेज से PDF तैयार हो गई',
      imgToPdfDoneDesc: function (count, sizeStr) {
        return count + ' इमेज को एक PDF में जोड़ा गया (' + sizeStr + ')।';
      },
      contactMissing: 'कृपया अपना नाम, मान्य ईमेल पता और संदेश भरें।',
      contactSuccess: 'आपका संदेश तैयार है। ईमेल ऐप खोलने के लिए नीचे दिए गए लिंक पर क्लिक करें।',
      orgPageNum: function (p) { return 'पेज ' + p; },
      orgMoveLeft: 'पीछे ले जाएं',
      orgMoveRight: 'आगे ले जाएं',
      orgNeedOne: 'सेव करने से पहले कम से कम 1 पेज रखें।',
      orgRendering: function (p, total) { return 'पेज ' + p + ' / ' + total + ' लोड हो रहा है...'; },
      orgSaving: 'व्यवस्थित PDF सहेजी जा रही है...',
      orgDoneTitle: 'PDF सफलतापूर्वक व्यवस्थित हुई',
      orgDoneDesc: function (count, sizeStr) { return count + ' पेज सेव किए गए (' + sizeStr + ')।'; },
      numWorking: 'पेज नंबर जोड़े जा रहे हैं...',
      numDoneTitle: 'पेज नंबर जुड़ गए',
      numDoneDesc: function (count, sizeStr) { return count + ' पेज पर नंबर जोड़े गए (' + sizeStr + ')।'; },
      wmNeedText: 'कृपया वॉटरमार्क टेक्स्ट दर्ज करें।',
      wmWorking: 'वॉटरमार्क जोड़ा जा रहा है...',
      wmDoneTitle: 'वॉटरमार्क जुड़ गया',
      wmDoneDesc: function (count, sizeStr) { return count + ' पेज पर वॉटरमार्क लगाया गया (' + sizeStr + ')।'; },
      cropTooLarge: 'क्रॉप मार्जिन पेज के आकार से अधिक हैं।',
      cropWorking: 'PDF पेज क्रॉप हो रहे हैं...',
      cropDoneTitle: 'PDF सफलतापूर्वक क्रॉप हुई',
      cropDoneDesc: function (count, sizeStr) { return count + ' पेज क्रॉप किए गए (' + sizeStr + ')।'; },
      flattenProgress: function (p, total) { return 'पेज ' + p + ' / ' + total + ' फ्लैट हो रहा है...'; },
      flattenDoneTitle: 'PDF फ्लैट हो गई',
      flattenDoneDesc: function (count, sizeStr) { return count + ' पेज सुरक्षित इमेज में बदले गए (' + sizeStr + ')।'; }
    }
  };

  var T = isHindi ? STRINGS.hi : STRINGS.en;

  function formatBytes(bytes) {
    if (bytes < 1024) {
      return bytes + ' B';
    }
    var kb = bytes / 1024;
    if (kb >= 1024) {
      return (kb / 1024).toFixed(2) + ' MB (' + Math.round(kb) + ' KB)';
    }
    return kb.toFixed(1) + ' KB';
  }

  function formatTargetKB(kb) {
    if (kb >= 1024 && kb % 1024 === 0) {
      return (kb / 1024) + ' MB (' + kb + ' KB)';
    }
    return kb + ' KB';
  }

  function isPdfFile(file) {
    if (!file) return false;
    var name = (file.name || '').toLowerCase();
    return file.type === 'application/pdf' || name.endsWith('.pdf');
  }

  function isImageFile(file) {
    if (!file) return false;
    var name = (file.name || '').toLowerCase();
    return file.type === 'image/jpeg' ||
      file.type === 'image/png' ||
      name.endsWith('.jpg') ||
      name.endsWith('.jpeg') ||
      name.endsWith('.png');
  }

  function isPasswordError(err) {
    if (!err) return false;
    var name = String(err.name || '').toLowerCase();
    var msg = String(err.message || '').toLowerCase();
    return name.indexOf('password') !== -1 ||
      name.indexOf('encrypted') !== -1 ||
      msg.indexOf('password') !== -1 ||
      msg.indexOf('encrypted') !== -1;
  }

  function canvasToJpegBytes(canvas, quality) {
    return new Promise(function (resolve, reject) {
      canvas.toBlob(
        function (blob) {
          if (!blob) {
            reject(new Error('Canvas JPEG export failed'));
            return;
          }
          blob.arrayBuffer().then(function (buf) {
            resolve(new Uint8Array(buf));
          }).catch(reject);
        },
        'image/jpeg',
        quality
      );
    });
  }

  function nextFrame() {
    return new Promise(function (resolve) {
      setTimeout(resolve, 0);
    });
  }

  function setupMobileNav() {
    var toggle = document.getElementById('nav-toggle');
    var nav = document.getElementById('site-nav');
    if (!toggle || !nav) return;

    toggle.addEventListener('click', function () {
      var expanded = toggle.getAttribute('aria-expanded') === 'true';
      toggle.setAttribute('aria-expanded', String(!expanded));
      nav.classList.toggle('is-open', !expanded);
    });
  }

  function setupDropdowns() {
    var dropdowns = document.querySelectorAll('[data-dropdown]');
    if (!dropdowns.length) return;

    function closeAll(except) {
      dropdowns.forEach(function (dd) {
        if (dd !== except) {
          var btn = dd.querySelector('[data-dropdown-btn]');
          var panel = dd.querySelector('[data-dropdown-panel]');
          if (btn) btn.setAttribute('aria-expanded', 'false');
          if (panel) panel.hidden = true;
        }
      });
    }

    dropdowns.forEach(function (dd) {
      var btn = dd.querySelector('[data-dropdown-btn]');
      var panel = dd.querySelector('[data-dropdown-panel]');
      if (!btn || !panel) return;

      btn.addEventListener('click', function (e) {
        e.stopPropagation();
        var willOpen = panel.hidden;
        closeAll(dd);
        panel.hidden = !willOpen;
        btn.setAttribute('aria-expanded', String(willOpen));
      });
    });

    document.addEventListener('click', function (e) {
      if (!e.target.closest('[data-dropdown]')) {
        closeAll(null);
      }
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        closeAll(null);
      }
    });
  }

  function setupCategoryFilters() {
    var pills = document.querySelectorAll('[data-filter-category]');
    var cards = document.querySelectorAll('[data-category]');
    if (!pills.length || !cards.length) return;

    function applyFilter(category) {
      pills.forEach(function (pill) {
        var active = pill.getAttribute('data-filter-category') === category;
        pill.setAttribute('aria-pressed', String(active));
      });
      cards.forEach(function (card) {
        var cardCat = card.getAttribute('data-category');
        card.hidden = category !== 'all' && cardCat !== category;
      });
    }

    pills.forEach(function (pill) {
      pill.addEventListener('click', function () {
        applyFilter(pill.getAttribute('data-filter-category'));
      });
    });
  }

  function bindDropzone(zoneEl, inputEl, onFiles) {
    if (!zoneEl || !inputEl) return;

    zoneEl.addEventListener('click', function (e) {
      if (e.target.closest('button') && e.target.closest('button') !== zoneEl) {
        return;
      }
      inputEl.click();
    });

    var browseBtn = zoneEl.querySelector('[data-browse-btn]');
    if (browseBtn) {
      browseBtn.addEventListener('click', function (e) {
        e.stopPropagation();
        inputEl.click();
      });
    }

    zoneEl.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        inputEl.click();
      }
    });

    inputEl.addEventListener('change', function () {
      if (inputEl.files && inputEl.files.length > 0) {
        onFiles(Array.prototype.slice.call(inputEl.files));
        inputEl.value = '';
      }
    });

    ['dragenter', 'dragover'].forEach(function (evtName) {
      zoneEl.addEventListener(evtName, function (e) {
        e.preventDefault();
        e.stopPropagation();
        zoneEl.classList.add('is-dragover');
      });
    });

    ['dragleave', 'drop'].forEach(function (evtName) {
      zoneEl.addEventListener(evtName, function (e) {
        e.preventDefault();
        e.stopPropagation();
        zoneEl.classList.remove('is-dragover');
      });
    });

    zoneEl.addEventListener('drop', function (e) {
      var files = e.dataTransfer && e.dataTransfer.files;
      if (files && files.length > 0) {
        onFiles(Array.prototype.slice.call(files));
      }
    });
  }

  /* =========================================================
   * TOOL 1: COMPRESS TO TARGET SIZE
   * ========================================================= */
  function initCompressTool() {
    var root = document.getElementById('compress-tool');
    if (!root) return;

    var dropzone = document.getElementById('compress-dropzone');
    var fileInput = document.getElementById('compress-file-input');
    var workspace = document.getElementById('compress-workspace');
    var selectedName = document.getElementById('compress-file-name');
    var selectedSize = document.getElementById('compress-file-size');
    var clearFileBtn = document.getElementById('compress-clear-btn');

    var targetInput = document.getElementById('target-size-input');
    var presetBtns = root.querySelectorAll('[data-preset-kb]');
    var startBtn = document.getElementById('compress-start-btn');

    var errorBox = document.getElementById('compress-error');
    var errorMsg = document.getElementById('compress-error-msg');

    var progressWrap = document.getElementById('compress-progress-wrap');
    var progressLabel = document.getElementById('compress-progress-label');
    var progressPct = document.getElementById('compress-progress-pct');
    var progressFill = document.getElementById('compress-progress-fill');

    var resultBox = document.getElementById('compress-result');
    var resultAlert = document.getElementById('compress-result-alert');
    var resultAlertTitle = document.getElementById('compress-result-title');
    var resultAlertDesc = document.getElementById('compress-result-desc');
    var beforeSizeEl = document.getElementById('compress-before-size');
    var afterSizeEl = document.getElementById('compress-after-size');
    var savedPctEl = document.getElementById('compress-saved-pct');
    var downloadLink = document.getElementById('compress-download-link');

    var currentFile = null;
    var currentObjectUrl = null;
    var isProcessing = false;

    function revokeDownloadUrl() {
      if (currentObjectUrl) {
        URL.revokeObjectURL(currentObjectUrl);
        currentObjectUrl = null;
      }
    }

    function showError(msg) {
      errorMsg.textContent = msg;
      errorBox.hidden = false;
    }

    function hideError() {
      errorBox.hidden = true;
      errorMsg.textContent = '';
    }

    function resetResult() {
      resultBox.hidden = true;
      progressWrap.hidden = true;
      progressFill.style.width = '0%';
      revokeDownloadUrl();
    }

    function syncPresetHighlight() {
      var val = Number(targetInput.value);
      presetBtns.forEach(function (btn) {
        var presetVal = Number(btn.getAttribute('data-preset-kb'));
        var isMatch = val === presetVal;
        btn.classList.toggle('is-active', isMatch);
        btn.setAttribute('aria-pressed', String(isMatch));
      });
    }

    var defaultTarget = root.getAttribute('data-default-target');
    if (defaultTarget && Number(defaultTarget) > 0) {
      targetInput.value = defaultTarget;
    }
    syncPresetHighlight();

    presetBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        targetInput.value = btn.getAttribute('data-preset-kb');
        syncPresetHighlight();
      });
    });

    targetInput.addEventListener('input', syncPresetHighlight);

    function setSelectedFile(file) {
      hideError();
      resetResult();
      if (!isPdfFile(file)) {
        currentFile = null;
        if (workspace) workspace.hidden = true;
        startBtn.disabled = true;
        showError(T.invalidPdfType);
        return;
      }
      currentFile = file;
      selectedName.textContent = file.name;
      selectedSize.textContent = formatBytes(file.size);
      if (workspace) workspace.hidden = false;
      startBtn.disabled = false;
    }

    clearFileBtn.addEventListener('click', function () {
      currentFile = null;
      if (workspace) workspace.hidden = true;
      startBtn.disabled = true;
      hideError();
      resetResult();
    });

    bindDropzone(dropzone, fileInput, function (files) {
      if (files.length > 0) {
        setSelectedFile(files[0]);
      }
    });

    function setProgress(pct, label) {
      var clamped = Math.max(0, Math.min(100, Math.round(pct)));
      progressWrap.hidden = false;
      progressLabel.textContent = label;
      progressPct.textContent = clamped + '%';
      progressFill.style.width = clamped + '%';
    }

    function showResult(opts) {
      revokeDownloadUrl();
      var blob = new Blob([opts.bytes], { type: 'application/pdf' });
      currentObjectUrl = URL.createObjectURL(blob);

      var baseName = currentFile.name.replace(/\.pdf$/i, '');
      downloadLink.href = currentObjectUrl;
      downloadLink.download = opts.skipped ? currentFile.name : (baseName + '-compressed.pdf');
      downloadLink.textContent = opts.skipped ? T.downloadOriginal : T.downloadCompressed;

      beforeSizeEl.textContent = formatBytes(opts.beforeBytes);
      afterSizeEl.textContent = formatBytes(opts.afterBytes);

      var diffPct = opts.beforeBytes > 0
        ? Math.max(0, Math.round(((opts.beforeBytes - opts.afterBytes) / opts.beforeBytes) * 100))
        : 0;
      savedPctEl.textContent = opts.skipped ? '0%' : ('-' + diffPct + '%');

      resultAlert.className = 'alert ' + (opts.warn ? 'alert-warn' : 'alert-success');
      resultAlertTitle.textContent = opts.title;
      resultAlertDesc.textContent = opts.desc;

      resultBox.hidden = false;
    }

    startBtn.addEventListener('click', async function () {
      if (!currentFile || isProcessing) return;

      hideError();
      resetResult();

      var targetKB = Number(targetInput.value);
      if (!isFinite(targetKB) || targetKB <= 0) {
        showError(T.invalidTarget);
        targetInput.focus();
        return;
      }

      if (!window.pdfjsLib || !window.PDFLib) {
        showError(T.libraryMissing);
        return;
      }

      isProcessing = true;
      startBtn.disabled = true;
      targetInput.disabled = true;

      var pdfDoc = null;
      try {
        setProgress(5, T.readingPdf);
        var originalBuffer = await currentFile.arrayBuffer();
        var originalBytes = new Uint8Array(originalBuffer);

        var loadingTask = window.pdfjsLib.getDocument({
          data: originalBytes,
          disableWorker: true
        });
        pdfDoc = await loadingTask.promise;

        var targetBytes = targetKB * 1024;
        var targetLabel = formatTargetKB(targetKB);

        if (originalBytes.byteLength <= targetBytes) {
          progressWrap.hidden = true;
          showResult({
            bytes: originalBytes,
            beforeBytes: originalBytes.byteLength,
            afterBytes: originalBytes.byteLength,
            skipped: true,
            warn: false,
            title: T.alreadyUnderTitle,
            desc: T.alreadyUnderDesc(formatBytes(originalBytes.byteLength), targetLabel)
          });
          return;
        }

        var numPages = pdfDoc.numPages;
        var totalSteps = COMPRESSION_STEPS.length;
        var smallestResult = null;
        var matchedResult = null;

        for (var s = 0; s < totalSteps; s++) {
          var step = COMPRESSION_STEPS[s];
          var outDoc = await window.PDFLib.PDFDocument.create();

          for (var p = 1; p <= numPages; p++) {
            var pct = 10 + (((s + (p - 1) / numPages) / totalSteps) * 85);
            setProgress(pct, T.stepProgress(s + 1, totalSteps, p, numPages));
            await nextFrame();

            var page = await pdfDoc.getPage(p);
            var origViewport = page.getViewport({ scale: 1.0 });
            var renderViewport = page.getViewport({ scale: step.scale });

            var canvas = document.createElement('canvas');
            canvas.width = Math.max(1, Math.floor(renderViewport.width));
            canvas.height = Math.max(1, Math.floor(renderViewport.height));

            var ctx = canvas.getContext('2d');
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(0, 0, canvas.width, canvas.height);

            await page.render({
              canvasContext: ctx,
              viewport: renderViewport
            }).promise;

            var jpgBytes = await canvasToJpegBytes(canvas, step.quality);
            canvas.width = 0;
            canvas.height = 0;

            var jpgImage = await outDoc.embedJpg(jpgBytes);
            var outPage = outDoc.addPage([origViewport.width, origViewport.height]);
            outPage.drawImage(jpgImage, {
              x: 0,
              y: 0,
              width: origViewport.width,
              height: origViewport.height
            });
          }

          setProgress(10 + (((s + 1) / totalSteps) * 85), T.savingPdf);
          var outBytes = await outDoc.save();

          if (!smallestResult || outBytes.byteLength < smallestResult.byteLength) {
            smallestResult = outBytes;
          }

          if (outBytes.byteLength <= targetBytes) {
            matchedResult = outBytes;
            break;
          }
        }

        setProgress(100, T.savingPdf);

        if (matchedResult) {
          showResult({
            bytes: matchedResult,
            beforeBytes: originalBytes.byteLength,
            afterBytes: matchedResult.byteLength,
            skipped: false,
            warn: false,
            title: T.targetReachedTitle,
            desc: T.targetReachedDesc(formatBytes(matchedResult.byteLength), targetLabel)
          });
        } else if (smallestResult) {
          showResult({
            bytes: smallestResult,
            beforeBytes: originalBytes.byteLength,
            afterBytes: smallestResult.byteLength,
            skipped: false,
            warn: true,
            title: T.targetMissedTitle,
            desc: T.targetMissedDesc(formatBytes(smallestResult.byteLength), targetLabel)
          });
        }
      } catch (err) {
        progressWrap.hidden = true;
        if (isPasswordError(err)) {
          showError(T.passwordError);
        } else if (err && (err.name === 'InvalidPDFException' || err.name === 'MissingPDFException' || String(err.message || '').toLowerCase().indexOf('pdf') !== -1)) {
          showError(T.corruptError);
        } else {
          showError(T.genericCompressError);
        }
      } finally {
        if (pdfDoc && typeof pdfDoc.destroy === 'function') {
          try {
            pdfDoc.destroy();
          } catch (e) {
            // ignore
          }
        }
        isProcessing = false;
        startBtn.disabled = !currentFile;
        targetInput.disabled = false;
      }
    });
  }

  /* =========================================================
   * TOOL 2: MERGE PDFs
   * ========================================================= */
  function initMergeTool() {
    var root = document.getElementById('merge-tool');
    if (!root) return;

    var dropzone = document.getElementById('merge-dropzone');
    var fileInput = document.getElementById('merge-file-input');
    var workspace = document.getElementById('merge-workspace');
    var listEl = document.getElementById('merge-file-list');
    var startBtn = document.getElementById('merge-start-btn');
    var clearAllBtn = document.getElementById('merge-clear-btn');

    var errorBox = document.getElementById('merge-error');
    var errorMsg = document.getElementById('merge-error-msg');

    var progressWrap = document.getElementById('merge-progress-wrap');
    var progressLabel = document.getElementById('merge-progress-label');
    var progressPct = document.getElementById('merge-progress-pct');
    var progressFill = document.getElementById('merge-progress-fill');

    var resultBox = document.getElementById('merge-result');
    var resultTitle = document.getElementById('merge-result-title');
    var resultDesc = document.getElementById('merge-result-desc');
    var totalPagesEl = document.getElementById('merge-total-pages');
    var totalSizeEl = document.getElementById('merge-total-size');
    var downloadLink = document.getElementById('merge-download-link');

    var queue = [];
    var currentObjectUrl = null;
    var isMerging = false;

    function revokeDownloadUrl() {
      if (currentObjectUrl) {
        URL.revokeObjectURL(currentObjectUrl);
        currentObjectUrl = null;
      }
    }

    function showError(msg) {
      errorMsg.textContent = msg;
      errorBox.hidden = false;
    }

    function hideError() {
      errorBox.hidden = true;
      errorMsg.textContent = '';
    }

    function resetResult() {
      resultBox.hidden = true;
      progressWrap.hidden = true;
      progressFill.style.width = '0%';
      revokeDownloadUrl();
    }

    function renderQueue() {
      listEl.innerHTML = '';
      if (workspace) workspace.hidden = queue.length === 0;
      clearAllBtn.hidden = queue.length === 0;
      startBtn.disabled = queue.length < 2 || isMerging;

      queue.forEach(function (item, index) {
        var li = document.createElement('li');
        li.className = 'merge-item';

        var info = document.createElement('div');
        info.className = 'merge-item-info';

        var nameSpan = document.createElement('span');
        nameSpan.className = 'merge-item-name';
        nameSpan.textContent = (index + 1) + '. ' + item.name;

        var metaSpan = document.createElement('span');
        metaSpan.className = 'merge-item-meta';
        metaSpan.textContent = formatBytes(item.size) + ' · ' + T.pagesLabel(item.pageCount);

        info.appendChild(nameSpan);
        info.appendChild(metaSpan);

        var actions = document.createElement('div');
        actions.className = 'merge-item-actions';

        var upBtn = document.createElement('button');
        upBtn.type = 'button';
        upBtn.className = 'btn btn-secondary btn-small';
        upBtn.textContent = '↑';
        upBtn.setAttribute('aria-label', T.moveUp + ': ' + item.name);
        upBtn.title = T.moveUp;
        upBtn.disabled = index === 0 || isMerging;
        upBtn.addEventListener('click', function () {
          if (index > 0) {
            var temp = queue[index - 1];
            queue[index - 1] = queue[index];
            queue[index] = temp;
            resetResult();
            renderQueue();
          }
        });

        var downBtn = document.createElement('button');
        downBtn.type = 'button';
        downBtn.className = 'btn btn-secondary btn-small';
        downBtn.textContent = '↓';
        downBtn.setAttribute('aria-label', T.moveDown + ': ' + item.name);
        downBtn.title = T.moveDown;
        downBtn.disabled = index === queue.length - 1 || isMerging;
        downBtn.addEventListener('click', function () {
          if (index < queue.length - 1) {
            var temp = queue[index + 1];
            queue[index + 1] = queue[index];
            queue[index] = temp;
            resetResult();
            renderQueue();
          }
        });

        var removeBtn = document.createElement('button');
        removeBtn.type = 'button';
        removeBtn.className = 'btn btn-danger btn-small';
        removeBtn.textContent = T.remove;
        removeBtn.setAttribute('aria-label', T.remove + ': ' + item.name);
        removeBtn.disabled = isMerging;
        removeBtn.addEventListener('click', function () {
          queue.splice(index, 1);
          resetResult();
          renderQueue();
        });

        actions.appendChild(upBtn);
        actions.appendChild(downBtn);
        actions.appendChild(removeBtn);

        li.appendChild(info);
        li.appendChild(actions);
        listEl.appendChild(li);
      });
    }

    async function addFiles(files) {
      hideError();
      resetResult();

      if (!window.PDFLib) {
        showError(T.libraryMissing);
        return;
      }

      var errors = [];

      for (var i = 0; i < files.length; i++) {
        var file = files[i];
        if (!isPdfFile(file)) {
          errors.push(T.mergeCorruptError(file.name));
          continue;
        }
        try {
          var buf = await file.arrayBuffer();
          var doc = await window.PDFLib.PDFDocument.load(buf);
          queue.push({
            name: file.name,
            size: file.size,
            pageCount: doc.getPageCount(),
            bytes: buf
          });
        } catch (err) {
          if (isPasswordError(err)) {
            errors.push(T.mergePasswordError(file.name));
          } else {
            errors.push(T.mergeCorruptError(file.name));
          }
        }
      }

      if (errors.length > 0) {
        showError(errors.join(' '));
      }

      renderQueue();
    }

    bindDropzone(dropzone, fileInput, addFiles);

    clearAllBtn.addEventListener('click', function () {
      if (isMerging) return;
      queue = [];
      hideError();
      resetResult();
      renderQueue();
    });

    function setProgress(pct, label) {
      var clamped = Math.max(0, Math.min(100, Math.round(pct)));
      progressWrap.hidden = false;
      progressLabel.textContent = label;
      progressPct.textContent = clamped + '%';
      progressFill.style.width = clamped + '%';
    }

    startBtn.addEventListener('click', async function () {
      if (isMerging) return;
      hideError();
      resetResult();

      if (queue.length < 2) {
        showError(T.mergeNeedTwo);
        return;
      }

      if (!window.PDFLib) {
        showError(T.libraryMissing);
        return;
      }

      isMerging = true;
      renderQueue();

      try {
        var mergedDoc = await window.PDFLib.PDFDocument.create();
        var totalPages = 0;

        for (var i = 0; i < queue.length; i++) {
          var item = queue[i];
          setProgress((i / queue.length) * 90, T.mergingFile(i + 1, queue.length, item.name));
          await nextFrame();

          try {
            var srcDoc = await window.PDFLib.PDFDocument.load(item.bytes);
            var copiedPages = await mergedDoc.copyPages(srcDoc, srcDoc.getPageIndices());
            copiedPages.forEach(function (page) {
              mergedDoc.addPage(page);
            });
            totalPages += copiedPages.length;
          } catch (fileErr) {
            if (isPasswordError(fileErr)) {
              throw new Error(T.mergePasswordError(item.name));
            }
            throw new Error(T.mergeCorruptError(item.name));
          }
        }

        setProgress(95, T.mergingSave);
        await nextFrame();
        var mergedBytes = await mergedDoc.save();

        setProgress(100, T.mergingSave);

        revokeDownloadUrl();
        var blob = new Blob([mergedBytes], { type: 'application/pdf' });
        currentObjectUrl = URL.createObjectURL(blob);
        downloadLink.href = currentObjectUrl;
        downloadLink.download = 'merged-size-right.pdf';

        totalPagesEl.textContent = String(totalPages);
        totalSizeEl.textContent = formatBytes(mergedBytes.byteLength);
        resultTitle.textContent = T.mergeDoneTitle;
        resultDesc.textContent = T.mergeDoneDesc(queue.length, totalPages, formatBytes(mergedBytes.byteLength));
        resultBox.hidden = false;
      } catch (err) {
        progressWrap.hidden = true;
        showError(err && err.message ? err.message : T.mergeCorruptError('PDF'));
      } finally {
        isMerging = false;
        renderQueue();
      }
    });
  }

  /* =========================================================
   * TOOL 3: SPLIT / EXTRACT PAGES FROM PDF
   * ========================================================= */
  function parsePageRanges(input, maxPages) {
    var clean = String(input || '').trim();
    if (!clean) return [];
    var indices = [];
    var seen = {};
    var parts = clean.split(',');
    for (var i = 0; i < parts.length; i++) {
      var part = parts[i].trim();
      if (!part) return null;
      if (part.indexOf('-') !== -1) {
        var bounds = part.split('-');
        if (bounds.length !== 2) return null;
        var start = Number(bounds[0].trim());
        var end = Number(bounds[1].trim());
        if (!Number.isInteger(start) || !Number.isInteger(end) || start < 1 || end > maxPages || start > end) {
          return null;
        }
        for (var p = start; p <= end; p++) {
          if (!seen[p]) {
            seen[p] = true;
            indices.push(p - 1);
          }
        }
      } else {
        var single = Number(part);
        if (!Number.isInteger(single) || single < 1 || single > maxPages) {
          return null;
        }
        if (!seen[single]) {
          seen[single] = true;
          indices.push(single - 1);
        }
      }
    }
    return indices;
  }

  function initSplitTool() {
    var root = document.getElementById('split-tool');
    if (!root) return;

    var dropzone = document.getElementById('split-dropzone');
    var fileInput = document.getElementById('split-file-input');
    var workspace = document.getElementById('split-workspace');
    var fileNameEl = document.getElementById('split-file-name');
    var fileMetaEl = document.getElementById('split-file-meta');
    var clearBtn = document.getElementById('split-clear-btn');
    var rangeInput = document.getElementById('split-range-input');
    var startBtn = document.getElementById('split-start-btn');

    var errorBox = document.getElementById('split-error');
    var errorMsg = document.getElementById('split-error-msg');
    var progressWrap = document.getElementById('split-progress-wrap');
    var progressLabel = document.getElementById('split-progress-label');
    var progressPct = document.getElementById('split-progress-pct');
    var progressFill = document.getElementById('split-progress-fill');

    var resultBox = document.getElementById('split-result');
    var resultTitle = document.getElementById('split-result-title');
    var resultDesc = document.getElementById('split-result-desc');
    var downloadLink = document.getElementById('split-download-link');

    var currentFile = null;
    var currentBytes = null;
    var pageCount = 0;
    var currentObjectUrl = null;

    function revokeUrl() {
      if (currentObjectUrl) {
        URL.revokeObjectURL(currentObjectUrl);
        currentObjectUrl = null;
      }
    }

    function showError(msg) {
      errorMsg.textContent = msg;
      errorBox.hidden = false;
    }

    function hideError() {
      errorBox.hidden = true;
      errorMsg.textContent = '';
    }

    function resetResult() {
      resultBox.hidden = true;
      progressWrap.hidden = true;
      progressFill.style.width = '0%';
      revokeUrl();
    }

    async function handleFile(file) {
      hideError();
      resetResult();
      if (!isPdfFile(file)) {
        workspace.hidden = true;
        showError(T.invalidPdfType);
        return;
      }
      if (!window.PDFLib) {
        showError(T.libraryMissing);
        return;
      }
      try {
        var buf = await file.arrayBuffer();
        var doc = await window.PDFLib.PDFDocument.load(buf);
        currentFile = file;
        currentBytes = buf;
        pageCount = doc.getPageCount();

        fileNameEl.textContent = file.name;
        fileMetaEl.textContent = formatBytes(file.size) + ' · ' + T.pagesLabel(pageCount);
        rangeInput.value = pageCount > 1 ? ('1-' + pageCount) : '1';
        workspace.hidden = false;
        startBtn.disabled = false;
      } catch (err) {
        workspace.hidden = true;
        showError(isPasswordError(err) ? T.passwordError : T.corruptError);
      }
    }

    bindDropzone(dropzone, fileInput, function (files) {
      if (files.length > 0) handleFile(files[0]);
    });

    clearBtn.addEventListener('click', function () {
      currentFile = null;
      currentBytes = null;
      pageCount = 0;
      workspace.hidden = true;
      hideError();
      resetResult();
    });

    startBtn.addEventListener('click', async function () {
      if (!currentBytes || !window.PDFLib) return;
      hideError();
      resetResult();

      var indices = parsePageRanges(rangeInput.value, pageCount);
      if (!indices || indices.length === 0) {
        showError(T.splitInvalidRange(pageCount));
        rangeInput.focus();
        return;
      }

      startBtn.disabled = true;
      try {
        progressWrap.hidden = false;
        progressLabel.textContent = T.splitWorking;
        progressPct.textContent = '35%';
        progressFill.style.width = '35%';
        await nextFrame();

        var srcDoc = await window.PDFLib.PDFDocument.load(currentBytes);
        var outDoc = await window.PDFLib.PDFDocument.create();
        var copied = await outDoc.copyPages(srcDoc, indices);
        copied.forEach(function (page) {
          outDoc.addPage(page);
        });

        progressPct.textContent = '80%';
        progressFill.style.width = '80%';
        await nextFrame();

        var outBytes = await outDoc.save();
        progressPct.textContent = '100%';
        progressFill.style.width = '100%';

        revokeUrl();
        var blob = new Blob([outBytes], { type: 'application/pdf' });
        currentObjectUrl = URL.createObjectURL(blob);
        var baseName = currentFile.name.replace(/\.pdf$/i, '');
        downloadLink.href = currentObjectUrl;
        downloadLink.download = baseName + '-split.pdf';

        resultTitle.textContent = T.splitDoneTitle;
        resultDesc.textContent = T.splitDoneDesc(indices.length, formatBytes(outBytes.byteLength));
        resultBox.hidden = false;
      } catch (err) {
        progressWrap.hidden = true;
        showError(isPasswordError(err) ? T.passwordError : T.corruptError);
      } finally {
        startBtn.disabled = false;
      }
    });
  }

  /* =========================================================
   * TOOL 4: ROTATE PDF
   * ========================================================= */
  function initRotateTool() {
    var root = document.getElementById('rotate-tool');
    if (!root) return;

    var dropzone = document.getElementById('rotate-dropzone');
    var fileInput = document.getElementById('rotate-file-input');
    var workspace = document.getElementById('rotate-workspace');
    var fileNameEl = document.getElementById('rotate-file-name');
    var fileMetaEl = document.getElementById('rotate-file-meta');
    var clearBtn = document.getElementById('rotate-clear-btn');
    var angleBtns = root.querySelectorAll('[data-rotate-angle]');
    var startBtn = document.getElementById('rotate-start-btn');

    var errorBox = document.getElementById('rotate-error');
    var errorMsg = document.getElementById('rotate-error-msg');
    var progressWrap = document.getElementById('rotate-progress-wrap');
    var progressLabel = document.getElementById('rotate-progress-label');
    var progressPct = document.getElementById('rotate-progress-pct');
    var progressFill = document.getElementById('rotate-progress-fill');

    var resultBox = document.getElementById('rotate-result');
    var resultTitle = document.getElementById('rotate-result-title');
    var resultDesc = document.getElementById('rotate-result-desc');
    var downloadLink = document.getElementById('rotate-download-link');

    var currentFile = null;
    var currentBytes = null;
    var pageCount = 0;
    var selectedAngle = 90;
    var currentObjectUrl = null;

    function revokeUrl() {
      if (currentObjectUrl) {
        URL.revokeObjectURL(currentObjectUrl);
        currentObjectUrl = null;
      }
    }

    function showError(msg) {
      errorMsg.textContent = msg;
      errorBox.hidden = false;
    }

    function hideError() {
      errorBox.hidden = true;
      errorMsg.textContent = '';
    }

    function resetResult() {
      resultBox.hidden = true;
      progressWrap.hidden = true;
      progressFill.style.width = '0%';
      revokeUrl();
    }

    angleBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        selectedAngle = Number(btn.getAttribute('data-rotate-angle'));
        angleBtns.forEach(function (other) {
          var active = other === btn;
          other.classList.toggle('is-active', active);
          other.setAttribute('aria-pressed', String(active));
        });
      });
    });

    async function handleFile(file) {
      hideError();
      resetResult();
      if (!isPdfFile(file)) {
        workspace.hidden = true;
        showError(T.invalidPdfType);
        return;
      }
      if (!window.PDFLib) {
        showError(T.libraryMissing);
        return;
      }
      try {
        var buf = await file.arrayBuffer();
        var doc = await window.PDFLib.PDFDocument.load(buf);
        currentFile = file;
        currentBytes = buf;
        pageCount = doc.getPageCount();

        fileNameEl.textContent = file.name;
        fileMetaEl.textContent = formatBytes(file.size) + ' · ' + T.pagesLabel(pageCount);
        workspace.hidden = false;
        startBtn.disabled = false;
      } catch (err) {
        workspace.hidden = true;
        showError(isPasswordError(err) ? T.passwordError : T.corruptError);
      }
    }

    bindDropzone(dropzone, fileInput, function (files) {
      if (files.length > 0) handleFile(files[0]);
    });

    clearBtn.addEventListener('click', function () {
      currentFile = null;
      currentBytes = null;
      pageCount = 0;
      workspace.hidden = true;
      hideError();
      resetResult();
    });

    startBtn.addEventListener('click', async function () {
      if (!currentBytes || !window.PDFLib) return;
      hideError();
      resetResult();

      startBtn.disabled = true;
      try {
        progressWrap.hidden = false;
        progressLabel.textContent = T.rotateWorking;
        progressPct.textContent = '40%';
        progressFill.style.width = '40%';
        await nextFrame();

        var doc = await window.PDFLib.PDFDocument.load(currentBytes);
        var pages = doc.getPages();
        pages.forEach(function (page) {
          var currentRot = page.getRotation().angle || 0;
          page.setRotation(window.PDFLib.degrees((currentRot + selectedAngle) % 360));
        });

        var outBytes = await doc.save();
        progressPct.textContent = '100%';
        progressFill.style.width = '100%';

        revokeUrl();
        var blob = new Blob([outBytes], { type: 'application/pdf' });
        currentObjectUrl = URL.createObjectURL(blob);
        var baseName = currentFile.name.replace(/\.pdf$/i, '');
        downloadLink.href = currentObjectUrl;
        downloadLink.download = baseName + '-rotated.pdf';

        resultTitle.textContent = T.rotateDoneTitle;
        resultDesc.textContent = T.rotateDoneDesc(selectedAngle, pages.length);
        resultBox.hidden = false;
      } catch (err) {
        progressWrap.hidden = true;
        showError(isPasswordError(err) ? T.passwordError : T.corruptError);
      } finally {
        startBtn.disabled = false;
      }
    });
  }

  /* =========================================================
   * TOOL 5: PDF TO JPG
   * ========================================================= */
  function initPdfToJpgTool() {
    var root = document.getElementById('pdf-to-jpg-tool');
    if (!root) return;

    var dropzone = document.getElementById('p2j-dropzone');
    var fileInput = document.getElementById('p2j-file-input');
    var workspace = document.getElementById('p2j-workspace');
    var fileNameEl = document.getElementById('p2j-file-name');
    var fileMetaEl = document.getElementById('p2j-file-meta');
    var clearBtn = document.getElementById('p2j-clear-btn');
    var qualityBtns = root.querySelectorAll('[data-jpg-quality]');
    var startBtn = document.getElementById('p2j-start-btn');

    var errorBox = document.getElementById('p2j-error');
    var errorMsg = document.getElementById('p2j-error-msg');
    var progressWrap = document.getElementById('p2j-progress-wrap');
    var progressLabel = document.getElementById('p2j-progress-label');
    var progressPct = document.getElementById('p2j-progress-pct');
    var progressFill = document.getElementById('p2j-progress-fill');

    var resultBox = document.getElementById('p2j-result');
    var resultTitle = document.getElementById('p2j-result-title');
    var resultDesc = document.getElementById('p2j-result-desc');
    var outputGrid = document.getElementById('p2j-output-grid');

    var currentFile = null;
    var objectUrls = [];
    var selectedQuality = 0.85;

    function revokeUrls() {
      objectUrls.forEach(function (u) {
        URL.revokeObjectURL(u);
      });
      objectUrls = [];
    }

    function showError(msg) {
      errorMsg.textContent = msg;
      errorBox.hidden = false;
    }

    function hideError() {
      errorBox.hidden = true;
      errorMsg.textContent = '';
    }

    function resetResult() {
      resultBox.hidden = true;
      outputGrid.innerHTML = '';
      progressWrap.hidden = true;
      progressFill.style.width = '0%';
      revokeUrls();
    }

    qualityBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        selectedQuality = Number(btn.getAttribute('data-jpg-quality'));
        qualityBtns.forEach(function (other) {
          var active = other === btn;
          other.classList.toggle('is-active', active);
          other.setAttribute('aria-pressed', String(active));
        });
      });
    });

    function handleFile(file) {
      hideError();
      resetResult();
      if (!isPdfFile(file)) {
        workspace.hidden = true;
        showError(T.invalidPdfType);
        return;
      }
      currentFile = file;
      fileNameEl.textContent = file.name;
      fileMetaEl.textContent = formatBytes(file.size);
      workspace.hidden = false;
      startBtn.disabled = false;
    }

    bindDropzone(dropzone, fileInput, function (files) {
      if (files.length > 0) handleFile(files[0]);
    });

    clearBtn.addEventListener('click', function () {
      currentFile = null;
      workspace.hidden = true;
      hideError();
      resetResult();
    });

    startBtn.addEventListener('click', async function () {
      if (!currentFile || !window.pdfjsLib) {
        if (!window.pdfjsLib) showError(T.libraryMissing);
        return;
      }
      hideError();
      resetResult();
      startBtn.disabled = true;

      var pdfDoc = null;
      try {
        progressWrap.hidden = false;
        progressLabel.textContent = T.readingPdf;
        progressPct.textContent = '5%';
        progressFill.style.width = '5%';

        var buf = await currentFile.arrayBuffer();
        pdfDoc = await window.pdfjsLib.getDocument({
          data: new Uint8Array(buf),
          disableWorker: true
        }).promise;

        var total = pdfDoc.numPages;
        var baseName = currentFile.name.replace(/\.pdf$/i, '');

        for (var p = 1; p <= total; p++) {
          var pct = Math.round((p / total) * 95);
          progressLabel.textContent = T.pdfToJpgProgress(p, total);
          progressPct.textContent = pct + '%';
          progressFill.style.width = pct + '%';
          await nextFrame();

          var page = await pdfDoc.getPage(p);
          var viewport = page.getViewport({ scale: 1.5 });
          var canvas = document.createElement('canvas');
          canvas.width = Math.max(1, Math.floor(viewport.width));
          canvas.height = Math.max(1, Math.floor(viewport.height));

          var ctx = canvas.getContext('2d');
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, canvas.width, canvas.height);

          await page.render({ canvasContext: ctx, viewport: viewport }).promise;

          var jpgBytes = await canvasToJpegBytes(canvas, selectedQuality);
          canvas.width = 0;
          canvas.height = 0;

          var blob = new Blob([jpgBytes], { type: 'image/jpeg' });
          var url = URL.createObjectURL(blob);
          objectUrls.push(url);

          var card = document.createElement('div');
          card.className = 'output-page-card';

          var img = document.createElement('img');
          img.className = 'output-page-thumb';
          img.src = url;
          img.alt = 'Page ' + p;

          var dl = document.createElement('a');
          dl.className = 'btn btn-secondary btn-small';
          dl.href = url;
          dl.download = baseName + '-page-' + p + '.jpg';
          dl.textContent = T.downloadPage(p);

          card.appendChild(img);
          card.appendChild(dl);
          outputGrid.appendChild(card);
        }

        progressPct.textContent = '100%';
        progressFill.style.width = '100%';

        resultTitle.textContent = T.pdfToJpgDoneTitle;
        resultDesc.textContent = T.pdfToJpgDoneDesc(total);
        resultBox.hidden = false;
      } catch (err) {
        progressWrap.hidden = true;
        showError(isPasswordError(err) ? T.passwordError : T.corruptError);
      } finally {
        if (pdfDoc && typeof pdfDoc.destroy === 'function') {
          try { pdfDoc.destroy(); } catch (e) {}
        }
        startBtn.disabled = false;
      }
    });
  }

  /* =========================================================
   * TOOL 6: IMAGES (JPG / PNG) TO PDF
   * ========================================================= */
  function initImagesToPdfTool() {
    var root = document.getElementById('jpg-to-pdf-tool');
    if (!root) return;

    var dropzone = document.getElementById('j2p-dropzone');
    var fileInput = document.getElementById('j2p-file-input');
    var workspace = document.getElementById('j2p-workspace');
    var listEl = document.getElementById('j2p-file-list');
    var startBtn = document.getElementById('j2p-start-btn');
    var clearAllBtn = document.getElementById('j2p-clear-btn');

    var errorBox = document.getElementById('j2p-error');
    var errorMsg = document.getElementById('j2p-error-msg');
    var progressWrap = document.getElementById('j2p-progress-wrap');
    var progressLabel = document.getElementById('j2p-progress-label');
    var progressPct = document.getElementById('j2p-progress-pct');
    var progressFill = document.getElementById('j2p-progress-fill');

    var resultBox = document.getElementById('j2p-result');
    var resultTitle = document.getElementById('j2p-result-title');
    var resultDesc = document.getElementById('j2p-result-desc');
    var downloadLink = document.getElementById('j2p-download-link');

    var queue = [];
    var currentObjectUrl = null;
    var isWorking = false;

    function revokeUrl() {
      if (currentObjectUrl) {
        URL.revokeObjectURL(currentObjectUrl);
        currentObjectUrl = null;
      }
    }

    function showError(msg) {
      errorMsg.textContent = msg;
      errorBox.hidden = false;
    }

    function hideError() {
      errorBox.hidden = true;
      errorMsg.textContent = '';
    }

    function resetResult() {
      resultBox.hidden = true;
      progressWrap.hidden = true;
      progressFill.style.width = '0%';
      revokeUrl();
    }

    function renderQueue() {
      listEl.innerHTML = '';
      workspace.hidden = queue.length === 0;
      clearAllBtn.hidden = queue.length === 0;
      startBtn.disabled = queue.length === 0 || isWorking;

      queue.forEach(function (file, index) {
        var li = document.createElement('li');
        li.className = 'merge-item';

        var info = document.createElement('div');
        info.className = 'merge-item-info';

        var nameSpan = document.createElement('span');
        nameSpan.className = 'merge-item-name';
        nameSpan.textContent = (index + 1) + '. ' + file.name;

        var metaSpan = document.createElement('span');
        metaSpan.className = 'merge-item-meta';
        metaSpan.textContent = formatBytes(file.size);

        info.appendChild(nameSpan);
        info.appendChild(metaSpan);

        var actions = document.createElement('div');
        actions.className = 'merge-item-actions';

        var upBtn = document.createElement('button');
        upBtn.type = 'button';
        upBtn.className = 'btn btn-secondary btn-small';
        upBtn.textContent = '↑';
        upBtn.setAttribute('aria-label', T.moveUp + ': ' + file.name);
        upBtn.disabled = index === 0 || isWorking;
        upBtn.addEventListener('click', function () {
          if (index > 0) {
            var temp = queue[index - 1];
            queue[index - 1] = queue[index];
            queue[index] = temp;
            resetResult();
            renderQueue();
          }
        });

        var downBtn = document.createElement('button');
        downBtn.type = 'button';
        downBtn.className = 'btn btn-secondary btn-small';
        downBtn.textContent = '↓';
        downBtn.setAttribute('aria-label', T.moveDown + ': ' + file.name);
        downBtn.disabled = index === queue.length - 1 || isWorking;
        downBtn.addEventListener('click', function () {
          if (index < queue.length - 1) {
            var temp = queue[index + 1];
            queue[index + 1] = queue[index];
            queue[index] = temp;
            resetResult();
            renderQueue();
          }
        });

        var removeBtn = document.createElement('button');
        removeBtn.type = 'button';
        removeBtn.className = 'btn btn-danger btn-small';
        removeBtn.textContent = T.remove;
        removeBtn.setAttribute('aria-label', T.remove + ': ' + file.name);
        removeBtn.disabled = isWorking;
        removeBtn.addEventListener('click', function () {
          queue.splice(index, 1);
          resetResult();
          renderQueue();
        });

        actions.appendChild(upBtn);
        actions.appendChild(downBtn);
        actions.appendChild(removeBtn);

        li.appendChild(info);
        li.appendChild(actions);
        listEl.appendChild(li);
      });
    }

    bindDropzone(dropzone, fileInput, function (files) {
      hideError();
      resetResult();
      var hadInvalid = false;
      files.forEach(function (f) {
        if (isImageFile(f)) {
          queue.push(f);
        } else {
          hadInvalid = true;
        }
      });
      if (hadInvalid) showError(T.invalidImageType);
      renderQueue();
    });

    clearAllBtn.addEventListener('click', function () {
      if (isWorking) return;
      queue = [];
      hideError();
      resetResult();
      renderQueue();
    });

    startBtn.addEventListener('click', async function () {
      if (isWorking) return;
      hideError();
      resetResult();

      if (queue.length === 0) {
        showError(T.imgToPdfNeedOne);
        return;
      }
      if (!window.PDFLib) {
        showError(T.libraryMissing);
        return;
      }

      isWorking = true;
      renderQueue();
      try {
        var doc = await window.PDFLib.PDFDocument.create();
        for (var i = 0; i < queue.length; i++) {
          var file = queue[i];
          var pct = Math.round(((i + 1) / queue.length) * 90);
          progressWrap.hidden = false;
          progressLabel.textContent = T.imgToPdfProgress(i + 1, queue.length);
          progressPct.textContent = pct + '%';
          progressFill.style.width = pct + '%';
          await nextFrame();

          var bytes = await file.arrayBuffer();
          var isPng = file.type === 'image/png' || file.name.toLowerCase().endsWith('.png');
          var embedded = isPng ? await doc.embedPng(bytes) : await doc.embedJpg(bytes);
          var page = doc.addPage([embedded.width, embedded.height]);
          page.drawImage(embedded, { x: 0, y: 0, width: embedded.width, height: embedded.height });
        }

        var outBytes = await doc.save();
        progressPct.textContent = '100%';
        progressFill.style.width = '100%';

        revokeUrl();
        var blob = new Blob([outBytes], { type: 'application/pdf' });
        currentObjectUrl = URL.createObjectURL(blob);
        downloadLink.href = currentObjectUrl;
        downloadLink.download = 'images-size-right.pdf';

        resultTitle.textContent = T.imgToPdfDoneTitle;
        resultDesc.textContent = T.imgToPdfDoneDesc(queue.length, formatBytes(outBytes.byteLength));
        resultBox.hidden = false;
      } catch (err) {
        progressWrap.hidden = true;
        showError(T.invalidImageType);
      } finally {
        isWorking = false;
        renderQueue();
      }
    });
  }

  /* =========================================================
   * TOOL 7: ORGANIZE PDF (Reorder & Delete Pages Visually)
   * ========================================================= */
  function initOrganizeTool() {
    var root = document.getElementById('organize-tool');
    if (!root) return;

    var dropzone = document.getElementById('org-dropzone');
    var fileInput = document.getElementById('org-file-input');
    var workspace = document.getElementById('org-workspace');
    var fileNameEl = document.getElementById('org-file-name');
    var fileMetaEl = document.getElementById('org-file-meta');
    var clearBtn = document.getElementById('org-clear-btn');
    var gridEl = document.getElementById('org-page-grid');
    var startBtn = document.getElementById('org-start-btn');

    var errorBox = document.getElementById('org-error');
    var errorMsg = document.getElementById('org-error-msg');
    var progressWrap = document.getElementById('org-progress-wrap');
    var progressLabel = document.getElementById('org-progress-label');
    var progressPct = document.getElementById('org-progress-pct');
    var progressFill = document.getElementById('org-progress-fill');
    var resultBox = document.getElementById('org-result');
    var resultTitle = document.getElementById('org-result-title');
    var resultDesc = document.getElementById('org-result-desc');
    var downloadLink = document.getElementById('org-download-link');

    var currentFile = null;
    var currentBytes = null;
    var pagesState = [];
    var currentObjectUrl = null;

    function revokeUrl() {
      if (currentObjectUrl) {
        URL.revokeObjectURL(currentObjectUrl);
        currentObjectUrl = null;
      }
    }

    function showError(msg) {
      errorMsg.textContent = msg;
      errorBox.hidden = false;
    }

    function hideError() {
      errorBox.hidden = true;
      errorMsg.textContent = '';
    }

    function resetResult() {
      resultBox.hidden = true;
      progressWrap.hidden = true;
      progressFill.style.width = '0%';
      revokeUrl();
    }

    function renderGrid() {
      gridEl.innerHTML = '';
      startBtn.disabled = pagesState.length === 0;

      pagesState.forEach(function (item, idx) {
        var card = document.createElement('div');
        card.className = 'page-org-card';

        var img = document.createElement('img');
        img.className = 'output-page-thumb';
        img.src = item.thumb;
        img.alt = T.orgPageNum(item.origIndex + 1);

        var label = document.createElement('span');
        label.className = 'page-org-label';
        label.textContent = T.orgPageNum(item.origIndex + 1);

        var actions = document.createElement('div');
        actions.className = 'page-org-actions';

        var leftBtn = document.createElement('button');
        leftBtn.type = 'button';
        leftBtn.className = 'btn btn-secondary btn-small';
        leftBtn.textContent = '←';
        leftBtn.setAttribute('aria-label', T.orgMoveLeft);
        leftBtn.disabled = idx === 0;
        leftBtn.addEventListener('click', function () {
          if (idx > 0) {
            var tmp = pagesState[idx - 1];
            pagesState[idx - 1] = pagesState[idx];
            pagesState[idx] = tmp;
            resetResult();
            renderGrid();
          }
        });

        var rightBtn = document.createElement('button');
        rightBtn.type = 'button';
        rightBtn.className = 'btn btn-secondary btn-small';
        rightBtn.textContent = '→';
        rightBtn.setAttribute('aria-label', T.orgMoveRight);
        rightBtn.disabled = idx === pagesState.length - 1;
        rightBtn.addEventListener('click', function () {
          if (idx < pagesState.length - 1) {
            var tmp = pagesState[idx + 1];
            pagesState[idx + 1] = pagesState[idx];
            pagesState[idx] = tmp;
            resetResult();
            renderGrid();
          }
        });

        var delBtn = document.createElement('button');
        delBtn.type = 'button';
        delBtn.className = 'btn btn-danger btn-small';
        delBtn.textContent = '×';
        delBtn.setAttribute('aria-label', T.remove);
        delBtn.addEventListener('click', function () {
          if (pagesState.length <= 1) {
            showError(T.orgNeedOne);
            return;
          }
          hideError();
          pagesState.splice(idx, 1);
          resetResult();
          renderGrid();
        });

        actions.appendChild(leftBtn);
        actions.appendChild(rightBtn);
        actions.appendChild(delBtn);

        card.appendChild(img);
        card.appendChild(label);
        card.appendChild(actions);
        gridEl.appendChild(card);
      });
    }

    async function handleFile(file) {
      hideError();
      resetResult();
      pagesState = [];
      gridEl.innerHTML = '';

      if (!isPdfFile(file)) {
        workspace.hidden = true;
        showError(T.invalidPdfType);
        return;
      }
      if (!window.pdfjsLib || !window.PDFLib) {
        showError(T.libraryMissing);
        return;
      }

      var pdfDoc = null;
      try {
        var buf = await file.arrayBuffer();
        currentFile = file;
        currentBytes = buf;
        fileNameEl.textContent = file.name;
        fileMetaEl.textContent = formatBytes(file.size);
        workspace.hidden = false;
        startBtn.disabled = true;

        pdfDoc = await window.pdfjsLib.getDocument({
          data: new Uint8Array(buf),
          disableWorker: true
        }).promise;

        var total = pdfDoc.numPages;
        fileMetaEl.textContent = formatBytes(file.size) + ' · ' + T.pagesLabel(total);

        for (var p = 1; p <= total; p++) {
          progressWrap.hidden = false;
          progressLabel.textContent = T.orgRendering(p, total);
          var pct = Math.round((p / total) * 100);
          progressPct.textContent = pct + '%';
          progressFill.style.width = pct + '%';
          await nextFrame();

          var page = await pdfDoc.getPage(p);
          var vp = page.getViewport({ scale: 0.4 });
          var canvas = document.createElement('canvas');
          canvas.width = Math.max(1, Math.floor(vp.width));
          canvas.height = Math.max(1, Math.floor(vp.height));
          var ctx = canvas.getContext('2d');
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          await page.render({ canvasContext: ctx, viewport: vp }).promise;

          pagesState.push({ origIndex: p - 1, thumb: canvas.toDataURL('image/jpeg', 0.65) });
          canvas.width = 0;
          canvas.height = 0;
        }

        progressWrap.hidden = true;
        renderGrid();
      } catch (err) {
        workspace.hidden = true;
        progressWrap.hidden = true;
        showError(isPasswordError(err) ? T.passwordError : T.corruptError);
      } finally {
        if (pdfDoc && typeof pdfDoc.destroy === 'function') {
          try { pdfDoc.destroy(); } catch (e) {}
        }
      }
    }

    bindDropzone(dropzone, fileInput, function (files) {
      if (files.length > 0) handleFile(files[0]);
    });

    clearBtn.addEventListener('click', function () {
      currentFile = null;
      currentBytes = null;
      pagesState = [];
      gridEl.innerHTML = '';
      workspace.hidden = true;
      hideError();
      resetResult();
    });

    startBtn.addEventListener('click', async function () {
      if (!currentBytes || pagesState.length === 0 || !window.PDFLib) return;
      hideError();
      resetResult();
      startBtn.disabled = true;

      try {
        progressWrap.hidden = false;
        progressLabel.textContent = T.orgSaving;
        progressPct.textContent = '50%';
        progressFill.style.width = '50%';
        await nextFrame();

        var srcDoc = await window.PDFLib.PDFDocument.load(currentBytes);
        var outDoc = await window.PDFLib.PDFDocument.create();
        var indices = pagesState.map(function (item) { return item.origIndex; });
        var copied = await outDoc.copyPages(srcDoc, indices);
        copied.forEach(function (page) { outDoc.addPage(page); });

        var outBytes = await outDoc.save();
        progressPct.textContent = '100%';
        progressFill.style.width = '100%';

        revokeUrl();
        var blob = new Blob([outBytes], { type: 'application/pdf' });
        currentObjectUrl = URL.createObjectURL(blob);
        var baseName = currentFile.name.replace(/\.pdf$/i, '');
        downloadLink.href = currentObjectUrl;
        downloadLink.download = baseName + '-organized.pdf';

        resultTitle.textContent = T.orgDoneTitle;
        resultDesc.textContent = T.orgDoneDesc(indices.length, formatBytes(outBytes.byteLength));
        resultBox.hidden = false;
      } catch (err) {
        progressWrap.hidden = true;
        showError(isPasswordError(err) ? T.passwordError : T.corruptError);
      } finally {
        startBtn.disabled = false;
      }
    });
  }

  /* =========================================================
   * TOOL 8: ADD PAGE NUMBERS
   * ========================================================= */
  function initPageNumbersTool() {
    var root = document.getElementById('page-numbers-tool');
    if (!root) return;

    var dropzone = document.getElementById('num-dropzone');
    var fileInput = document.getElementById('num-file-input');
    var workspace = document.getElementById('num-workspace');
    var fileNameEl = document.getElementById('num-file-name');
    var fileMetaEl = document.getElementById('num-file-meta');
    var clearBtn = document.getElementById('num-clear-btn');
    var posSelect = document.getElementById('num-position');
    var formatSelect = document.getElementById('num-format');
    var startBtn = document.getElementById('num-start-btn');

    var errorBox = document.getElementById('num-error');
    var errorMsg = document.getElementById('num-error-msg');
    var progressWrap = document.getElementById('num-progress-wrap');
    var progressLabel = document.getElementById('num-progress-label');
    var progressPct = document.getElementById('num-progress-pct');
    var progressFill = document.getElementById('num-progress-fill');
    var resultBox = document.getElementById('num-result');
    var resultTitle = document.getElementById('num-result-title');
    var resultDesc = document.getElementById('num-result-desc');
    var downloadLink = document.getElementById('num-download-link');

    var currentFile = null;
    var currentBytes = null;
    var currentObjectUrl = null;

    function revokeUrl() {
      if (currentObjectUrl) {
        URL.revokeObjectURL(currentObjectUrl);
        currentObjectUrl = null;
      }
    }

    function showError(msg) { errorMsg.textContent = msg; errorBox.hidden = false; }
    function hideError() { errorBox.hidden = true; errorMsg.textContent = ''; }
    function resetResult() {
      resultBox.hidden = true;
      progressWrap.hidden = true;
      progressFill.style.width = '0%';
      revokeUrl();
    }

    async function handleFile(file) {
      hideError();
      resetResult();
      if (!isPdfFile(file)) { workspace.hidden = true; showError(T.invalidPdfType); return; }
      if (!window.PDFLib) { showError(T.libraryMissing); return; }
      try {
        var buf = await file.arrayBuffer();
        var doc = await window.PDFLib.PDFDocument.load(buf);
        currentFile = file;
        currentBytes = buf;
        fileNameEl.textContent = file.name;
        fileMetaEl.textContent = formatBytes(file.size) + ' · ' + T.pagesLabel(doc.getPageCount());
        workspace.hidden = false;
      } catch (err) {
        workspace.hidden = true;
        showError(isPasswordError(err) ? T.passwordError : T.corruptError);
      }
    }

    bindDropzone(dropzone, fileInput, function (files) {
      if (files.length > 0) handleFile(files[0]);
    });

    clearBtn.addEventListener('click', function () {
      currentFile = null; currentBytes = null; workspace.hidden = true; hideError(); resetResult();
    });

    startBtn.addEventListener('click', async function () {
      if (!currentBytes || !window.PDFLib) return;
      hideError(); resetResult();
      startBtn.disabled = true;

      try {
        progressWrap.hidden = false;
        progressLabel.textContent = T.numWorking;
        progressPct.textContent = '45%';
        progressFill.style.width = '45%';
        await nextFrame();

        var doc = await window.PDFLib.PDFDocument.load(currentBytes);
        var font = await doc.embedFont(window.PDFLib.StandardFonts.Helvetica);
        var pages = doc.getPages();
        var total = pages.length;
        var pos = posSelect.value;
        var fmt = formatSelect.value;
        var fontSize = 11;

        pages.forEach(function (page, idx) {
          var size = page.getSize();
          var text = fmt === 'of' ? ((idx + 1) + ' / ' + total) : String(idx + 1);
          var textWidth = font.widthOfTextAtSize(text, fontSize);
          var y = pos.indexOf('top') === 0 ? (size.height - 26) : 20;
          var x = (size.width - textWidth) / 2;
          if (pos.indexOf('right') !== -1) x = size.width - textWidth - 28;
          if (pos.indexOf('left') !== -1) x = 28;

          page.drawText(text, {
            x: x,
            y: y,
            size: fontSize,
            font: font,
            color: window.PDFLib.rgb(0.15, 0.18, 0.24)
          });
        });

        var outBytes = await doc.save();
        progressPct.textContent = '100%';
        progressFill.style.width = '100%';

        revokeUrl();
        var blob = new Blob([outBytes], { type: 'application/pdf' });
        currentObjectUrl = URL.createObjectURL(blob);
        var baseName = currentFile.name.replace(/\.pdf$/i, '');
        downloadLink.href = currentObjectUrl;
        downloadLink.download = baseName + '-numbered.pdf';

        resultTitle.textContent = T.numDoneTitle;
        resultDesc.textContent = T.numDoneDesc(total, formatBytes(outBytes.byteLength));
        resultBox.hidden = false;
      } catch (err) {
        progressWrap.hidden = true;
        showError(isPasswordError(err) ? T.passwordError : T.corruptError);
      } finally {
        startBtn.disabled = false;
      }
    });
  }

  /* =========================================================
   * TOOL 9: WATERMARK PDF
   * ========================================================= */
  function initWatermarkTool() {
    var root = document.getElementById('watermark-tool');
    if (!root) return;

    var dropzone = document.getElementById('wm-dropzone');
    var fileInput = document.getElementById('wm-file-input');
    var workspace = document.getElementById('wm-workspace');
    var fileNameEl = document.getElementById('wm-file-name');
    var fileMetaEl = document.getElementById('wm-file-meta');
    var clearBtn = document.getElementById('wm-clear-btn');
    var textInput = document.getElementById('wm-text');
    var opacitySelect = document.getElementById('wm-opacity');
    var angleSelect = document.getElementById('wm-angle');
    var startBtn = document.getElementById('wm-start-btn');

    var errorBox = document.getElementById('wm-error');
    var errorMsg = document.getElementById('wm-error-msg');
    var progressWrap = document.getElementById('wm-progress-wrap');
    var progressLabel = document.getElementById('wm-progress-label');
    var progressPct = document.getElementById('wm-progress-pct');
    var progressFill = document.getElementById('wm-progress-fill');
    var resultBox = document.getElementById('wm-result');
    var resultTitle = document.getElementById('wm-result-title');
    var resultDesc = document.getElementById('wm-result-desc');
    var downloadLink = document.getElementById('wm-download-link');

    var currentFile = null;
    var currentBytes = null;
    var currentObjectUrl = null;

    function revokeUrl() {
      if (currentObjectUrl) { URL.revokeObjectURL(currentObjectUrl); currentObjectUrl = null; }
    }
    function showError(msg) { errorMsg.textContent = msg; errorBox.hidden = false; }
    function hideError() { errorBox.hidden = true; errorMsg.textContent = ''; }
    function resetResult() { resultBox.hidden = true; progressWrap.hidden = true; progressFill.style.width = '0%'; revokeUrl(); }

    async function handleFile(file) {
      hideError(); resetResult();
      if (!isPdfFile(file)) { workspace.hidden = true; showError(T.invalidPdfType); return; }
      if (!window.PDFLib) { showError(T.libraryMissing); return; }
      try {
        var buf = await file.arrayBuffer();
        var doc = await window.PDFLib.PDFDocument.load(buf);
        currentFile = file;
        currentBytes = buf;
        fileNameEl.textContent = file.name;
        fileMetaEl.textContent = formatBytes(file.size) + ' · ' + T.pagesLabel(doc.getPageCount());
        workspace.hidden = false;
      } catch (err) {
        workspace.hidden = true;
        showError(isPasswordError(err) ? T.passwordError : T.corruptError);
      }
    }

    bindDropzone(dropzone, fileInput, function (files) {
      if (files.length > 0) handleFile(files[0]);
    });

    clearBtn.addEventListener('click', function () {
      currentFile = null; currentBytes = null; workspace.hidden = true; hideError(); resetResult();
    });

    startBtn.addEventListener('click', async function () {
      if (!currentBytes || !window.PDFLib) return;
      hideError(); resetResult();

      var wmText = (textInput.value || '').trim();
      if (!wmText) { showError(T.wmNeedText); textInput.focus(); return; }

      startBtn.disabled = true;
      try {
        progressWrap.hidden = false;
        progressLabel.textContent = T.wmWorking;
        progressPct.textContent = '45%';
        progressFill.style.width = '45%';
        await nextFrame();

        var doc = await window.PDFLib.PDFDocument.load(currentBytes);
        var font = await doc.embedFont(window.PDFLib.StandardFonts.HelveticaBold);
        var pages = doc.getPages();
        var opacity = Number(opacitySelect.value) || 0.25;
        var angle = Number(angleSelect.value) || 0;

        pages.forEach(function (page) {
          var size = page.getSize();
          var fontSize = Math.max(24, Math.min(54, Math.floor(size.width / Math.max(6, wmText.length * 0.85))));
          var textWidth = font.widthOfTextAtSize(wmText, fontSize);
          page.drawText(wmText, {
            x: Math.max(24, (size.width - textWidth) / 2),
            y: size.height / 2,
            size: fontSize,
            font: font,
            color: window.PDFLib.rgb(0.25, 0.35, 0.55),
            opacity: opacity,
            rotate: window.PDFLib.degrees(angle)
          });
        });

        var outBytes = await doc.save();
        progressPct.textContent = '100%';
        progressFill.style.width = '100%';

        revokeUrl();
        var blob = new Blob([outBytes], { type: 'application/pdf' });
        currentObjectUrl = URL.createObjectURL(blob);
        var baseName = currentFile.name.replace(/\.pdf$/i, '');
        downloadLink.href = currentObjectUrl;
        downloadLink.download = baseName + '-watermarked.pdf';

        resultTitle.textContent = T.wmDoneTitle;
        resultDesc.textContent = T.wmDoneDesc(pages.length, formatBytes(outBytes.byteLength));
        resultBox.hidden = false;
      } catch (err) {
        progressWrap.hidden = true;
        showError(isPasswordError(err) ? T.passwordError : T.corruptError);
      } finally {
        startBtn.disabled = false;
      }
    });
  }

  /* =========================================================
   * TOOL 10: CROP PDF
   * ========================================================= */
  function initCropTool() {
    var root = document.getElementById('crop-tool');
    if (!root) return;

    var dropzone = document.getElementById('crop-dropzone');
    var fileInput = document.getElementById('crop-file-input');
    var workspace = document.getElementById('crop-workspace');
    var fileNameEl = document.getElementById('crop-file-name');
    var fileMetaEl = document.getElementById('crop-file-meta');
    var clearBtn = document.getElementById('crop-clear-btn');
    var topInput = document.getElementById('crop-top');
    var rightInput = document.getElementById('crop-right');
    var bottomInput = document.getElementById('crop-bottom');
    var leftInput = document.getElementById('crop-left');
    var startBtn = document.getElementById('crop-start-btn');

    var errorBox = document.getElementById('crop-error');
    var errorMsg = document.getElementById('crop-error-msg');
    var progressWrap = document.getElementById('crop-progress-wrap');
    var progressLabel = document.getElementById('crop-progress-label');
    var progressPct = document.getElementById('crop-progress-pct');
    var progressFill = document.getElementById('crop-progress-fill');
    var resultBox = document.getElementById('crop-result');
    var resultTitle = document.getElementById('crop-result-title');
    var resultDesc = document.getElementById('crop-result-desc');
    var downloadLink = document.getElementById('crop-download-link');

    var currentFile = null;
    var currentBytes = null;
    var currentObjectUrl = null;

    function revokeUrl() { if (currentObjectUrl) { URL.revokeObjectURL(currentObjectUrl); currentObjectUrl = null; } }
    function showError(msg) { errorMsg.textContent = msg; errorBox.hidden = false; }
    function hideError() { errorBox.hidden = true; errorMsg.textContent = ''; }
    function resetResult() { resultBox.hidden = true; progressWrap.hidden = true; progressFill.style.width = '0%'; revokeUrl(); }

    async function handleFile(file) {
      hideError(); resetResult();
      if (!isPdfFile(file)) { workspace.hidden = true; showError(T.invalidPdfType); return; }
      if (!window.PDFLib) { showError(T.libraryMissing); return; }
      try {
        var buf = await file.arrayBuffer();
        var doc = await window.PDFLib.PDFDocument.load(buf);
        currentFile = file;
        currentBytes = buf;
        fileNameEl.textContent = file.name;
        fileMetaEl.textContent = formatBytes(file.size) + ' · ' + T.pagesLabel(doc.getPageCount());
        workspace.hidden = false;
      } catch (err) {
        workspace.hidden = true;
        showError(isPasswordError(err) ? T.passwordError : T.corruptError);
      }
    }

    bindDropzone(dropzone, fileInput, function (files) {
      if (files.length > 0) handleFile(files[0]);
    });

    clearBtn.addEventListener('click', function () {
      currentFile = null; currentBytes = null; workspace.hidden = true; hideError(); resetResult();
    });

    startBtn.addEventListener('click', async function () {
      if (!currentBytes || !window.PDFLib) return;
      hideError(); resetResult();

      var mmToPt = 2.83465;
      var top = Math.max(0, Number(topInput.value) || 0) * mmToPt;
      var right = Math.max(0, Number(rightInput.value) || 0) * mmToPt;
      var bottom = Math.max(0, Number(bottomInput.value) || 0) * mmToPt;
      var left = Math.max(0, Number(leftInput.value) || 0) * mmToPt;

      startBtn.disabled = true;
      try {
        progressWrap.hidden = false;
        progressLabel.textContent = T.cropWorking;
        progressPct.textContent = '45%';
        progressFill.style.width = '45%';
        await nextFrame();

        var doc = await window.PDFLib.PDFDocument.load(currentBytes);
        var pages = doc.getPages();
        for (var i = 0; i < pages.length; i++) {
          var page = pages[i];
          var box = page.getCropBox();
          var newW = box.width - left - right;
          var newH = box.height - top - bottom;
          if (newW < 20 || newH < 20) {
            throw new Error(T.cropTooLarge);
          }
          page.setCropBox(box.x + left, box.y + bottom, newW, newH);
        }

        var outBytes = await doc.save();
        progressPct.textContent = '100%';
        progressFill.style.width = '100%';

        revokeUrl();
        var blob = new Blob([outBytes], { type: 'application/pdf' });
        currentObjectUrl = URL.createObjectURL(blob);
        var baseName = currentFile.name.replace(/\.pdf$/i, '');
        downloadLink.href = currentObjectUrl;
        downloadLink.download = baseName + '-cropped.pdf';

        resultTitle.textContent = T.cropDoneTitle;
        resultDesc.textContent = T.cropDoneDesc(pages.length, formatBytes(outBytes.byteLength));
        resultBox.hidden = false;
      } catch (err) {
        progressWrap.hidden = true;
        showError(err && err.message ? err.message : T.corruptError);
      } finally {
        startBtn.disabled = false;
      }
    });
  }

  /* =========================================================
   * TOOL 11: FLATTEN PDF (Remove Selectable Text / Layers)
   * ========================================================= */
  function initFlattenTool() {
    var root = document.getElementById('flatten-tool');
    if (!root) return;

    var dropzone = document.getElementById('flat-dropzone');
    var fileInput = document.getElementById('flat-file-input');
    var workspace = document.getElementById('flat-workspace');
    var fileNameEl = document.getElementById('flat-file-name');
    var fileMetaEl = document.getElementById('flat-file-meta');
    var clearBtn = document.getElementById('flat-clear-btn');
    var scaleSelect = document.getElementById('flat-scale');
    var startBtn = document.getElementById('flat-start-btn');

    var errorBox = document.getElementById('flat-error');
    var errorMsg = document.getElementById('flat-error-msg');
    var progressWrap = document.getElementById('flat-progress-wrap');
    var progressLabel = document.getElementById('flat-progress-label');
    var progressPct = document.getElementById('flat-progress-pct');
    var progressFill = document.getElementById('flat-progress-fill');
    var resultBox = document.getElementById('flat-result');
    var resultTitle = document.getElementById('flat-result-title');
    var resultDesc = document.getElementById('flat-result-desc');
    var downloadLink = document.getElementById('flat-download-link');

    var currentFile = null;
    var currentObjectUrl = null;

    function revokeUrl() { if (currentObjectUrl) { URL.revokeObjectURL(currentObjectUrl); currentObjectUrl = null; } }
    function showError(msg) { errorMsg.textContent = msg; errorBox.hidden = false; }
    function hideError() { errorBox.hidden = true; errorMsg.textContent = ''; }
    function resetResult() { resultBox.hidden = true; progressWrap.hidden = true; progressFill.style.width = '0%'; revokeUrl(); }

    function handleFile(file) {
      hideError(); resetResult();
      if (!isPdfFile(file)) { workspace.hidden = true; showError(T.invalidPdfType); return; }
      currentFile = file;
      fileNameEl.textContent = file.name;
      fileMetaEl.textContent = formatBytes(file.size);
      workspace.hidden = false;
    }

    bindDropzone(dropzone, fileInput, function (files) {
      if (files.length > 0) handleFile(files[0]);
    });

    clearBtn.addEventListener('click', function () {
      currentFile = null; workspace.hidden = true; hideError(); resetResult();
    });

    startBtn.addEventListener('click', async function () {
      if (!currentFile) return;
      if (!window.pdfjsLib || !window.PDFLib) { showError(T.libraryMissing); return; }
      hideError(); resetResult();
      startBtn.disabled = true;

      var pdfDoc = null;
      try {
        progressWrap.hidden = false;
        progressLabel.textContent = T.readingPdf;
        progressPct.textContent = '5%';
        progressFill.style.width = '5%';

        var buf = await currentFile.arrayBuffer();
        pdfDoc = await window.pdfjsLib.getDocument({ data: new Uint8Array(buf), disableWorker: true }).promise;
        var outDoc = await window.PDFLib.PDFDocument.create();
        var scale = Number(scaleSelect.value) || 1.5;
        var total = pdfDoc.numPages;

        for (var p = 1; p <= total; p++) {
          var pct = Math.round((p / total) * 90);
          progressLabel.textContent = T.flattenProgress(p, total);
          progressPct.textContent = pct + '%';
          progressFill.style.width = pct + '%';
          await nextFrame();

          var page = await pdfDoc.getPage(p);
          var origVp = page.getViewport({ scale: 1.0 });
          var renderVp = page.getViewport({ scale: scale });
          var canvas = document.createElement('canvas');
          canvas.width = Math.max(1, Math.floor(renderVp.width));
          canvas.height = Math.max(1, Math.floor(renderVp.height));
          var ctx = canvas.getContext('2d');
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          await page.render({ canvasContext: ctx, viewport: renderVp }).promise;

          var jpgBytes = await canvasToJpegBytes(canvas, 0.88);
          canvas.width = 0; canvas.height = 0;

          var jpgImg = await outDoc.embedJpg(jpgBytes);
          var outPage = outDoc.addPage([origVp.width, origVp.height]);
          outPage.drawImage(jpgImg, { x: 0, y: 0, width: origVp.width, height: origVp.height });
        }

        var outBytes = await outDoc.save();
        progressPct.textContent = '100%';
        progressFill.style.width = '100%';

        revokeUrl();
        var blob = new Blob([outBytes], { type: 'application/pdf' });
        currentObjectUrl = URL.createObjectURL(blob);
        var baseName = currentFile.name.replace(/\.pdf$/i, '');
        downloadLink.href = currentObjectUrl;
        downloadLink.download = baseName + '-flattened.pdf';

        resultTitle.textContent = T.flattenDoneTitle;
        resultDesc.textContent = T.flattenDoneDesc(total, formatBytes(outBytes.byteLength));
        resultBox.hidden = false;
      } catch (err) {
        progressWrap.hidden = true;
        showError(isPasswordError(err) ? T.passwordError : T.corruptError);
      } finally {
        if (pdfDoc && typeof pdfDoc.destroy === 'function') { try { pdfDoc.destroy(); } catch (e) {} }
        startBtn.disabled = false;
      }
    });
  }

  function initContactForm() {
    var form = document.getElementById('contact-form');
    if (!form) return;

    var nameInput = document.getElementById('contact-name');
    var emailInput = document.getElementById('contact-email');
    var msgInput = document.getElementById('contact-message');
    var feedback = document.getElementById('contact-feedback');
    var mailtoLink = document.getElementById('contact-mailto-link');

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = (nameInput.value || '').trim();
      var email = (emailInput.value || '').trim();
      var message = (msgInput.value || '').trim();

      if (!name || !email || email.indexOf('@') === -1 || !message) {
        feedback.className = 'alert alert-error';
        feedback.textContent = T.contactMissing;
        feedback.hidden = false;
        return;
      }

      var subject = encodeURIComponent('Size-Right PDF Inquiry from ' + name);
      var body = encodeURIComponent('Name: ' + name + '\nEmail: ' + email + '\n\n' + message);
      mailtoLink.href = 'mailto:hello@sizerightpdf.com?subject=' + subject + '&body=' + body;
      mailtoLink.hidden = false;

      feedback.className = 'alert alert-success';
      feedback.textContent = T.contactSuccess;
      feedback.hidden = false;
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    setupMobileNav();
    setupDropdowns();
    setupCategoryFilters();
    initCompressTool();
    initMergeTool();
    initSplitTool();
    initRotateTool();
    initPdfToJpgTool();
    initImagesToPdfTool();
    initOrganizeTool();
    initPageNumbersTool();
    initWatermarkTool();
    initCropTool();
    initFlattenTool();
    initContactForm();
  });
})();
