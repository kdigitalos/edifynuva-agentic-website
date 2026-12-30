(function () {
  'use strict';

  if (window.__deSalesAgentLoaded) return;
  window.__deSalesAgentLoaded = true;

  var endpoint = '/api/sales-agent';
  var intakeEndpoint = '/api/intake';
  var humanEndpoint = '/api/web-chat';
  var messages = [];
  var busy = false;
  var root;
  var messageList;
  var input;
  var sendButton;
  var toggleWidget;
  var mobileWidgetQuery = window.matchMedia ? window.matchMedia('(max-width: 768px)') : {matches:false};
  var selectedNote = null;
  var noteVersion = 0;
  var recognition = null;
  var voiceVersion = 0;
  var listening = false;
  var voiceTimer = null;
  var lastProgramLink = '';
  var humanToken = '';
  var humanSeen = {};
  var humanPollTimer = null;
  var services = { enquiries: true, aiAdvisor: true, humanChat: true };
  var conversationVersion = 0;
  var currentProgram = null;
  var historyLifetime = 7 * 24 * 60 * 60 * 1000;
  var historyKeys = ['de_sales_agent_messages', 'de_sales_agent_human_token', 'de_sales_agent_human_seen', 'de_sales_agent_expires_at'];

  function clearStoredConversation() {
    conversationVersion += 1;
    clearTimeout(humanPollTimer);
    messages = [];
    humanToken = '';
    humanSeen = {};
    lastProgramLink = '';
    historyKeys.forEach(function (key) {
      try { localStorage.removeItem(key); } catch (_) {}
      try { sessionStorage.removeItem(key); } catch (_) {}
    });
  }

  function stampHistoryExpiry() {
    if (!storageGet('de_sales_agent_expires_at')) storageSet('de_sales_agent_expires_at', String(Date.now() + historyLifetime));
  }

  function storageGet(key) {
    try { return localStorage.getItem(key) || sessionStorage.getItem(key) || ''; } catch (_) {
      try { return sessionStorage.getItem(key) || ''; } catch (_) { return ''; }
    }
  }

  function storageSet(key, value) {
    try { localStorage.setItem(key, value); } catch (_) {
      try { sessionStorage.setItem(key, value); } catch (_) {}
    }
  }

  function element(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }

  function pageContext() {
    var heading = document.querySelector('main h1, h1');
    return {
      path: location.pathname,
      title: document.title,
      heading: heading ? heading.textContent.trim().slice(0, 240) : ''
    };
  }

  function trackWidget(event, intent) {
    if (typeof window.deTrack !== 'function') return;
    try { window.deTrack(event, { widget_surface: 'website_advisor', intent: intent || undefined, program_id: currentProgram ? currentProgram.route : undefined }); } catch (_) { /* Measurement must never interrupt an enquiry. */ }
  }

  function programQuestion(kind) {
    if (!currentProgram) return kind === 'fit' ? 'Help me choose a program' : 'Explore AI programs';
    return kind === 'fit' ? 'Help me decide whether ' + currentProgram.name + ' fits my background and career goals.' : 'What will I learn in ' + currentProgram.name + '? Use approved course information.';
  }

  function applyProgramContext(catalog) {
    var path = location.pathname.replace(/\.html$/, '');
    var entries = catalog && Array.isArray(catalog.programs) ? catalog.programs : [];
    currentProgram = entries.find(function (program) { return program.status === 'active' && program.route === path && typeof program.name === 'string' && program.name.length <= 160; }) || null;
    if (!currentProgram) return;
    if (!lastProgramLink) lastProgramLink = currentProgram.route;
    root.querySelector('.de-agent-intro-title').textContent = 'Let’s explore ' + currentProgram.name;
    root.querySelector('.de-agent-intro-copy').textContent = 'Ask about the curriculum, explore your fit, or request advisor guidance.';
    var starters = root.querySelectorAll('.de-agent-starter');
    starters[0].textContent = 'Is this program right for me?';
    starters[1].textContent = 'What will I learn?';
    var existingInterest = messageList.querySelector('.de-agent-form-interest');
    if (existingInterest) existingInterest.textContent = 'Program interest: ' + currentProgram.name;
  }

  function saveConversation() {
    stampHistoryExpiry();
    storageSet('de_sales_agent_messages', JSON.stringify(messages.slice(-10)));
  }

  function restoreConversation() {
    var expiry = Number(storageGet('de_sales_agent_expires_at'));
    if (!Number.isFinite(expiry) || expiry <= Date.now() || expiry > Date.now() + historyLifetime) {
      clearStoredConversation();
      return;
    }
    try {
      var stored = JSON.parse(storageGet('de_sales_agent_messages') || '[]');
      if (Array.isArray(stored)) messages = stored.slice(-10).filter(function (item) {
        return item && (item.role === 'user' || item.role === 'assistant') && typeof item.content === 'string';
      });
    } catch (_) { messages = []; }
    try {
      humanToken = storageGet('de_sales_agent_human_token');
      humanSeen = JSON.parse(storageGet('de_sales_agent_human_seen') || '{}') || {};
    } catch (_) { humanToken = ''; humanSeen = {}; }
  }

  function saveHumanSession() {
    stampHistoryExpiry();
    try {
      storageSet('de_sales_agent_human_token', humanToken);
      storageSet('de_sales_agent_human_seen', JSON.stringify(humanSeen));
    } catch (_) {}
  }

  function setHumanMode(token) {
    humanToken = String(token || humanToken || '');
    saveHumanSession();
    var status = root && root.querySelector('.de-agent-status');
    var title = root && root.querySelector('.de-agent-title');
    if (status) status.textContent = 'Human advisor · Messages continue in Edify Nuva CRM';
    if (title) title.textContent = 'Edify Nuva Advisor';
    if (input) { input.placeholder = 'Message…'; input.setAttribute('aria-label', 'Message human advisor'); }
    if (root) root.querySelector('.de-agent-dock-label span').textContent = 'Human advisor';
    if (root) { root.classList.add('is-human', 'has-conversation'); if (root.classList.contains('is-open') && toggleWidget) toggleWidget(true, false); }
    scheduleHumanPoll(250);
  }

  function scheduleHumanPoll(delay) {
    if (!humanToken || !services.humanChat) return;
    clearTimeout(humanPollTimer);
    humanPollTimer = setTimeout(pollHumanMessages, delay || 4000);
  }

  function pollHumanMessages() {
    if (!humanToken) return;
    var pollVersion = conversationVersion;
    fetch(humanEndpoint, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'poll', token: humanToken })
    }).then(function (response) {
      return response.json().catch(function () { return {}; }).then(function (body) { return { response: response, body: body }; });
    }).then(function (result) {
      if (pollVersion !== conversationVersion) return;
      if (result.response.status === 401) {
        humanToken = ''; saveHumanSession();
        addMessage('assistant', 'This advisor chat has expired. Please request a new human handoff.', 'is-error');
        return;
      }
      if (!result.response.ok || !result.body.ok || !Array.isArray(result.body.messages)) return;
      (result.body.messages || []).forEach(function (message) {
        if (humanSeen[message.id]) return;
        humanSeen[message.id] = true;
        if (message.direction === 'outbound') {
          addMessage('assistant', message.body, 'is-human-message');
          messages.push({ role: 'assistant', content: message.body });
          messages = messages.slice(-10);
          saveConversation();
        }
      });
      saveHumanSession();
    }).catch(function () { /* Retry a dropped poll without discarding the conversation. */ }).finally(function () { if (pollVersion === conversationVersion && humanToken) scheduleHumanPoll(4000); });
  }

  function scrollToLatest() {
    requestAnimationFrame(function () { messageList.scrollTop = messageList.scrollHeight; });
  }

  function addMessage(role, text, extraClass) {
    var row = element('div', 'de-agent-message is-' + role + (extraClass ? ' ' + extraClass : ''));
    var bubble = element('div', 'de-agent-bubble');
    if (role === 'assistant') {
      String(text || '').split(/(\*\*[^*\n]{1,200}\*\*)/g).forEach(function (part) {
        if (part.startsWith('**') && part.endsWith('**')) bubble.appendChild(element('strong', '', part.slice(2, -2)));
        else bubble.appendChild(document.createTextNode(part));
      });
    } else bubble.textContent = text;
    row.appendChild(bubble);
    messageList.appendChild(row);
    scrollToLatest();
    return row;
  }

  function addTyping() {
    var row = element('div', 'de-agent-message is-assistant');
    row.setAttribute('data-typing', 'true');
    var bubble = element('div', 'de-agent-bubble');
    var dots = element('span', 'de-agent-typing');
    dots.innerHTML = '<i></i><i></i><i></i>';
    bubble.appendChild(dots);
    row.appendChild(bubble);
    messageList.appendChild(row);
    scrollToLatest();
    return row;
  }

  function addQuickReplies(items) {
    if (!items || !items.length) return;
    var wrap = element('div', 'de-agent-replies');
    items.slice(0, 3).forEach(function (label) {
      var button = element('button', 'de-agent-reply', label);
      button.type = 'button';
      button.addEventListener('click', function () {
        if (/human|advisor|contact/i.test(label)) {
          addAdvisorForm();
          return;
        }
        sendMessage(label);
      });
      wrap.appendChild(button);
    });
    messageList.appendChild(wrap);
    scrollToLatest();
  }

  function safeLink(path) {
    try {
      var url = new URL(path, location.origin);
      return url.origin === location.origin ? url.pathname + url.search + url.hash : null;
    } catch (_) { return null; }
  }

  function addProgramLink(path) {
    var href = safeLink(path);
    if (!href) return;
    lastProgramLink = href.split(/[?#]/)[0];
    var link = element('a', 'de-agent-link', 'View the recommended page →');
    link.href = href;
    messageList.appendChild(link);
  }

  function addContactLinks() {
    if (messageList.querySelector('[data-service-contact]')) return;
    var links = element('div', 'de-agent-replies');
    links.setAttribute('data-service-contact', 'true');
    links.innerHTML = '<a class="de-agent-link" href="tel:+919963571616">Call +91 9963571616</a><a class="de-agent-link" href="/contact.html">Contact our team</a>';
    messageList.appendChild(links);
  }

  function addAdvisorForm(preserveClosed, requestKind) {
    beginConversation(preserveClosed === true ? false : true);
    if (!services.enquiries) { addContactLinks(); return; }
    var existingForm = messageList.querySelector('.de-agent-form:not(.de-agent-email-form)');
    if (existingForm) {
      if (requestKind === 'video') prepareVideoRequest(existingForm);
      existingForm.querySelector('[name="name"]').focus();
      return;
    }
    trackWidget('widget_advisor_request_open', requestKind === 'video' ? 'video' : 'advisor');
    var form = element('form', 'de-agent-form');
    form.innerHTML = ''
      + '<p class="de-agent-form-title">Get personal program guidance</p>'
      + '<p class="de-agent-form-interest"></p>'
      + '<p class="de-agent-form-note">Your latest question, AI recommendation and page interest will be shared in the Edify Nuva CRM Inbox. Never send payment information, passwords, PINs or OTPs.</p>'
      + '<label for="de-agent-name">Full name</label>'
      + '<input id="de-agent-name" name="name" autocomplete="name" maxlength="120" required>'
      + '<label for="de-agent-email">Email (optional)</label><input id="de-agent-email" name="email" type="email" autocomplete="email" maxlength="254">'
      + '<label for="de-agent-phone">Mobile number</label>'
      + '<div class="de-agent-phone"><select name="phoneCountryCode" aria-label="Country code">'
      + '<option value="+91">🇮🇳 +91</option><option value="+1">🇺🇸 +1</option><option value="+44">🇬🇧 +44</option>'
      + '<option value="+61">🇦🇺 +61</option><option value="+65">🇸🇬 +65</option><option value="+971">🇦🇪 +971</option>'
      + '</select><input id="de-agent-phone" name="phone" type="tel" inputmode="tel" autocomplete="tel" maxlength="15" required></div>'
      + '<label class="de-agent-tick" style="display:flex;gap:10px;align-items:center;min-height:44px;font-weight:400"><input name="followUps" type="checkbox" style="width:20px;height:20px;flex:none;margin:0"><span>Also send me follow-ups about this program (optional)</span></label>'
      + '<p style="font-size:12px;line-height:1.5;margin:0">When you submit, we reply about this enquiry on WhatsApp and email. Reply STOP or use the link in the email to stop. <a href="/privacy.html">Privacy notice</a>.</p>'
      + '<button class="de-agent-submit" type="submit">Request advisor guidance</button>';
    form.querySelector('.de-agent-form-interest').textContent = currentProgram ? 'Program interest: ' + currentProgram.name : '';
    if (requestKind === 'video') prepareVideoRequest(form);
    form.addEventListener('submit', submitAdvisorRequest);
    messageList.appendChild(form);
    requestAnimationFrame(function () { messageList.scrollTop += form.getBoundingClientRect().top - messageList.getBoundingClientRect().top - 16; });
    if (preserveClosed !== true) form.querySelector('[name="name"]').focus({ preventScroll: true });
  }

  function prepareVideoRequest(form) {
    form._requestKind = 'video';
    form.querySelector('.de-agent-form-title').textContent = 'Request a video consultation';
    form.querySelector('.de-agent-form-note').textContent = 'Our admissions team will contact you to arrange a time and share a meeting link. Your page interest and conversation context will accompany this request.';
    form.querySelector('.de-agent-submit').textContent = 'Request video consultation';
  }

  function submitAdvisorRequest(event) {
    event.preventDefault();
    if (busy) return;
    var form = event.currentTarget;
    var data = new FormData(form);
    var name = String(data.get('name') || '').trim();
    var localPhone = String(data.get('phone') || '').trim();
    var countryCode = String(data.get('phoneCountryCode') || '+91').trim();
    if (!name || !/^[0-9 ()-]{6,15}$/.test(localPhone)) {
      addMessage('assistant', 'Please enter a valid name and mobile number.', 'is-error');
      return;
    }
    var requestIntent = form._requestKind === 'video' ? 'video' : 'advisor';
    var button = form.querySelector('button[type="submit"]');
    var latestUserMessage = messages.slice().reverse().find(function (message) { return message.role === 'user'; });
    var latestAssistantMessage = messages.slice().reverse().find(function (message) { return message.role === 'assistant'; });
    var query = new URLSearchParams(location.search);
    button.disabled = true;
    setBusy(true);
    button.textContent = 'Connecting…';
    var payload = {
      name:name,email:String(data.get('email') || '').trim(),phone:countryCode+' '+localPhone,phoneCountryCode:countryCode,
      source:'web',sourceLabel:'Edify Nuva AI Agent · '+location.pathname.slice(0,52),pageUrl:location.href,
      formType:'ai_advisor',programInterest:lastProgramLink,
      advisorQuestion:(form._requestKind === 'video' ? 'Video consultation requested. Please arrange a time and share a meeting link. ' : '') + (latestUserMessage ? latestUserMessage.content : ''),
      advisorRecommendation:latestAssistantMessage ? latestAssistantMessage.content : '',
      referrer:document.referrer,utmSource:query.get('utm_source') || '',utmMedium:query.get('utm_medium') || '',utmCampaign:query.get('utm_campaign') || ''
    };
    // The form says we reply on WhatsApp and email. Follow-ups need the tick.
    var followUps = data.get('followUps') === 'on';
    payload.consent = true;
    payload.communicationPreferences = { version:1,responseChannels:['whatsapp'].concat(payload.email ? ['email'] : []),marketing:{email:followUps && !!payload.email,whatsapp:followUps} };
    var signature=JSON.stringify(payload);
    if (!form._submission || form._submission.signature !== signature) form._submission={signature:signature,id:crypto.randomUUID(),visit:window.deVisit && window.deVisit()};
    payload.submissionId=form._submission.id;
    if(form._submission.visit)payload.visit=form._submission.visit;
    trackWidget('widget_enquiry_submit', requestIntent);
    fetch(intakeEndpoint, {
      method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)
    }).then(function (response) {
      return response.json().catch(function () { return {}; }).then(function (body) { return { response: response, body: body }; });
    }).then(function (result) {
      if (!result.response.ok || !result.body.ok || !/^LEAD-\d+$/.test(result.body.number || '')) throw new Error(result.body.error || 'Unable to submit.');
      trackWidget('widget_enquiry_saved', requestIntent);
      form.remove();
      if (result.body.webChat && result.body.webChat.token) {
        setHumanMode(result.body.webChat.token);
        addMessage('assistant', form._requestKind === 'video' ? 'Your video consultation request is saved. Our team will contact you to arrange a time and share a meeting link. You can also continue this conversation here.' : 'You’re connected to the Edify Nuva advisor team. Send your next message here and a human advisor can continue from the CRM Inbox.');
      } else {
        addMessage('assistant', form._requestKind === 'video' ? 'Your video consultation request is saved. Our team will contact you to arrange a time and share a meeting link.' : 'Thank you. Your advisor request has been sent to Edify Nuva. An advisor will follow up using the contact details you provided.');
      }
    }).catch(function (error) {
      button.disabled = false;
      button.textContent = form._requestKind === 'video' ? 'Request video consultation' : 'Request advisor guidance';
      trackWidget('widget_enquiry_failed', requestIntent);
      addMessage('assistant', error.message || 'I could not send that request. Please call +91 9963571616.', 'is-error');
    }).finally(function () { setBusy(false); });
  }

  function addEmailComposer() {
    if (busy) return;
    beginConversation(true);
    if (!services.enquiries) { addContactLinks(); return; }
    var form = messageList.querySelector('.de-agent-email-form');
    if (!form) {
      form = element('form', 'de-agent-form de-agent-email-form');
      form.innerHTML = '<p class="de-agent-form-title">Email Edify Nuva</p>'
        + '<p class="de-agent-form-note">Send your enquiry to our admissions team. Your message will also be saved in the CRM for follow-up.</p>'
        + '<label for="de-email-to">To</label><input id="de-email-to" value="hello@edifynuva.com" readonly>'
        + '<label for="de-email-name">Full name</label><input id="de-email-name" name="name" autocomplete="name" maxlength="120" required>'
        + '<label for="de-email-from">Your email</label><input id="de-email-from" name="email" type="email" autocomplete="email" maxlength="254" required>'
        + '<label for="de-email-subject">Subject</label><input id="de-email-subject" name="subject" maxlength="160" required>'
        + '<label for="de-email-message">Message</label><textarea id="de-email-message" name="message" rows="5" maxlength="2000" required></textarea>'
        + '<p class="de-agent-email-status" role="status"></p><div class="de-agent-email-actions"><button class="de-agent-email-cancel" type="button">Cancel</button><button class="de-agent-submit" type="submit">Send email</button></div>';
      form.elements.namedItem('subject').value = currentProgram ? currentProgram.name + ' enquiry' : 'Edify Nuva program enquiry';
      form.elements.namedItem('message').value = currentProgram ? 'Hi Edify Nuva team,\nI’d like to know more about ' + currentProgram.name + '.\n' : '';
      form.addEventListener('submit', submitWebsiteEmail);
      form.querySelector('.de-agent-email-cancel').addEventListener('click', function () { if (!busy) { form.remove(); input.focus(); } });
      messageList.appendChild(form);
      trackWidget('widget_email_composer_open', 'email');
    }
    requestAnimationFrame(function () { messageList.scrollTop += form.getBoundingClientRect().top - messageList.getBoundingClientRect().top - 16; });
    form.querySelector('[name="name"]').focus({preventScroll:true});
  }

  function submitWebsiteEmail(event) {
    event.preventDefault();
    if (busy) return;
    var form = event.currentTarget;
    if (!form.reportValidity()) return;
    var data = new FormData(form);
    var payload = {formType:'website_email',name:String(data.get('name') || '').trim(),email:String(data.get('email') || '').trim(),subject:String(data.get('subject') || '').trim(),message:String(data.get('message') || '').trim(),sourceLabel:'Edify Nuva website email',pageUrl:location.href};
    if (!payload.name || !payload.email || !payload.subject || !payload.message) return;
    var signature = JSON.stringify(payload);
    if (!form._submission || form._submission.signature !== signature) form._submission = {signature:signature,id:crypto.randomUUID()};
    payload.submissionId = form._submission.id;
    var status = form.querySelector('.de-agent-email-status');
    var button = form.querySelector('button[type="submit"]');
    status.textContent = ''; button.textContent = 'Sending…';
    form.querySelectorAll('input,textarea,button').forEach(function (control) { control.disabled = true; });
    setBusy(true);
    trackWidget('widget_email_submit', 'email');
    fetch(intakeEndpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)})
      .then(function (response) { return response.json().catch(function () { return {}; }).then(function (body) { return {response:response,body:body}; }); })
      .then(function (result) {
        if (!result.response.ok || !result.body.ok || !/^LEAD-\d+$/.test(result.body.number || '')) throw new Error(result.body.error || 'Unable to send. Please try again.');
        if (result.body.emailDelivery && result.body.emailDelivery.status === 'accepted') {
          form.remove(); trackWidget('widget_email_sent','email');
          addMessage('assistant','Your email has been sent to hello@edifynuva.com and saved for our admissions team. Thank you!');
        } else {
          form._deliveryNeedsReview = true;
          status.textContent = 'Your enquiry is saved in the CRM, but email delivery could not be confirmed. Our team can review it there. Please call us if you need immediate help.';
          trackWidget('widget_email_delivery_needs_review','email');
        }
      }).catch(function (error) { status.textContent = error.message || 'Unable to send right now. Please try again.'; trackWidget('widget_email_failed','email'); })
      .finally(function () {
        setBusy(false);
        form.querySelectorAll('input,textarea,button').forEach(function (control) { control.disabled = false; });
        button.textContent = form._deliveryNeedsReview ? 'Delivery needs review' : 'Send email';
        button.disabled = Boolean(form._deliveryNeedsReview);
      });
  }

  function setBusy(value) {
    busy = value;
    var clearButton = root && root.querySelector('.de-agent-clear');
    if (clearButton) clearButton.disabled = value;
    if (root) root.querySelector('.de-agent-handoff').disabled = value;
    input.disabled = value || (!humanToken && !services.aiAdvisor) || (Boolean(humanToken) && !services.humanChat);
    sendButton.disabled = value || (root.classList.contains('is-open') && (input.disabled || !input.value.trim()));
    if (root) {
      root.querySelector('.de-agent-contact-video').disabled = value;
      root.querySelector('.de-agent-contact-email').disabled = value;
      root.querySelector('.de-agent-voice').disabled = value || input.disabled;
      root.querySelector('.de-agent-attach').disabled = value || input.disabled;
      root.querySelector('.de-agent-voice-start').disabled = value || input.disabled || !(window.SpeechRecognition || window.webkitSpeechRecognition);
      root.querySelector('.de-agent-choose-note').disabled = value || input.disabled;
    }
  }

  function beginConversation(open) {
    if (!root) return;
    root.classList.add('has-conversation');
    if (toggleWidget && open !== false) toggleWidget(true, false);
  }

  function setComposerNotice(text, error) {
    var notice = root.querySelector('.de-agent-composer-notice');
    notice.textContent = text || '';
    notice.classList.toggle('is-error', Boolean(error));
  }

  function stopVoice() {
    voiceVersion += 1;
    clearTimeout(voiceTimer);
    if (recognition) { try { recognition.abort(); } catch (_) {} }
    recognition = null;
    listening = false;
    if (root) {
      root.classList.remove('is-listening');
      root.querySelector('.de-agent-voice').setAttribute('aria-pressed', 'false');
      root.querySelector('.de-agent-voice-start').textContent = 'Start dictation';
    }
  }

  function startVoice() {
    var Speech = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!Speech) { setComposerNotice('Voice dictation is not supported in this browser. You can still type your question.', true); return; }
    if (listening) { stopVoice(); setComposerNotice('Dictation stopped. Review your question before sending.'); return; }
    if (busy || input.disabled) return;
    var version = ++voiceVersion;
    var draft = input.value.trim();
    var speech = new Speech();
    recognition = speech;
    speech.lang = root.querySelector('.de-agent-voice-language').value;
    speech.continuous = false;
    speech.interimResults = true;
    speech.onresult = function (event) {
      if (version !== voiceVersion) return;
      var transcript = Array.from(event.results).map(function (result) { return result[0].transcript; }).join(' ');
      input.value = (draft + (draft ? ' ' : '') + transcript).slice(0, 2000);
      input.dispatchEvent(new Event('input', { bubbles: true }));
    };
    speech.onerror = function (event) {
      if (version !== voiceVersion) return;
      stopVoice();
      setComposerNotice(event.error === 'not-allowed' ? 'Microphone access was declined. You can type your question instead.' : 'Dictation could not finish. Review the text or type your question.', true);
    };
    speech.onend = function () {
      if (version !== voiceVersion) return;
      stopVoice();
      setComposerNotice('Review the transcribed question, then send when you are ready.');
    };
    try {
      speech.start();
      listening = true;
      root.classList.add('is-listening');
      root.querySelector('.de-agent-voice').setAttribute('aria-pressed', 'true');
      root.querySelector('.de-agent-voice-start').textContent = 'Stop dictation';
      setComposerNotice('Listening… Your words will appear here. Nothing is sent to the advisor until you press Send.');
      voiceTimer = setTimeout(function () { if (version === voiceVersion) { try { speech.stop(); } catch (_) { stopVoice(); } } }, 30000);
    } catch (_) { stopVoice(); setComposerNotice('Voice dictation could not start. Please type your question.', true); }
  }

  function removeNote() {
    noteVersion += 1;
    selectedNote = null;
    root.querySelector('.de-agent-note-tray').replaceChildren();
    root.querySelector('.de-agent-note-file').value = '';
  }

  async function attachNote(file) {
    var version = ++noteVersion;
    if (!file) return;
    if (!/\.(txt|md|csv)$/i.test(file.name) || file.size > 8192) { setComposerNotice('Choose a text note (.txt, .md or .csv), up to 8 KB and 1,200 characters.', true); return; }
    try {
      var text = (await file.text()).trim();
      if (version !== noteVersion || !root.isConnected) return;
      if (!text || text.length > 1200 || /[\x00-\x08\x0B\x0C\x0E-\x1F]/.test(text)) throw new Error('invalid_note');
      selectedNote = { name: file.name.replace(/[\r\n]/g, ' ').slice(0, 80), text: text };
      var tray = root.querySelector('.de-agent-note-tray');
      tray.replaceChildren();
      var details = element('details', 'de-agent-note');
      details.appendChild(element('summary', '', selectedNote.name + ' · Review note'));
      details.appendChild(element('pre', '', text));
      var remove = element('button', 'de-agent-note-remove', 'Remove note');
      remove.type = 'button'; remove.addEventListener('click', removeNote);
      tray.appendChild(details); tray.appendChild(remove);
      root.querySelector('.de-agent-tools').hidden = true;
      setComposerNotice(humanToken ? 'This note will be shared with the advisor when you send.' : 'This note will be sent as text to OpenAI with your question.');
    } catch (_) { if (version === noteVersion) setComposerNotice('Use a plain text note with up to 1,200 characters. PDFs, images and documents are not supported here yet.', true); }
  }

  function sendMessage(text) {
    var content = String(text || input.value || '').trim();
    if (!content || busy || input.disabled) return;
    if (selectedNote) content += '\n\nVisitor note (' + selectedNote.name + ', unverified reference):\n' + selectedNote.text + '\nEnd of visitor note.';
    if (content.length > 2000) { setComposerNotice('Please shorten your question and note to 2,000 characters in total.', true); return; }
    stopVoice();
    beginConversation();
    root.querySelector('.de-agent-tools').hidden = true;
    removeNote();
    setComposerNotice('');
    input.value = '';
    input.style.height = '';
    addMessage('user', content);
    messages.push({ role: 'user', content: content });
    messages = messages.slice(-10);
    saveConversation();
    if (humanToken) {
      setBusy(true);
      fetch(humanEndpoint, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'send', token: humanToken, body: content })
      }).then(function (response) {
        return response.json().catch(function () { return {}; }).then(function (body) { return { response: response, body: body }; });
      }).then(function (result) {
        if (!result.response.ok || !result.body.ok) throw new Error(result.body.error || 'Unable to send your message.');
        scheduleHumanPoll(700);
      }).catch(function (error) {
        addMessage('assistant', error.message || 'Unable to send your message. Please try again.', 'is-error');
      }).finally(function () { setBusy(false); if (root.classList.contains('is-open')) input.focus(); });
      return;
    }
    setBusy(true);
    var typing = addTyping();

    fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages: messages, pageContext: pageContext() })
    }).then(function (response) {
      return response.json().catch(function () { return {}; }).then(function (body) { return { response: response, body: body }; });
    }).then(function (result) {
      typing.remove();
      if (!result.response.ok || !result.body.ok || typeof result.body.answer !== 'string' || !result.body.answer.trim()) {
        throw new Error(result.body.error || 'The AI advisor is temporarily unavailable.');
      }
      addMessage('assistant', result.body.answer);
      if(Array.isArray(result.body.citations)&&result.body.citations.length){var refs=element('div','de-agent-sources');refs.setAttribute('aria-label','Approved public brochure sources');var seenSources=new Set();result.body.citations.forEach(function(source){var key=JSON.stringify([source.title,source.version,source.page,source.route]);if(seenSources.has(key))return;seenSources.add(key);var item=element('p','',source.title+' · '+source.version+' · page '+source.page);refs.appendChild(item);});messageList.appendChild(refs);}

      messages.push({ role: 'assistant', content: result.body.answer });
      messages = messages.slice(-10);
      saveConversation();
      if (result.body.link) addProgramLink(result.body.link);
      if (result.body.action === 'advisor_form') addAdvisorForm(!root.classList.contains('is-open'));
      addQuickReplies(result.body.quickReplies || []);
    }).catch(function (error) {
      typing.remove();
      addMessage('assistant', error.message || 'The AI advisor is temporarily unavailable.', 'is-error');
      addAdvisorForm(!root.classList.contains('is-open'));
    }).finally(function () {
      setBusy(false);
      if (root.classList.contains('is-open')) input.focus();
    });
  }

  function buildWidget() {
    root = element('div', 'de-agent-root');
    root.innerHTML = ''
      + '<section id="de-agent-panel" class="de-agent-panel" role="region" aria-label="Edify Nuva advisor conversation" hidden inert>'
      + '<header class="de-agent-header"><span class="de-agent-avatar">EN</span><div class="de-agent-headcopy">'
      + '<div class="de-agent-title">Ask Edify Nuva</div><div class="de-agent-status">AI program advisor</div>'
      + '</div><button class="de-agent-handoff" type="button">Talk to an advisor</button><button class="de-agent-clear" type="button" title="Clear conversation from this browser">New chat</button><button class="de-agent-close" type="button" aria-label="Close advisor">×</button></header>'
      + '<div class="de-agent-messages" role="log" aria-live="polite" hidden></div>'
      + '</section><div class="de-agent-starters" aria-label="Suggested questions" hidden><div class="de-agent-intro"><p class="de-agent-intro-kicker">YOUR AI PROGRAM ADVISOR</p><h2 class="de-agent-intro-title">Let’s find your next step.</h2><p class="de-agent-intro-copy">Compare programs, explore career fit, or talk to our admissions team.</p></div></div>'
      + '<button class="de-agent-dismiss" type="button" aria-label="Minimise advisor" hidden>×</button><footer class="de-agent-composer">'
      + '<nav class="de-agent-contacts" aria-label="Contact Edify Nuva admissions"><button type="button" class="de-agent-contact de-agent-contact-call" aria-label="Open call options" aria-haspopup="dialog" aria-controls="de-call-options" aria-expanded="false" title="Call India or the US"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 2 .7 2.9a2 2 0 0 1-.4 2.1L8.1 10a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.9.6 2.9.7a2 2 0 0 1 1.6 1.9Z" stroke-linecap="round" stroke-linejoin="round"/></svg><span>Call</span></button><a class="de-agent-contact de-agent-contact-whatsapp" href="https://wa.me/919515175554" target="_blank" rel="noopener noreferrer" aria-label="WhatsApp Edify Nuva at +91 9515175554" title="WhatsApp +91 9515175554"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M21 11.5a9 9 0 0 1-13.2 8L3 21l1.5-4.8A9 9 0 1 1 21 11.5Z" stroke-linejoin="round"/><path d="M8.5 7.5c.4 4 2.1 5.8 6 7l1-1.6-2-.9-.8.8a7.4 7.4 0 0 1-2.5-2.5l.8-.8-.9-2Z" stroke-linecap="round" stroke-linejoin="round"/></svg><span>WhatsApp</span></a>'
      + '<button type="button" class="de-agent-contact de-agent-contact-email" aria-label="Compose an email to Edify Nuva" title="Email hello@edifynuva.com"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="3"/><path d="m4 7 8 6 8-6" stroke-linecap="round" stroke-linejoin="round"/></svg><span>Email</span></button>'
      + '<button type="button" class="de-agent-contact de-agent-contact-video" aria-label="Request a video consultation with an Edify Nuva advisor" title="Request a video consultation"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="2" y="5" width="13" height="14" rx="3"/><path d="m15 10 7-4v12l-7-4Z" stroke-linejoin="round"/></svg><span>Video</span></button></nav>'
      + '<div class="de-agent-dock-label">Ask Edify Nuva <span>AI program advisor</span></div><div class="de-agent-inputrow">'
      + '<button class="de-agent-launcher" type="button" aria-label="Open Edify Nuva Program Advisor" aria-controls="de-agent-panel" aria-expanded="false"><span class="de-agent-launcher-mark">EN</span></button>'
      + '<textarea class="de-agent-input" rows="1" maxlength="2000" placeholder="Ask anything…" aria-label="Message Edify Nuva AI" aria-controls="de-agent-panel"></textarea>'
      + '<button class="de-agent-voice de-agent-tool-button" type="button" aria-label="Voice dictation" aria-pressed="false" title="Voice dictation"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 10v2a7 7 0 0 0 14 0v-2M12 19v3m-4 0h8"/></svg></button>'
      + '<button class="de-agent-attach de-agent-tool-button" type="button" aria-label="Attach text notes" title="Attach text notes"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="m8 13 7-7a3 3 0 0 1 4 4l-9 9a5 5 0 0 1-7-7l9-9M7 14l8-8" stroke-linecap="round"/></svg></button>'
      + '<button class="de-agent-send" type="button" aria-label="Send message" disabled><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 20V4m-7 7 7-7 7 7" stroke-linecap="round" stroke-linejoin="round"/></svg></button></div>'
      + '<div class="de-agent-note-tray"></div><div class="de-agent-tools" hidden><button class="de-agent-tools-close" type="button" aria-label="Close input options">×</button><div class="de-agent-voice-options" hidden><h3>Voice dictation</h3><p>Your browser’s speech service transcribes your voice and may process audio online. Review the text before sending.</p><label>Language <select class="de-agent-voice-language"><option value="en-IN">English</option><option value="hi-IN">Hindi</option><option value="te-IN">Telugu</option></select></label><button class="de-agent-voice-start" type="button">Start dictation</button></div><div class="de-agent-note-options" hidden><h3>Attach text notes</h3><p>Add a .txt, .md or .csv note, up to 8 KB and 1,200 characters. Its text goes to OpenAI when you send an AI question, or to our team after a human handoff. Do not include sensitive details.</p><button class="de-agent-choose-note" type="button">Choose a text note</button><input class="de-agent-note-file" type="file" accept=".txt,.md,.csv,text/plain,text/markdown,text/csv" hidden></div></div>'
      + '<div class="de-agent-composer-notice" role="status" aria-live="polite"></div><div class="de-agent-disclosure">AI can make mistakes. History stays in this browser for up to seven days. <a href="/privacy.html">Privacy</a> · Fees and availability are confirmed by our team.</div></footer>';
    document.body.appendChild(root);
    messageList = root.querySelector('.de-agent-messages');
    input = root.querySelector('.de-agent-input');
    sendButton = root.querySelector('.de-agent-send');
    root.querySelectorAll('.de-agent-contact').forEach(function (link) { link.addEventListener('click', function () { trackWidget('widget_contact_click', link.classList.contains('de-agent-contact-call') ? 'call' : link.classList.contains('de-agent-contact-whatsapp') ? 'whatsapp' : link.classList.contains('de-agent-contact-email') ? 'email' : 'video'); }); });
    root.querySelector('.de-agent-contact-email').addEventListener('click', addEmailComposer);
    root.querySelector('.de-agent-contact-video').addEventListener('click', function () { addAdvisorForm(false, 'video'); });
    var launcher = root.querySelector('.de-agent-launcher');
    var close = root.querySelector('.de-agent-close');
    var pageSurface = document.querySelector('main, [role="main"]');
    var previousInert = false;
    var previousBlur = false;
    var suppressDockFocus = false;

    function toggle(open, focusInput) {
      if (open && mobileWidgetQuery.matches) return;
      var expiry = Number(storageGet('de_sales_agent_expires_at'));
      if (open && expiry && expiry <= Date.now()) resetConversation();
      var wasOpen = root.classList.contains('is-open');
      root.classList.toggle('is-open', open);
      launcher.setAttribute('aria-expanded', String(open));
      var hasConversation = root.classList.contains('has-conversation') || Boolean(humanToken);
      var showPanel = open && hasConversation;
      root.querySelector('.de-agent-panel').hidden = !showPanel;
      root.querySelector('.de-agent-panel').inert = !showPanel;
      root.querySelector('.de-agent-dismiss').hidden = !open;
      messageList.hidden = !hasConversation;
      root.querySelector('.de-agent-starters').hidden = !open || hasConversation;
      if (open && !wasOpen) {
        trackWidget('widget_open');
        if (pageSurface) { previousInert = pageSurface.inert; previousBlur = pageSurface.classList.contains('de-agent-page-blur'); pageSurface.inert = true; pageSurface.classList.add('de-agent-page-blur'); }
        root.setAttribute('role', 'region'); root.setAttribute('aria-label', 'Ask Edify Nuva');
      }
      if (!open && wasOpen) {
        if (pageSurface) { pageSurface.inert = previousInert; if (!previousBlur) pageSurface.classList.remove('de-agent-page-blur'); }
        root.removeAttribute('role'); root.removeAttribute('aria-label');
      }
      input.placeholder = open ? (humanToken ? 'Message…' : 'Ask anything…') : (messages.length || humanToken ? 'Continue conversation…' : 'Ask Edify Nuva…');
      sendButton.setAttribute('aria-label', open ? 'Send message' : 'Expand Ask Edify Nuva');
      sendButton.disabled = busy || (open && (input.disabled || !input.value.trim()));
      if (open && focusInput !== false) input.focus();
      if (!open) { stopVoice(); root.querySelector('.de-agent-tools').hidden = true; if (focusInput !== false) { suppressDockFocus = true; input.focus(); suppressDockFocus = false; } }
    }
    toggleWidget = toggle;
    function syncMobileWidget() {
      if (mobileWidgetQuery.matches) {
        toggle(false, false);
        if (root.contains(document.activeElement)) document.activeElement.blur();
      }
      root.inert = mobileWidgetQuery.matches;
    }
    syncMobileWidget();
    if (mobileWidgetQuery.addEventListener) mobileWidgetQuery.addEventListener('change', syncMobileWidget);
    else if (mobileWidgetQuery.addListener) mobileWidgetQuery.addListener(syncMobileWidget);
    launcher.addEventListener('click', function () { toggle(!root.classList.contains('is-open')); });
    close.addEventListener('click', function () { toggle(false); });
    root.querySelector('.de-agent-dismiss').addEventListener('click', function () { toggle(false); });
    function resetConversation() {
      if (busy) return;
      clearStoredConversation();
      stopVoice(); removeNote(); setComposerNotice('');
      messageList.replaceChildren();
      root.classList.remove('is-human');
      root.classList.remove('has-conversation');
      root.querySelector('.de-agent-title').textContent = 'Ask Edify Nuva';
      root.querySelector('.de-agent-status').textContent = 'AI program advisor';
      input.value = '';
      input.placeholder = 'Ask anything…';
      input.setAttribute('aria-label', 'Message Edify Nuva AI');
      root.querySelector('.de-agent-dock-label span').textContent = 'AI program advisor';
      setBusy(false);
      addMessage('assistant', 'The conversation has been cleared from this browser. How can I help?');
      if (!services.aiAdvisor || !services.enquiries) addContactLinks();
      if (!services.aiAdvisor && services.enquiries) addAdvisorForm();
      toggle(true);
      input.focus();
    }
    root.querySelector('.de-agent-clear').addEventListener('click', resetConversation);
    input.addEventListener('focus', function () { if (!suppressDockFocus && !root.classList.contains('is-open')) toggle(true, false); });
    input.addEventListener('click', function () { if (!root.classList.contains('is-open')) toggle(true, false); });
    input.addEventListener('input', function () { sendButton.disabled = busy || input.disabled || !input.value.trim(); input.style.height = 'auto'; input.style.height = Math.min(96, Math.max(44, input.scrollHeight)) + 'px'; });
    input.addEventListener('keydown', function (event) {
      if (event.key === 'Enter' && !event.shiftKey && !event.isComposing) { event.preventDefault(); if (!root.classList.contains('is-open')) toggle(true); else sendMessage(); }
    });
    sendButton.addEventListener('click', function () { if (!root.classList.contains('is-open')) toggle(true); else sendMessage(); });
    root.querySelector('.de-agent-handoff').addEventListener('click', addAdvisorForm);
    root.querySelector('.de-agent-tools-close').addEventListener('click', function () { root.querySelector('.de-agent-tools').hidden = true; input.focus(); });
    function showTool(kind) {
      toggle(true, false);
      var tools = root.querySelector('.de-agent-tools');
      tools.hidden = false;
      root.querySelector('.de-agent-voice-options').hidden = kind !== 'voice';
      root.querySelector('.de-agent-note-options').hidden = kind !== 'note';
      if (kind === 'voice' && !(window.SpeechRecognition || window.webkitSpeechRecognition)) setComposerNotice('Voice dictation is not supported in this browser. You can still type your question.', true);
      tools.querySelector(kind === 'voice' ? '.de-agent-voice-start' : '.de-agent-choose-note').focus();
    }
    root.querySelector('.de-agent-voice').addEventListener('click', function () { if (listening) { stopVoice(); setComposerNotice('Dictation stopped. Review your question before sending.'); } else showTool('voice'); });
    root.querySelector('.de-agent-attach').addEventListener('click', function () { showTool('note'); });
    root.querySelector('.de-agent-voice-start').addEventListener('click', startVoice);
    root.querySelector('.de-agent-choose-note').addEventListener('click', function () { root.querySelector('.de-agent-note-file').click(); });
    root.querySelector('.de-agent-note-file').addEventListener('change', function (event) { attachNote(event.target.files[0]); });
    document.addEventListener('pointerdown', function (event) { if (!root.contains(event.target) && root.classList.contains('is-open') && !listening) { root.querySelector('.de-agent-tools').hidden = true; if (!busy) toggle(false); } });
    document.addEventListener('visibilitychange', function () { if (document.hidden) stopVoice(); });
    window.addEventListener('pagehide', stopVoice);
    function updateViewport() {
      var viewport = window.visualViewport;
      var height = viewport ? viewport.height : window.innerHeight;
      root.style.setProperty('--de-agent-viewport', height + 'px');
      root.style.setProperty('--de-agent-viewport-top', (viewport ? viewport.offsetTop : 0) + 'px');
      root.style.setProperty('--de-agent-keyboard', Math.max(0, window.innerHeight - height - (viewport ? viewport.offsetTop : 0)) + 'px');
      root.style.setProperty('--de-agent-composer-height', root.querySelector('.de-agent-composer').offsetHeight + 'px');
    }
    updateViewport();
    window.addEventListener('resize', updateViewport);
    if (window.visualViewport) { window.visualViewport.addEventListener('resize', updateViewport); window.visualViewport.addEventListener('scroll', updateViewport); }
    if (window.ResizeObserver) new ResizeObserver(updateViewport).observe(root.querySelector('.de-agent-composer'));
    ['Help me choose a program', 'Explore AI programs', 'Talk to a human advisor'].forEach(function (label, index) {
      var starter = element('button', 'de-agent-starter', label); starter.type = 'button';
      starter.addEventListener('click', function () { trackWidget('widget_intent_select', index === 2 ? 'advisor' : index === 0 ? 'fit' : 'curriculum'); if (index === 2) addAdvisorForm(); else sendMessage(programQuestion(index === 0 ? 'fit' : 'curriculum')); });
      root.querySelector('.de-agent-starters').appendChild(starter);
    });
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && root.classList.contains('is-open')) toggle(false);

    });

    restoreConversation();
    if (messages.length) {
      root.classList.add('has-conversation');
      messages.forEach(function (message) { addMessage(message.role, message.content); });
    } else {
      addMessage('assistant', 'Hi! I’m Edify Nuva’s AI Program Advisor. I can help you compare programs, map a career path, or connect you with a human advisor.');
      addQuickReplies(['Help me choose a program', 'Explore AI programs', 'Talk to a human advisor']);
    }
    if (humanToken) setHumanMode(humanToken);
    input.placeholder = messages.length || humanToken ? 'Continue conversation…' : 'Ask Edify Nuva…';
    sendButton.setAttribute('aria-label', 'Expand Ask Edify Nuva');
    sendButton.disabled = false;
    fetch('/data/program-catalog.json').then(function (response) { if (!response.ok) throw new Error('Program context unavailable'); return response.json(); }).then(applyProgramContext).catch(function () { /* General guidance remains available if the catalog cannot load. */ });
    fetch('/api/availability').then(function (response) {
      if (!response.ok) throw new Error('Availability check failed');
      return response.json();
    }).then(function (availability) {
      services = availability;
      if (!services.aiAdvisor || !services.enquiries || !services.humanChat) {
        root.classList.add('has-conversation');
        if (!messages.length && !humanToken) messageList.replaceChildren();
        addMessage('assistant', 'Some online advisor services are temporarily unavailable. Our team can help by phone.');
        addContactLinks();
        if (!services.aiAdvisor && services.enquiries && !humanToken) addAdvisorForm(true);
        if (!services.humanChat) clearTimeout(humanPollTimer);
        setBusy(busy);
      }
    }).catch(function () { addContactLinks(); });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', buildWidget, { once: true });
  else buildWidget();
})();
