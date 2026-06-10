/*
  CRITERIA AI CHAT WIDGET — Local Q&A Version
  =============================================
  No API key, no server needed.
  All answers are handled locally with smart keyword matching.
  Just drop this file and add ONE line before </body>:
       <script src="ai-chat.js"></script>
*/

(function () {

  /* ============================================================
     STYLES  (same design as original)
  ============================================================ */
  const css = `
    #crit-bubble {
      position: fixed;
      bottom: 28px;
      right: 28px;
      z-index: 99999;
      font-family: 'DM Sans', 'Segoe UI', sans-serif;
    }

    #crit-toggle {
      width: 58px; height: 58px;
      border-radius: 50%;
      background: #f0a500;
      border: none; cursor: pointer;
      display: flex; align-items: center; justify-content: center;
      box-shadow: 0 6px 24px rgba(240,165,0,0.45);
      transition: transform 0.2s ease, box-shadow 0.2s ease;
      margin-left: auto; position: relative;
    }
    #crit-toggle:hover {
      transform: scale(1.08);
      box-shadow: 0 8px 32px rgba(240,165,0,0.55);
    }
    #crit-toggle svg { width: 26px; height: 26px; fill: #000; transition: opacity 0.2s; }
    #crit-toggle .crit-icon-chat  { display: block; }
    #crit-toggle .crit-icon-close { display: none;  }
    #crit-bubble.open #crit-toggle .crit-icon-chat  { display: none;  }
    #crit-bubble.open #crit-toggle .crit-icon-close { display: block; }

    #crit-unread {
      position: absolute; top: -2px; right: -2px;
      width: 18px; height: 18px;
      background: #ef4444; color: #fff;
      font-size: 10px; font-weight: 700;
      border-radius: 50%;
      display: none; align-items: center; justify-content: center;
      border: 2px solid #080808;
    }

    #crit-window {
      position: absolute;
      bottom: 72px; right: 0;
      width: 360px; max-height: 520px;
      background: #111111;
      border: 1px solid rgba(255,255,255,0.1);
      border-radius: 20px;
      overflow: hidden;
      display: flex; flex-direction: column;
      box-shadow: 0 24px 80px rgba(0,0,0,0.6);
      transform: scale(0.92) translateY(12px);
      transform-origin: bottom right;
      opacity: 0; pointer-events: none;
      transition: transform 0.25s cubic-bezier(0.25,0.46,0.45,0.94), opacity 0.25s ease;
    }
    #crit-bubble.open #crit-window {
      transform: scale(1) translateY(0);
      opacity: 1; pointer-events: all;
    }

    #crit-header {
      padding: 14px 16px;
      background: #161616;
      border-bottom: 1px solid rgba(255,255,255,0.07);
      display: flex; align-items: center; gap: 10px;
      flex-shrink: 0;
    }
    .crit-avatar {
      width: 36px; height: 36px; border-radius: 50%;
      background: rgba(240,165,0,0.15);
      border: 1.5px solid rgba(240,165,0,0.4);
      display: flex; align-items: center; justify-content: center;
      font-family: 'Syne','DM Sans',sans-serif;
      font-weight: 800; font-size: 13px; color: #f0a500;
      flex-shrink: 0;
    }
    .crit-header-text { flex: 1; min-width: 0; }
    .crit-header-actions {
      display: flex; gap: 8px; align-items: center;
      flex-shrink: 0;
    }
    #crit-clear {
      padding: 6px 10px;
      border: 1px solid rgba(255,255,255,0.12);
      background: transparent;
      color: #f5f5f5;
      border-radius: 10px;
      font-size: 11px;
      cursor: pointer;
      transition: background 0.2s ease, border-color 0.2s ease;
    }
    #crit-clear:hover {
      background: rgba(255,255,255,0.06);
      border-color: rgba(240,165,0,0.35);
    }
    .crit-header-name {
      font-family: 'Syne','DM Sans',sans-serif;
      font-weight: 700; font-size: 13px; color: #f5f5f5;
    }
    .crit-header-sub {
      font-size: 11px; color: #22c55e;
      display: flex; align-items: center; gap: 4px; margin-top: 1px;
    }
    .crit-online-dot {
      width: 6px; height: 6px; border-radius: 50%;
      background: #22c55e; flex-shrink: 0;
    }

    #crit-messages {
      flex: 1; overflow-y: auto;
      padding: 14px 14px 8px;
      display: flex; flex-direction: column; gap: 10px;
      scroll-behavior: smooth;
      scrollbar-width: thin;
      scrollbar-color: rgba(240,165,0,0.35) transparent;
    }
    #crit-messages::-webkit-scrollbar { width: 8px; }
    #crit-messages::-webkit-scrollbar-track { background: rgba(255,255,255,0.04); border-radius: 999px; }
    #crit-messages::-webkit-scrollbar-thumb {
      background: rgba(240,165,0,0.35);
      border-radius: 999px;
      border: 2px solid rgba(255,255,255,0.08);
    }
    #crit-messages::-webkit-scrollbar-thumb:hover {
      background: rgba(240,165,0,0.55);
    }

    .crit-msg {
      max-width: 86%;
      padding: 9px 13px; border-radius: 14px;
      font-size: 13.5px; line-height: 1.55;
      word-break: break-word;
      animation: crit-pop 0.2s ease;
    }
    @keyframes crit-pop {
      from { opacity:0; transform:translateY(6px); }
      to   { opacity:1; transform:translateY(0); }
    }
    .crit-msg.bot {
      background: rgba(255,255,255,0.06);
      border: 1px solid rgba(255,255,255,0.07);
      color: #e5e5e5; align-self: flex-start;
      border-bottom-left-radius: 4px;
    }
    .crit-msg.user {
      background: rgba(240,165,0,0.15);
      border: 1px solid rgba(240,165,0,0.25);
      color: #f5f5f5; align-self: flex-end;
      border-bottom-right-radius: 4px;
    }
    .crit-msg.bot a { color: #f0a500; text-decoration: underline; }
    .crit-msg.error {
      background: rgba(239,68,68,0.08);
      border-color: rgba(239,68,68,0.2);
      color: #fca5a5;
    }

    .crit-typing {
      display: flex; align-items: center; gap: 4px;
      padding: 10px 14px;
      background: rgba(255,255,255,0.06);
      border: 1px solid rgba(255,255,255,0.07);
      border-radius: 14px; border-bottom-left-radius: 4px;
      align-self: flex-start; width: fit-content;
    }
    .crit-typing span {
      width: 6px; height: 6px; border-radius: 50%;
      background: rgba(255,255,255,0.35);
      animation: crit-bounce 1.3s ease-in-out infinite;
    }
    .crit-typing span:nth-child(2) { animation-delay: .18s; }
    .crit-typing span:nth-child(3) { animation-delay: .36s; }
    @keyframes crit-bounce {
      0%,60%,100% { transform:translateY(0); opacity:.4; }
      30%          { transform:translateY(-5px); opacity:1; }
    }

    .crit-quick-wrap {
      padding: 6px 12px;
      display: block;
      overflow-x: auto;
      white-space: nowrap;
      gap: 8px;
      flex-shrink: 0;
      -webkit-overflow-scrolling: touch;
      scrollbar-width: thin;
      scrollbar-color: rgba(240,165,0,0.35) transparent;
    }
    .crit-quick-wrap::-webkit-scrollbar { height: 8px; }
    .crit-quick-wrap::-webkit-scrollbar-track { background: transparent; }
    .crit-quick-wrap::-webkit-scrollbar-thumb {
      background: rgba(240,165,0,0.35);
      border-radius: 999px;
    }
    .crit-quick-wrap::-webkit-scrollbar-thumb:hover {
      background: rgba(240,165,0,0.55);
    }
    .crit-quick {
      display: inline-block;
      background: rgba(240,165,0,0.08);
      border: 1px solid rgba(240,165,0,0.22);
      color: #f0a500; border-radius: 100px;
      padding: 6px 12px; font-size: 12px;
      font-family: 'Syne','DM Sans',sans-serif;
      font-weight: 600; cursor: pointer;
      transition: background 0.2s ease; margin-right: 8px;
    }
    .crit-quick-wrap.dragging { cursor: grabbing; cursor: -webkit-grabbing; }
    .crit-quick:hover { background: rgba(240,165,0,0.16); }

    #crit-input-row {
      padding: 10px 12px 12px;
      display: flex; gap: 8px; align-items: flex-end;
      background: #161616;
      border-top: 1px solid rgba(255,255,255,0.07);
      flex-shrink: 0;
    }
    #crit-input {
      flex: 1;
      background: rgba(255,255,255,0.05);
      border: 1px solid rgba(255,255,255,0.1);
      border-radius: 10px; padding: 9px 12px;
      color: #f5f5f5;
      font-family: 'DM Sans',sans-serif; font-size: 13.5px;
      outline: none; resize: none;
      min-height: 38px; max-height: 100px; line-height: 1.45;
      transition: border-color 0.2s ease;
    }
    #crit-input:focus { border-color: rgba(240,165,0,0.4); }
    #crit-input::placeholder { color: rgba(255,255,255,0.25); }

    #crit-send {
      width: 38px; height: 38px; border-radius: 10px;
      background: #f0a500; border: none; cursor: pointer;
      display: flex; align-items: center; justify-content: center;
      flex-shrink: 0;
      transition: background 0.2s ease, transform 0.15s ease;
    }
    #crit-send:hover:not(:disabled) { background: #ffc030; transform: scale(1.06); }
    #crit-send:disabled { opacity: 0.45; cursor: not-allowed; transform: none; }
    #crit-send svg { width: 16px; height: 16px; fill: #000; }

    #crit-footer {
      text-align: center; font-size: 10.5px;
      color: rgba(255,255,255,0.2);
      padding: 0 0 8px;
      background: #161616; flex-shrink: 0;
    }

    @media (max-width: 480px) {
      #crit-bubble { bottom: 16px; right: 16px; }
      #crit-window {
        width: calc(100vw - 32px); bottom: 68px; right: 0;
        max-height: 70vh;
      }

    }
  `;

  /* ============================================================
     QUICK REPLY CHIPS
  ============================================================ */
  const QUICK_REPLIES = [
    "What services do you offer?",
    "How does the preview work?",
    "What are your prices?",
    "How do I start a project?",
    "How long does it take?",
    "What is CRITERIA?",
    "How do I pay?",
  ];

  /* ============================================================
     LOCAL Q&A DATABASE
     Each entry: { keywords: [...], answer: "..." }
     The bot picks the entry with the most keyword matches.
  ============================================================ */
  const QA = [

    /* --- GREETINGS & SMALL TALK --- */
    {
      keywords: ["hi", "hello", "hey", "hiya", "howdy", "sup", "what's up", "whats up", "good morning", "good evening", "good afternoon", "greetings"],
      answer: "👋 Hey there! I'm CRIT, the assistant for CRITERIA studio.\n\nI can help you with our services, pricing, how we work, or getting your project started. What's on your mind?"
    },
    {
      keywords: ["how are you", "how r u", "you okay", "you good", "hows it going", "how's it going"],
      answer: "Doing great, thanks for asking! 😊 Ready to help you out.\n\nWhat can I do for you today — got a project in mind?"
    },
    {
      keywords: ["thanks", "thank you", "thank u", "thx", "ty", "appreciate"],
      answer: "You're welcome! 🙌 Anything else I can help with? Feel free to ask anytime."
    },
    {
      keywords: ["bye", "goodbye", "see you", "later", "cya", "take care"],
      answer: "Take care! 👋 Come back whenever you're ready to start your project. We'd love to work with you!"
    },
    {
      keywords: ["ok", "okay", "alright", "got it", "sure", "cool", "nice"],
      answer: "Great! 😊 Let me know if you have any more questions or want to kick off a project."
    },

    /* --- ABOUT CRITERIA --- */
    {
      keywords: ["what is criteria", "about criteria", "about studio", "tell me about", "who are you", "what do you do", "what is this", "about you", "your company", "your studio"],
      answer: "**CRITERIA** is a premium creative studio based in India. 🎨\n\nOur tagline says it best — *\"We create work worth keeping.\"*\n\nWe build graphics, logos, websites, videos, and UI designs for brands and creators. What makes us different is our **preview-first model** — you see a watermarked version of your work *before* paying a single rupee. No risk, no blind orders."
    },
    {
      keywords: ["vision", "mission", "goal", "stand for", "philosophy", "believe", "values", "what criteria stands for", "what you stand for"],
      answer: "CRITERIA stands for one thing — **work worth keeping.**\n\nWe believe clients shouldn't pay for something they haven't seen. So we always show you a preview first. Our mission is to make premium creative work accessible, transparent, and risk-free for every client."
    },
    {
      keywords: ["plan", "future", "upcoming", "roadmap", "next", "expanding", "plans"],
      answer: "CRITERIA is always growing! 🚀\n\nRight now we're focused on delivering top-quality creative work across graphics, branding, web, and video. We plan to keep expanding our services and team while staying true to our preview-first model.\n\nGot a specific question? Email us at mhpk2010@gmail.com."
    },
    {
      keywords: ["based", "location", "where", "india", "country", "city"],
      answer: "CRITERIA is based in **India** 🇮🇳 but we work with clients worldwide!\n\nInternational clients are welcome. We handle payments in your preferred currency and communicate in English."
    },
    {
      keywords: ["tagline", "slogan", "motto", "quote"],
      answer: "Our tagline is — **\"We create work worth keeping.\"** ✨\n\nIt captures exactly what we're about: creative work that actually lasts, that you'll want to hold onto."
    },

    /* --- SERVICES --- */
    {
      keywords: ["service", "services", "offer", "what can you make", "what do you make", "what can you do", "what you offer"],
      answer: "Here's what CRITERIA offers:\n\n🎨 **Poster & Graphics** — ₹80–₹500\n🔤 **Logo & Branding** — ₹100–₹2,500\n🖼 **Thumbnails** — ₹80–₹500\n🌐 **Websites** — ₹5,000–₹20,000\n🎬 **Video Editing** — ₹200–₹3,000\n📱 **UI / Presentations** — ₹200–₹2,500\n\nAll services include a free watermarked preview before you pay. Want details on any specific one?"
    },
    {
      keywords: ["poster", "graphic", "social post", "event poster", "flyer", "banner", "brand creative"],
      answer: "**Poster & Graphics** — ₹80 to ₹500 🎨\n\nThis covers social media posts, event posters, promotional banners, and brand creatives.\n\nYou get a **watermarked preview first** — approve it, then pay. Turnaround is usually **24–48 hours**."
    },
    {
      keywords: ["logo", "branding", "brand", "identity", "wordmark", "icon", "color palette", "brand identity"],
      answer: "**Logo & Branding** — ₹100 to ₹2,500 🔤\n\nWe do full identity systems, wordmarks, icons, and color palettes.\n\nYou get a **concept preview first** before paying anything. Up to 2 free revisions included."
    },
    {
      keywords: ["thumbnail", "youtube thumbnail", "podcast cover", "content artwork", "yt thumbnail"],
      answer: "**Thumbnails** — ₹80 to ₹500 🖼\n\nYouTube thumbnails, podcast covers, and content artwork — all with a watermarked preview shown first.\n\nFast turnaround: typically **24–48 hours**."
    },
    {
      keywords: ["website", "web", "landing page", "portfolio site", "business site", "webpage"],
      answer: "**Websites** — ₹5,000 to ₹20,000 🌐\n\nWe build landing pages, portfolios, and business sites.\n\nYou get a **live preview link** before paying. Turnaround is **3–7 days** depending on complexity."
    },
    {
      keywords: ["video", "video editing", "reel", "reels", "youtube video", "short form", "short video", "editing"],
      answer: "**Video Editing** — ₹200 to ₹3,000 🎬\n\nReels, YouTube videos, and short-form content editing.\n\nWe send a **watermarked blurred preview** first so you can check the cuts and style before paying."
    },
    {
      keywords: ["ui", "presentation", "mockup", "pitch deck", "slide", "app design", "ui design"],
      answer: "**UI / Presentations** — ₹200 to ₹2,500 📱\n\nApp mockups, pitch decks, and slide design.\n\nYou get a **live preview** before any payment. Clean, professional work."
    },

    /* --- PRICING --- */
    {
      keywords: ["price", "pricing", "cost", "how much", "rate", "rates", "rupee", "inr", "charges", "fee", "fees", "affordable", "cheap", "expensive"],
      answer: "Here's a quick pricing overview (in ₹):\n\n🎨 Posters & Graphics — ₹80–₹500\n🔤 Logo & Branding — ₹100–₹2,500\n🖼 Thumbnails — ₹80–₹500\n🌐 Websites — ₹5,000–₹20,000\n🎬 Video Editing — ₹200–₹3,000\n📱 UI / Presentations — ₹200–₹2,500\n\nAll prices vary based on complexity. **You only pay after you've approved your preview.**"
    },
    {
      keywords: ["international", "dollar", "usd", "euro", "currency", "foreign", "outside india", "global", "worldwide"],
      answer: "Absolutely, we work with international clients! 🌍\n\nPricing can be quoted in your preferred currency on request. Payments via bank transfer or card.\n\nJust mention you're an international client when submitting your project."
    },
    {
      keywords: ["hidden fee", "hidden cost", "extra charge", "surprise", "additional cost"],
      answer: "**No hidden fees at CRITERIA.** 👌\n\nThe price you agree to is what you pay. No surprise charges after delivery. What you see in the quote is the final amount."
    },

    /* --- PREVIEW MODEL --- */
    {
      keywords: ["preview", "watermark", "watermarked", "see before", "before paying", "how does preview", "demo", "sample"],
      answer: "The CRITERIA preview model is our biggest advantage:\n\n1️⃣ You submit your project\n2️⃣ We build your work and send a **watermarked/demo preview** — for FREE\n3️⃣ You review it and request changes if needed (up to 2 free revisions)\n4️⃣ Once you're happy, you pay → and instantly get the clean final files\n\nYou never pay for something you haven't already approved. 🙌"
    },
    {
      keywords: ["revision", "revisions", "changes", "edit", "modify", "update", "redo"],
      answer: "You get **up to 2 free revisions** before payment. 🔄\n\nNot happy with the preview? Request changes — no extra cost on the first two rounds. Once you approve and pay, the final files are delivered right away."
    },

    /* --- HOW IT WORKS / PROCESS --- */
    {
      keywords: ["how it works", "process", "steps", "how does it work", "how to order", "procedure", "workflow"],
      answer: "Here's how CRITERIA works — 4 simple steps:\n\n**1.** Submit your project (fill out the form on the website)\n**2.** We build a free watermarked preview\n**3.** You approve or request changes (2 free revisions)\n**4.** Pay → get your final files instantly\n\nThat's it. No upfront payment, no blind orders. 💪"
    },
    {
      keywords: ["start", "get started", "begin", "how to start", "submit", "order", "request", "create project", "new project"],
      answer: "Getting started is easy and free:\n\n👉 Visit the website and click **\"Start a Project\"** or **\"Get Started\"**\n\nYou'll need to:\n1. Create a free account\n2. Fill out a 5-step project form:\n   → Name → Service Type → Description + files → Budget & Deadline → Review & Submit\n\nNo payment needed upfront — you only pay after seeing your preview!"
    },
    {
      keywords: ["account", "sign up", "register", "login", "create account"],
      answer: "You'll need a **free account** to submit a project. 🔐\n\nJust click \"Get Started\" on the website, register quickly, and you're in. No payment info needed to sign up."
    },

    /* --- TURNAROUND / TIMELINE --- */
    {
      keywords: ["how long", "time", "turnaround", "deadline", "when", "delivery", "days", "hours", "fast", "quick", "speed"],
      answer: "Here's our typical turnaround:\n\n⚡ **Graphics / Thumbnails / Logos** — 24–48 hours\n🎬 **Video Editing** — 1–3 days\n📱 **UI / Presentations** — 1–3 days\n🌐 **Websites** — 3–7 days\n\nMinimum deadline for any project is **3 days from submission**.\n\nNeed it faster? Mention your deadline in the project form and we'll see what we can do."
    },
    {
      keywords: ["minimum deadline", "minimum", "earliest", "soonest", "rush"],
      answer: "The minimum deadline for any project is **3 days from submission**.\n\nIf you have a tight deadline, mention it clearly in the project form and we'll do our best to accommodate."
    },

    /* --- PAYMENT --- */
    {
      keywords: ["payment", "pay", "how to pay", "payment method", "upi", "razorpay", "bank transfer", "card", "online payment"],
      answer: "We accept multiple payment methods:\n\n💸 **UPI** (India)\n💳 **Razorpay**\n🏦 **Bank Transfer**\n🌍 **International Card** (for global clients)\n\nRemember — you **only pay after** you've seen and approved your preview. No upfront payments."
    },
    {
      keywords: ["refund", "money back", "return", "cancel", "cancellation"],
      answer: "Since you review and approve the work **before** paying, we don't offer refunds after final files are delivered.\n\nYou've already seen it and said yes — that's the whole point of the preview model. No surprises, no disputes. 👍"
    },

    /* --- RIGHTS & OWNERSHIP --- */
    {
      keywords: ["rights", "ownership", "own", "copyright", "my work", "intellectual property", "license"],
      answer: "Once you pay, **you own full rights** to the work. ✅\n\nIt's yours — use it however you want. CRITERIA may feature completed work in our portfolio, but you can **opt out** of that at any time."
    },
    {
      keywords: ["portfolio", "showcase", "feature", "opt out"],
      answer: "We may showcase completed work in our portfolio to show what we do.\n\nBut if you'd prefer to keep your project private, just let us know — you can **opt out** and we won't display it. Your privacy is respected."
    },

    /* --- POLICIES --- */
    {
      keywords: ["policy", "policies", "terms", "rules", "guidelines", "restriction", "not allowed", "illegal", "explicit", "hateful"],
      answer: "A few things we don't do:\n\n🚫 No illegal content\n🚫 No explicit/adult content\n🚫 No hateful or discriminatory content\n🚫 No content that violates intellectual property rights\n\nEverything else? Let's talk. We're here to help you create great work."
    },

    /* --- CONTACT --- */
    {
      keywords: ["contact", "email", "reach", "support", "help", "talk to someone", "human", "team", "reach out"],
      answer: "Need to reach the team directly?\n\n📧 **mhpk2010@gmail.com**\n\nFor project questions, just submit the project form on the website and the team will get back to you. For anything else, that email is your best bet!"
    },
    

  // ═══════════════════════════════════
  //  GREETINGS & SMALL TALK
  // ═══════════════════════════════════
  {
    keywords: ["hi", "hello", "hey", "hiya", "howdy", "sup", "what's up", "whats up",
               "good morning", "good evening", "good afternoon", "greetings", "yo", "helo",
               "hii", "heya", "wassup", "wazzup"],
    answer: "👋 Hey there! I'm **CRIT**, the assistant for CRITERIA studio.\n\nI can help you with services, pricing, how we work, or getting your project started. What's on your mind?"
  },
  {
    keywords: ["how are you", "how r u", "you okay", "you good", "hows it going", "how's it going",
               "how are u", "u okay", "you alright", "how ya doing"],
    answer: "Doing great, thanks for asking! 😊 Ready to help you out.\n\nGot a project in mind or just exploring?"
  },
  {
    keywords: ["thanks", "thank you", "thank u", "thx", "ty", "appreciate", "thnks", "thankyou",
               "thankx", "thnx", "tysm", "ty so much"],
    answer: "You're welcome! 🙌 Anything else I can help with? Feel free to ask anytime."
  },
  {
    keywords: ["bye", "goodbye", "see you", "later", "cya", "take care", "ttyl", "see ya",
               "goodbye", "adios", "au revoir"],
    answer: "Take care! 👋 Come back whenever you're ready to start your project. We'd love to work with you!"
  },
  {
    keywords: ["ok", "okay", "alright", "got it", "sure", "cool", "nice", "gotcha", "understood",
               "makes sense", "i see", "noted"],
    answer: "Great! 😊 Let me know if you have any more questions or want to kick off a project."
  },
  {
    keywords: ["who are you", "what are you", "you a bot", "are you ai", "are you a robot",
               "are you human", "are you real", "am i talking to", "chatbot", "bot"],
    answer: "I'm **CRIT** 🤖 — CRITERIA's AI assistant!\n\nI know everything about the studio: services, pricing, process, policies. I'm not human, but I'm pretty good at helping out. What do you need?"
  },
  {
    keywords: ["your name", "what's your name", "whats your name", "what do i call you"],
    answer: "I'm **CRIT** — short for CRITERIA! 🎨\n\nYour go-to assistant for anything about the studio. What can I help you with?"
  },
  {
    keywords: ["lol", "haha", "lmao", "funny", "joke", "hehe", "xd"],
    answer: "😄 Ha! Glad you're in a good mood. Now, want to channel that energy into a killer project? Let's make something great!"
  },
  {
    keywords: ["help", "i need help", "can you help", "assistance", "assist me", "need help"],
    answer: "Of course! I'm here to help. 🙌\n\nHere's what I can answer:\n- Services & pricing\n- How the preview model works\n- Turnaround times\n- Payment methods\n- How to start a project\n\nWhat would you like to know?"
  },
  {
    keywords: ["what can you do", "what can you answer", "what do you know", "capabilities"],
    answer: "I can help you with everything about CRITERIA:\n\n✅ Services & pricing\n✅ How the preview-first model works\n✅ Turnaround times\n✅ Payment & refund policy\n✅ How to start a project\n✅ Rights & ownership\n✅ International clients\n\nJust ask away!"
  },
  {
    keywords: ["interesting", "wow", "amazing", "awesome", "great", "love it", "sounds good",
               "perfect", "brilliant", "fantastic", "wonderful", "sick", "fire", "lit"],
    answer: "Glad you think so! 🔥 Ready to create something amazing together?\n\nHit **\"Start a Project\"** on the website — it's free to submit and see your preview!"
  },
  {
    keywords: ["you're great", "you're helpful", "ur helpful", "good bot", "nice bot",
               "you're good", "well done", "good job"],
    answer: "That means a lot! 😊 I'll pass the good vibes to the team.\n\nAnything else I can help you with?"
  },
  {
    keywords: ["are you free", "is this free", "do i pay to chat", "chat cost", "chat free"],
    answer: "Yes! Chatting with me is completely free. 😄\n\nAnd submitting a project + seeing the preview is also free. You only pay when you approve the work!"
  },
  {
    keywords: ["bored", "just browsing", "nothing", "just looking", "exploring", "checking out"],
    answer: "No worries — take your time! 😊\n\nFeel free to explore. When something catches your eye, just ask and I'll tell you everything about it."
  },
  {
    keywords: ["not sure", "i don't know", "unsure", "confused", "lost", "don't understand",
               "what do you mean", "explain", "clarify"],
    answer: "No worries, I'm here to help clear things up! 😊\n\nCould you tell me a bit more about what you're trying to figure out? Or feel free to ask about any specific service, pricing, or how we work."
  },
  {
    keywords: ["can i ask", "quick question", "one question", "i have a question", "question"],
    answer: "Of course — ask away! 🙌 That's exactly what I'm here for."
  },
  {
    keywords: ["morning", "afternoon", "evening", "night", "good night", "goodnight"],
    answer: "Hey! 👋 Hope your day is going well.\n\nGot a creative project in mind? I'm ready to help whenever you are!"
  },


  // ═══════════════════════════════════
  //  ABOUT CRITERIA
  // ═══════════════════════════════════
  {
    keywords: ["what is criteria", "about criteria", "about studio", "tell me about",
               "who are you", "what do you do", "what is this", "about you", "your company",
               "your studio", "criterla", "critera", "critria", "criteira"],
    answer: "**CRITERIA** is a premium creative studio based in India. 🎨\n\nOur tagline: *\"We create work worth keeping.\"*\n\nWe build graphics, logos, websites, videos, and UI designs. What makes us different is our **preview-first model** — you see your work *before* paying a single rupee. No risk, no blind orders."
  },
  {
    keywords: ["vision", "mission", "goal", "stand for", "philosophy", "believe", "values"],
    answer: "CRITERIA stands for one thing — **work worth keeping.**\n\nWe believe clients shouldn't pay for something they haven't seen. Our mission: make premium creative work accessible, transparent, and risk-free."
  },
  {
    keywords: ["based", "location", "where are you", "india", "country", "city", "office"],
    answer: "CRITERIA is based in **India** 🇮🇳 — but we work with clients worldwide!\n\nInternational clients are welcome. We handle payments in your preferred currency and communicate in English."
  },
  {
    keywords: ["tagline", "slogan", "motto", "quote", "phrase"],
    answer: "Our tagline is — **\"We create work worth keeping.\"** ✨\n\nIt says exactly what we're about: creative work that lasts, that you'll want to hold onto forever."
  },
  {
    keywords: ["how long have you been", "when did criteria start", "how old is criteria",
               "founded", "established", "since when", "history"],
    answer: "CRITERIA is a growing studio pushing the boundaries of what creative work should look like. 🚀\n\nFor specific founding details, feel free to reach out at **mhpk2010@gmail.com**."
  },
  {
    keywords: ["team", "how many people", "staff", "employees", "designers", "who works",
               "your team"],
    answer: "CRITERIA is a focused creative team dedicated to quality output. 💪\n\nFor team-specific info, email us at **mhpk2010@gmail.com**."
  },
  {
    keywords: ["awards", "recognition", "achievements", "featured", "portfolio samples",
               "examples", "past work", "previous work"],
    answer: "You can see samples of our work on the CRITERIA website portfolio section! 🏆\n\nWant something specific? Submit a project and we'll show you what we can do for YOUR brief."
  },
  {
    keywords: ["social media", "instagram", "facebook", "twitter", "linkedin", "follow",
               "social", "handle"],
    answer: "Check out CRITERIA's social pages for portfolio updates and creative work!\n\nFor direct links, visit our website or email **mhpk2010@gmail.com**. 📲"
  },
  {
    keywords: ["premium", "high quality", "professional quality", "quality of work",
               "is the quality good", "good quality", "are you good"],
    answer: "CRITERIA is a **premium** studio — quality is our foundation. 🏆\n\nEvery deliverable goes through our internal review before you even see it. And since you approve via preview before paying, you're always in control of what you get."
  },
  {
    keywords: ["criteria meaning", "why the name criteria", "what does criteria mean",
               "name meaning", "why criteria"],
    answer: "**CRITERIA** — because great creative work should meet a standard. A bar. A benchmark. ✅\n\nThe name reflects our commitment to quality that actually measures up — work worth keeping."
  },
  {
    keywords: ["new here", "first time", "never used before", "first time using",
               "just joined", "just signed up"],
    answer: "Welcome! 🎉 You're in the right place.\n\nHere's the short version: CRITERIA makes premium creative work — graphics, logos, websites, videos, and more. You see a **free preview before paying**. Zero risk.\n\nWant to jump in? Click **\"Start a Project\"** on the website!"
  },


  // ═══════════════════════════════════
  //  SERVICES
  // ═══════════════════════════════════
  {
    keywords: ["service", "services", "offer", "what can you make", "what do you make",
               "what can you do", "what you offer", "what do you offer", "list of services"],
    answer: "Here's everything CRITERIA offers:\n\n🎨 **Poster & Graphics** — ₹80–₹500\n🔤 **Logo & Branding** — ₹100–₹2,500\n🖼 **Thumbnails** — ₹80–₹500\n🌐 **Websites** — ₹5,000–₹20,000\n🎬 **Video Editing** — ₹200–₹3,000\n📱 **UI / Presentations** — ₹200–₹2,500\n\nAll include a free preview before you pay. Ask about any specific service!"
  },
  {
    keywords: ["poster", "graphic", "social post", "event poster", "flyer", "banner",
               "brand creative", "social media post", "instagram post", "creative"],
    answer: "**Poster & Graphics** — ₹80 to ₹500 🎨\n\nCovers social media posts, event posters, promotional banners, and brand creatives.\n\n✅ Watermarked preview first\n✅ 24–48 hour turnaround\n✅ 2 free revisions before payment"
  },
  {
    keywords: ["logo", "branding", "brand", "identity", "wordmark", "icon", "color palette",
               "brand identity", "brand kit", "brand design", "lgo", "logoo"],
    answer: "**Logo & Branding** — ₹100 to ₹2,500 🔤\n\nFull identity systems, wordmarks, icons, and color palettes.\n\n✅ Concept preview before paying\n✅ Up to 2 free revisions\n✅ You own full rights after payment"
  },
  {
    keywords: ["thumbnail", "youtube thumbnail", "podcast cover", "content artwork",
               "yt thumbnail", "thumbanil", "thumnail", "thumbnai"],
    answer: "**Thumbnails** — ₹80 to ₹500 🖼\n\nYouTube thumbnails, podcast covers, and content artwork.\n\n✅ Watermarked preview first\n✅ 24–48 hour turnaround\n✅ Designed to maximize clicks"
  },
  {
    keywords: ["website", "web", "landing page", "portfolio site", "business site",
               "webpage", "websit", "webiste", "wedsite", "web design"],
    answer: "**Websites** — ₹5,000 to ₹20,000 🌐\n\nLanding pages, portfolios, and business sites.\n\n✅ Live preview link before paying\n✅ 3–7 day turnaround\n✅ Mobile-responsive design"
  },
  {
    keywords: ["video", "video editing", "reel", "reels", "youtube video", "short form",
               "short video", "editing", "vidoe", "vedio", "video edit"],
    answer: "**Video Editing** — ₹200 to ₹3,000 🎬\n\nReels, YouTube videos, and short-form content.\n\n✅ Watermarked blurred preview first\n✅ Check cuts and style before paying\n✅ Fast turnaround"
  },
  {
    keywords: ["ui", "presentation", "mockup", "pitch deck", "slide", "app design",
               "ui design", "ux", "app mockup", "ppt", "powerpoint", "deck"],
    answer: "**UI / Presentations** — ₹200 to ₹2,500 📱\n\nApp mockups, pitch decks, and slide design.\n\n✅ Live preview before payment\n✅ Clean, professional output\n✅ Presentation-ready files"
  },
  {
    keywords: ["can you do", "do you do", "can you make", "can you create", "do you make",
               "do you create", "can criteria", "does criteria"],
    answer: "We cover a wide range! Here's what we build:\n\n🎨 Posters & Graphics\n🔤 Logos & Branding\n🖼 Thumbnails\n🌐 Websites\n🎬 Video Editing\n📱 UI / Presentations\n\nNot sure if your project fits? Email **mhpk2010@gmail.com** and we'll let you know!"
  },
  {
    keywords: ["custom", "custom order", "special request", "unique", "something different",
               "not listed", "other service"],
    answer: "We love unique briefs! 💡\n\nIf your project doesn't fit neatly into our listed services, email us at **mhpk2010@gmail.com** and describe what you need. We'll figure out if we can help."
  },
  {
    keywords: ["difference", "which service", "which one", "what should i choose",
               "recommend", "best service", "right service for me"],
    answer: "Here's a quick guide:\n\n- **Need a visual?** → Poster & Graphics or Thumbnails\n- **Building a brand?** → Logo & Branding\n- **Need online presence?** → Website\n- **Creating content?** → Video Editing or Thumbnails\n- **Presenting ideas?** → UI / Presentations\n\nStill unsure? Just submit a project and describe what you're after — we'll guide you!"
  },
  {
    keywords: ["business card", "visiting card", "card design", "name card"],
    answer: "Business cards fall under our **Poster & Graphics** service — ₹80 to ₹500. 🎨\n\nMention 'business card' in your project description and we'll design something sharp and professional with a preview before you pay!"
  },
  {
    keywords: ["menu design", "restaurant menu", "food menu", "cafe menu"],
    answer: "Menu design falls under **Poster & Graphics** — ₹80 to ₹500. 🍽️\n\nJust include your items, brand style, and any references in the project form. Preview before you pay, as always!"
  },
  {
    keywords: ["t-shirt design", "tshirt", "t shirt", "merch", "merchandise design",
               "hoodie design", "apparel"],
    answer: "Merch and apparel designs come under **Poster & Graphics** — ₹80 to ₹500. 👕\n\nDescribe your concept, colors, and style in the project form and we'll get you a watermarked preview first!"
  },
  {
    keywords: ["book cover", "ebook cover", "cover design", "novel cover"],
    answer: "Book and ebook covers fall under **Poster & Graphics** — ₹80 to ₹500. 📖\n\nShare your title, genre, and any vibe/references when you submit — and you'll get a preview before paying!"
  },
  {
    keywords: ["infographic", "info graphic", "data visual", "data design", "chart design"],
    answer: "Infographics come under **Poster & Graphics** — ₹80 to ₹500. 📊\n\nShare your data and the story you want to tell — we'll design a clean, visual infographic with a preview before you pay."
  },
  {
    keywords: ["app icon", "mobile icon", "app logo", "icon design", "favicon"],
    answer: "App icons and favicons are covered under **Logo & Branding** or **UI / Presentations** — starting from ₹100. 📱\n\nDescribe the app's vibe and purpose, and we'll deliver a sharp preview before payment."
  },
  {
    keywords: ["profile picture", "pfp", "avatar", "profile photo design", "profile pic"],
    answer: "Custom profile picture / avatar designs fall under **Poster & Graphics** — starting at ₹80. 🖼\n\nShare your style and preferences in the form — preview first, pay after!"
  },
  {
    keywords: ["motion graphic", "animation", "animated", "gif", "motion design", "after effects"],
    answer: "Animated content is handled case by case! ✨\n\nEmail **mhpk2010@gmail.com** describing what you need — we'll let you know if we can make it happen and at what price."
  },
  {
    keywords: ["packaging", "product packaging", "label design", "box design", "sticker design"],
    answer: "Packaging and label designs fall under **Poster & Graphics** — ₹80 to ₹500. 📦\n\nDescribe your product, dimensions, and vibe in the project form. Preview included before payment!"
  },
  {
    keywords: ["resume", "cv", "curriculum vitae", "resume design", "cv design"],
    answer: "Resume/CV design falls under **UI / Presentations** — starting at ₹200. 📄\n\nShare your info and preferred style — we'll design a clean, modern CV with a live preview before you pay."
  },
  {
    keywords: ["wedding", "invitation", "wedding design", "wedding card", "event invite"],
    answer: "Wedding invitations and event cards fall under **Poster & Graphics** — ₹80 to ₹500. 💍\n\nShare your names, date, color scheme, and vibe — we'll create a beautiful design with a preview before payment."
  },
  {
    keywords: ["certificate", "award design", "diploma design", "certificate design"],
    answer: "Certificate and award designs come under **Poster & Graphics** — starting at ₹80. 🎓\n\nJust submit your details (name fields, logo, etc.) in the project form — preview first, pay after!"
  },
  {
    keywords: ["ads", "ad design", "advertisement", "google ad", "facebook ad", "digital ad"],
    answer: "Digital ad creatives fall under **Poster & Graphics** — ₹80 to ₹500. 📣\n\nSpecify the platform (Facebook, Google, Instagram), dimensions, and goal in your brief. Preview before you pay!"
  },


  // ═══════════════════════════════════
  //  PRICING
  // ═══════════════════════════════════
  {
    keywords: ["price", "pricing", "cost", "how much", "rate", "rates", "rupee", "inr",
               "charges", "fee", "fees", "affordable", "cheap", "expensive", "prise",
               "prcing", "pricng", "how much does it cost"],
    answer: "Here's the full pricing overview (₹):\n\n🎨 Posters & Graphics — ₹80–₹500\n🔤 Logo & Branding — ₹100–₹2,500\n🖼 Thumbnails — ₹80–₹500\n🌐 Websites — ₹5,000–₹20,000\n🎬 Video Editing — ₹200–₹3,000\n📱 UI / Presentations — ₹200–₹2,500\n\nPrices vary by complexity. **You only pay after approving your preview.** 💪"
  },
  {
    keywords: ["international", "dollar", "usd", "euro", "pound", "currency", "foreign",
               "outside india", "global", "worldwide", "overseas", "abroad"],
    answer: "Absolutely, international clients are welcome! 🌍\n\nPricing is quoted in your preferred currency on request. Payments via bank transfer or international card.\n\nJust mention you're an international client when submitting your project."
  },
  {
    keywords: ["hidden fee", "hidden cost", "extra charge", "surprise charge",
               "additional cost", "add-on", "hidden charges", "extra fees"],
    answer: "**Zero hidden fees at CRITERIA.** 👌\n\nThe price you agree to is exactly what you pay. No surprise charges after delivery, no add-ons, no fine print."
  },
  {
    keywords: ["discount", "offer", "promo", "coupon", "deal", "sale", "cheaper",
               "negotiate", "bargain", "reduce price"],
    answer: "Pricing at CRITERIA is already kept fair and accessible for every budget range. 🎯\n\nFor large or recurring projects, feel free to email **mhpk2010@gmail.com** to discuss — we're always open to a conversation!"
  },
  {
    keywords: ["cheapest", "lowest price", "minimum price", "starting price", "basic price",
               "entry level", "starter"],
    answer: "Our most affordable options start at just **₹80** for graphics and thumbnails! 🎉\n\nHere are the starting prices:\n- 🎨 Graphics — from ₹80\n- 🖼 Thumbnails — from ₹80\n- 🔤 Logo — from ₹100\n- 📱 UI/Presentations — from ₹200\n- 🎬 Video Editing — from ₹200\n- 🌐 Websites — from ₹5,000\n\nAll previewed before payment!"
  },
  {
    keywords: ["expensive", "too costly", "too much", "overpriced", "budget", "low budget",
               "tight budget", "not afford"],
    answer: "We've got options for every budget! 💰\n\nOur range starts at just ₹80 for graphics — and you never pay without seeing the work first. Submit your project with your budget in mind and we'll find the right fit for you."
  },
  {
    keywords: ["quote", "quotation", "get a quote", "estimate", "how much will it cost me"],
    answer: "The best way to get an accurate quote is to **submit a project request** on the website! 📋\n\nDescribe your project, share references, and set your budget — the team will assess and confirm pricing before any work begins."
  },
  {
    keywords: ["maximum price", "most expensive", "highest price", "top tier", "premium plan",
               "best package"],
    answer: "Our top-tier service is **Websites** at up to ₹20,000 for complex builds. 🌐\n\nFor other services, the ceiling is:\n- Logo & Branding — up to ₹2,500\n- Video Editing — up to ₹3,000\n- UI/Presentations — up to ₹2,500\n\nAll still include preview before payment — no matter the budget."
  },
  {
    keywords: ["how is price decided", "how do you price", "pricing structure", "pricing model",
               "what affects price", "price depends on"],
    answer: "Price is based on:\n\n📐 **Complexity** — simple vs detailed work\n⏱ **Turnaround** — standard vs rush\n🎯 **Scope** — number of variations, pages, etc.\n\nYou set your budget when submitting — and the team confirms if it's feasible before starting."
  },
  {
    keywords: ["is it worth it", "value for money", "worth the price", "good deal", "fair price"],
    answer: "Absolutely worth it — and here's why:\n\n✅ You see a full preview **before** paying\n✅ 2 free revisions included\n✅ Fast turnaround\n✅ Full ownership rights\n✅ No hidden fees\n\nYou're essentially trying it for free. If you don't love it, you don't pay. 🙌"
  },
  {
    keywords: ["compare price", "price comparison", "cheaper elsewhere", "fiverr price",
               "99designs price", "freelancer price"],
    answer: "CRITERIA isn't just competing on price — we're competing on **trust**. 💯\n\nOther platforms charge upfront, then you hope for the best. We show you the work **first**, for free. That's a fundamentally different deal.\n\nAnd our prices are very competitive for premium-quality output."
  },
  {
    keywords: ["do i pay per revision", "revision cost", "paid revisions", "extra revision",
               "more than 2 revisions", "third revision"],
    answer: "The first **2 revisions are free** before payment. 🔄\n\nIf you need additional revisions beyond that, email **mhpk2010@gmail.com** to discuss — we'll figure out something fair for your specific project."
  },


  // ═══════════════════════════════════
  //  PREVIEW MODEL
  // ═══════════════════════════════════
  {
    keywords: ["preview", "watermark", "watermarked", "see before", "before paying",
               "how does preview", "demo", "sample", "preveiw", "preivew", "wateramrk"],
    answer: "The CRITERIA preview model — our biggest advantage:\n\n1️⃣ Submit your project\n2️⃣ We build and send a **watermarked/demo preview — FREE**\n3️⃣ Review & request changes (up to 2 free revisions)\n4️⃣ Approve → Pay → Get clean final files instantly\n\nYou never pay for something you haven't already loved. 🙌"
  },
  {
    keywords: ["revision", "revisions", "changes", "edit request", "modify",
               "update work", "redo", "not happy", "dont like", "don't like"],
    answer: "You get **up to 2 free revisions** before payment. 🔄\n\nNot vibing with the preview? Just request changes — no extra cost for the first two rounds. Once you're happy, pay and get your final files."
  },
  {
    keywords: ["what if i don't like", "what if i hate", "what if preview is bad",
               "not satisfied", "unhappy with preview", "bad quality"],
    answer: "No worries at all! That's exactly why we do previews first. 😊\n\nYou get **2 free revision rounds** — just tell us what needs to change and we'll fix it. You only pay when you're genuinely happy with the result."
  },
  {
    keywords: ["how does watermark look", "watermark example", "what does watermark look like",
               "can i see watermark"],
    answer: "Watermarks vary by service:\n\n🎨 **Graphics / Logos / Thumbnails** — a semi-transparent CRITERIA watermark overlay\n🌐 **Websites** — a live preview link (not downloadable)\n🎬 **Videos** — a blurred watermarked version\n📱 **UI / Presentations** — a live preview\n\nAll previews clearly show the design — you can judge quality before paying."
  },
  {
    keywords: ["can i reject", "what if i reject", "i reject the preview", "i don't approve",
               "don't want to pay", "cancel after preview"],
    answer: "Absolutely — if you don't approve the preview, you don't pay. That's the whole point! 🙌\n\nYou can request revisions (2 free rounds) or simply walk away. No obligation, no charge."
  },
  {
    keywords: ["how long until preview", "when do i get preview", "preview delivery time",
               "how fast is preview", "preview time"],
    answer: "Preview delivery follows our turnaround times:\n\n⚡ Graphics / Thumbnails / Logos — within 24–48 hours\n🎬 Video — within 1–3 days\n🌐 Website — within 3–7 days\n\nYou'll be notified as soon as your preview is ready!"
  },
  {
    keywords: ["preview quality", "is preview full quality", "watermark affects quality",
               "can i judge from preview"],
    answer: "Yes! The preview shows you the **full design** — just with a watermark overlay. 🎨\n\nAll details, colors, typography, layout — everything is visible and judgeable. The watermark is removed only after payment."
  },


  // ═══════════════════════════════════
  //  HOW IT WORKS / PROCESS
  // ═══════════════════════════════════
  {
    keywords: ["how it works", "process", "steps", "how does it work", "how to order",
               "procedure", "workflow", "the process", "walk me through"],
    answer: "CRITERIA in 4 simple steps:\n\n**1.** Submit your project via the website form\n**2.** We build a **free watermarked preview**\n**3.** You review — request changes if needed (2 free revisions)\n**4.** Pay → receive final files **instantly**\n\nNo upfront payment. No blind orders. Just creative work done right. 💪"
  },
  {
    keywords: ["start", "get started", "begin", "how to start", "submit", "order",
               "request", "create project", "new project", "strat", "strart", "beign"],
    answer: "Getting started is free and easy:\n\n👉 Visit the website → click **\"Start a Project\"** or **\"Get Started\"**\n\nThen:\n1. Create a free account\n2. Fill the 5-step form:\n   → Name → Service → Description + files → Budget & Deadline → Review & Submit\n\nNo payment needed upfront. Zero risk!"
  },
  {
    keywords: ["account", "sign up", "register", "login", "create account", "signup",
               "log in", "sign in"],
    answer: "You'll need a **free account** to submit a project. 🔐\n\nJust hit \"Get Started\" on the website, register in seconds, and you're ready. No payment info needed just to sign up!"
  },
  {
    keywords: ["project form", "5 step", "five step", "form", "submission form",
               "what info do you need", "what details"],
    answer: "Our project form has 5 simple steps:\n\n1️⃣ **Your Name**\n2️⃣ **Service Type** (graphics, logo, website, etc.)\n3️⃣ **Description + Reference Files**\n4️⃣ **Budget & Deadline**\n5️⃣ **Review & Submit**\n\nThe more detail you give, the better your preview will be!"
  },
  {
    keywords: ["after submitting", "after i submit", "what happens next", "next steps",
               "after payment", "after i pay"],
    answer: "Here's what happens:\n\n📨 **After submitting** → Our team reviews your brief and starts working\n🖼 **Within the timeline** → You receive your watermarked preview\n✅ **After approval** → You pay and receive final files **immediately**\n\nSmooth, simple, no surprises."
  },
  {
    keywords: ["reference", "references", "inspiration", "example files", "upload files",
               "attach files", "send files"],
    answer: "Yes, you can upload reference files in the project form! 📎\n\nShare logos, colors, examples, or anything that helps us understand your vision. The more context you give, the closer your preview will be to what you want."
  },
  {
    keywords: ["how do i describe my project", "what to write in brief", "project description",
               "how detailed should i be", "brief tips", "what to include in form"],
    answer: "Great question! Here's what to include in your brief:\n\n✏️ **What you need** — be specific (e.g. 'YouTube thumbnail for a tech review video')\n🎨 **Style / vibe** — modern, minimal, bold, etc.\n🎯 **Target audience** — who is it for?\n🔗 **References** — links or images you like\n💰 **Budget & deadline** — be realistic\n\nThe more you share, the better your preview!"
  },
  {
    keywords: ["can i change my brief", "edit my submission", "update my project",
               "change my order", "modify my request"],
    answer: "If your project hasn't started yet, email **mhpk2010@gmail.com** right away with your update. 📧\n\nOnce the preview is underway, major scope changes may need a new submission — but small clarifications are usually fine."
  },
  {
    keywords: ["track my project", "project status", "where is my project",
               "how do i know progress", "project update"],
    answer: "For project status updates, email **mhpk2010@gmail.com** with your project name/reference. 📬\n\nThe team will give you a progress update promptly."
  },
  {
    keywords: ["do you need my logo", "should i send my assets", "send my brand assets",
               "provide my files", "give you files"],
    answer: "Yes! If you already have brand assets (logo, fonts, colors), include them in the project form when uploading reference files. 📎\n\nThis helps us match your existing brand identity perfectly."
  },


  // ═══════════════════════════════════
  //  TURNAROUND / TIMELINE
  // ═══════════════════════════════════
  {
    keywords: ["how long", "turnaround", "deadline", "delivery time", "when will i get",
               "days", "hours", "fast", "quick", "speed", "time frame", "eta", "how fast",
               "hw long", "hlw long"],
    answer: "Typical turnaround times:\n\n⚡ **Graphics / Thumbnails / Logos** — 24–48 hours\n🎬 **Video Editing** — 1–3 days\n📱 **UI / Presentations** — 1–3 days\n🌐 **Websites** — 3–7 days\n\nMinimum deadline for any project: **3 days from submission**.\n\nTight deadline? Mention it in the form — we'll try our best!"
  },
  {
    keywords: ["minimum deadline", "earliest", "soonest", "rush", "urgent", "asap",
               "emergency", "immediate", "same day", "overnight"],
    answer: "The minimum deadline is **3 days from submission** for any project.\n\nNeed it urgently? Mention it clearly in the form with your deadline. We'll do our best to accommodate rush requests. 🚀"
  },
  {
    keywords: ["delayed", "late", "not on time", "overdue", "missed deadline",
               "haven't received", "where is my work"],
    answer: "If your project seems delayed, please email us at **mhpk2010@gmail.com** with your project details.\n\nWe'll look into it right away and get back to you promptly. 🙏"
  },
  {
    keywords: ["weekend", "saturday", "sunday", "holiday", "public holiday",
               "do you work weekends", "working hours"],
    answer: "The team works hard to meet deadlines — but working hours can vary. 🗓️\n\nFor specific availability or holiday schedules, email **mhpk2010@gmail.com**. We'll always keep you updated on your project timeline."
  },
  {
    keywords: ["time zone", "timezone", "ist", "gmt", "work hours", "when are you available",
               "office hours"],
    answer: "CRITERIA is based in India 🇮🇳 and operates in **IST (Indian Standard Time)**.\n\nFor international clients in different time zones, we still deliver on agreed timelines. Email **mhpk2010@gmail.com** for any time-sensitive coordination."
  },


  // ═══════════════════════════════════
  //  PAYMENT
  // ═══════════════════════════════════
  {
    keywords: ["payment", "pay", "how to pay", "payment method", "upi", "razorpay",
               "bank transfer", "card", "online payment", "pyament", "paymnet"],
    answer: "We accept multiple payment methods:\n\n💸 **UPI** (India)\n💳 **Razorpay**\n🏦 **Bank Transfer**\n🌍 **International Card**\n\n**You only pay after approving your preview.** No upfront payments, ever."
  },
  {
    keywords: ["refund", "money back", "return money", "cancel payment", "cancellation",
               "get refund", "refnd", "reimburse"],
    answer: "Since you review and **approve the work before paying**, we don't offer refunds after final files are delivered.\n\nYou saw it, loved it, paid for it — that's the deal. No surprises, no disputes. 👍\n\nIf something's wrong with delivered files, email **mhpk2010@gmail.com**."
  },
  {
    keywords: ["when do i pay", "do i pay upfront", "payment timing", "pay first",
               "pay before", "prepayment", "deposit"],
    answer: "**No upfront payment at CRITERIA.** 🙌\n\nYou pay ONLY after:\n✅ Seeing your watermarked preview\n✅ Requesting any revisions\n✅ Approving the final design\n\nThen you pay → files delivered instantly."
  },
  {
    keywords: ["invoice", "receipt", "billing", "bill", "proof of payment"],
    answer: "For invoices or billing receipts, email us at **mhpk2010@gmail.com** after your payment.\n\nWe'll send you proper documentation. 📄"
  },
  {
    keywords: ["how much do i pay", "total amount", "final price", "what's the total"],
    answer: "The final price depends on your specific project — service type, complexity, and deadline.\n\nAll pricing is transparent and agreed upon **before** work begins. No surprises. Submit your project for an exact quote!"
  },
  {
    keywords: ["gpay", "google pay", "phonepe", "paytm", "bhim", "upi apps"],
    answer: "Yes! We accept **UPI payments** which works with GPay, PhonePe, Paytm, BHIM, and all UPI apps. 💸\n\nPayment is only triggered after you've approved your preview — no upfront charges."
  },
  {
    keywords: ["cash", "pay in cash", "offline payment", "cash on delivery", "cod"],
    answer: "We currently process payments **online only** — UPI, Razorpay, bank transfer, or international card. 💳\n\nFor special arrangements, email **mhpk2010@gmail.com** and we'll see what we can work out."
  },
  {
    keywords: ["emi", "installment", "pay in parts", "split payment", "pay later"],
    answer: "Currently, we process full payment at once (after preview approval). 💳\n\nFor large projects or special cases, email **mhpk2010@gmail.com** to discuss — we may be able to accommodate."
  },
  {
    keywords: ["payment failed", "payment not going through", "can't pay", "unable to pay",
               "payment issue", "payment error"],
    answer: "Sorry to hear that! 🙏\n\nTry a different payment method (UPI, Razorpay, bank transfer). If it still doesn't work, email **mhpk2010@gmail.com** with your project reference and we'll sort it out manually."
  },
  {
    keywords: ["is payment secure", "safe to pay", "payment security", "secure payment",
               "my money is safe"],
    answer: "Yes, payments are processed securely. 🔒\n\nWe use **Razorpay** (India's leading payment gateway) for card and digital payments — PCI-DSS compliant and fully encrypted."
  },


  // ═══════════════════════════════════
  //  RIGHTS & OWNERSHIP
  // ═══════════════════════════════════
  {
    keywords: ["rights", "ownership", "own", "copyright", "my work", "intellectual property",
               "license", "who owns", "do i own"],
    answer: "Once you pay, **you own full rights** to the work. ✅\n\nUse it however you want — commercially, personally, everywhere. CRITERIA may feature it in our portfolio (for showcase), but you can **opt out** anytime."
  },
  {
    keywords: ["portfolio", "showcase", "feature my work", "opt out", "keep private",
               "don't show", "dont show", "private"],
    answer: "We may showcase completed work to show what we do. 🎨\n\nBut if you want your project kept **private**, just let us know — opt out anytime and we won't display it. Your confidentiality is respected."
  },
  {
    keywords: ["commercial use", "sell", "resell", "monetize", "use for business",
               "commercial rights"],
    answer: "Yes! After payment, you have **full commercial rights**. ✅\n\nUse the work for your business, sell products with it, monetize content — it's completely yours."
  },
  {
    keywords: ["source file", "raw file", "editable file", "psd", "ai file", "figma",
               "original file", "source"],
    answer: "Delivery formats depend on the service. For source files (PSD, AI, Figma, etc.), mention it specifically in your project brief.\n\nFor details, email **mhpk2010@gmail.com** before submitting."
  },
  {
    keywords: ["can i edit after", "can i modify the files", "editable files", "can i change later"],
    answer: "That depends on the file format delivered. If you need editable files (Figma, PSD, AI), mention this in the project form. 🎨\n\nFor post-delivery edits, CRITERIA can also do further work — just submit a new project!"
  },
  {
    keywords: ["credit", "do i credit criteria", "do i mention you", "attribution",
               "give credit", "tag criteria"],
    answer: "No attribution required after payment — the work is fully yours! ✅\n\nOf course, if you'd like to give CRITERIA a shoutout, we'd love that. But it's completely optional. 😊"
  },


  // ═══════════════════════════════════
  //  POLICIES
  // ═══════════════════════════════════
  {
    keywords: ["policy", "policies", "terms", "rules", "guidelines", "restriction",
               "terms of service", "tos", "conditions"],
    answer: "Key CRITERIA policies:\n\n🚫 No illegal content\n🚫 No explicit/adult content\n🚫 No hateful or discriminatory content\n🚫 No IP/copyright-violating content\n\n✅ You own full rights after payment\n✅ We may showcase work (opt-out available)\n✅ Minimum 3-day deadline\n✅ International clients welcome\n\nEverything else? Let's talk! We're here to help."
  },
  {
    keywords: ["not allowed", "illegal", "explicit", "hateful", "prohibited", "banned",
               "forbidden", "against policy"],
    answer: "We don't create:\n\n🚫 Illegal content\n🚫 Explicit or adult content\n🚫 Hateful or discriminatory material\n🚫 Content that violates intellectual property rights\n\nAnything outside those? We're good to go!"
  },
  {
    keywords: ["confidential", "nda", "non disclosure", "privacy", "data protection",
               "secure", "trust"],
    answer: "Your project details are treated with full confidentiality. 🔒\n\nIf you need an NDA or have specific privacy requirements, email us at **mhpk2010@gmail.com** before submitting."
  },
  {
    keywords: ["content i own", "my own content", "original content", "no copyright issues",
               "my brand", "my business"],
    answer: "Perfect — as long as the content is original or properly licensed to you, there are no issues. ✅\n\nJust submit your project with any relevant brand assets or content you own."
  },
  {
    keywords: ["can you copy", "copy another design", "replicate", "duplicate design",
               "make it look like", "inspired by"],
    answer: "We can definitely draw **inspiration** from designs you like, but we don't directly copy or reproduce copyrighted work. 🎨\n\nShare references and tell us the vibe you're going for — we'll create something original that captures the feel."
  },


  // ═══════════════════════════════════
  //  CONTACT
  // ═══════════════════════════════════
  {
    keywords: ["contact", "email", "reach", "support", "help me", "talk to someone",
               "human support", "team", "reach out", "get in touch", "contcat", "conact"],
    answer: "Reach the CRITERIA team directly:\n\n📧 **mhpk2010@gmail.com**\n\nFor project questions, submit the project form on the website. For everything else, that email is your direct line to the team!"
  },
  {
    keywords: ["response time", "how long to reply", "when will you reply", "reply time",
               "get back to me", "answer time"],
    answer: "The team typically responds within **24–48 hours** on business days. 📬\n\nFor urgent matters, email **mhpk2010@gmail.com** with URGENT in the subject line."
  },
  {
    keywords: ["complaint", "issue", "problem", "something went wrong", "bad experience",
               "unhappy", "disappointed", "wrong file", "error"],
    answer: "We're sorry to hear that! 🙏\n\nPlease email **mhpk2010@gmail.com** with your project details and the issue. The team will look into it and make it right as quickly as possible."
  },
  {
    keywords: ["collaborate", "partnership", "partner", "work together", "collab",
               "business inquiry", "bulk", "bulk order", "agency"],
    answer: "Open to collaborations and partnerships! 🤝\n\nFor bulk orders, agency partnerships, or long-term collaboration inquiries, email **mhpk2010@gmail.com** with the details. We'd love to explore it!"
  },
  {
    keywords: ["whatsapp", "call", "phone", "phone number", "contact number", "chat on whatsapp"],
    answer: "Currently our primary contact is via **email**: mhpk2010@gmail.com 📧\n\nFor WhatsApp or phone details, email us first and the team will share the best way to connect for your project."
  },
  {
    keywords: ["live chat", "real person", "live support", "speak to agent", "human agent"],
    answer: "I'm CRIT — your instant assistant! 🤖 For human support, email **mhpk2010@gmail.com** and the team will get back to you within 24–48 hours."
  },


  // ═══════════════════════════════════
  //  COMPARISON & TRUST
  // ═══════════════════════════════════
  {
    keywords: ["why criteria", "why choose criteria", "why use you", "what makes you different",
               "unique", "better than", "advantage", "why not fiverr", "vs fiverr"],
    answer: "Great question! Here's what sets CRITERIA apart:\n\n✅ **Preview before payment** — see it before you pay\n✅ **2 free revisions** included\n✅ **You own full rights** after payment\n✅ **No hidden fees** — ever\n✅ **Fast turnaround** — some services in 24 hours\n✅ **Risk-free** — if you don't like it, you don't pay\n\nWhere else do you get to approve before paying? 😎"
  },
  {
    keywords: ["trust", "legit", "real", "scam", "fake", "trustworthy", "safe",
               "is this real", "is criteria real"],
    answer: "CRITERIA is a real, professional creative studio. 💯\n\nOur preview-first model is proof — we show you the work before asking for a single rupee. That's our commitment to trust and transparency.\n\nAny concerns? Email **mhpk2010@gmail.com** directly."
  },
  {
    keywords: ["review", "testimonial", "feedback", "what do clients say", "customer review",
               "rating", "satisfied customers"],
    answer: "Check our website for client testimonials and portfolio work! ⭐\n\nOr simply try it yourself — it's free to submit a project and see a preview. Zero risk."
  },
  {
    keywords: ["vs freelancer", "vs upwork", "vs 99designs", "vs canva", "vs designhill",
               "other platforms", "alternatives"],
    answer: "Here's the CRITERIA edge over other options:\n\n🆚 **vs Canva** — We create custom, pro work; Canva is DIY templates\n🆚 **vs Fiverr/Upwork** — You pay us after approving; on others you pay blind\n🆚 **vs 99designs** — No contests, no wasted work — just your project, done right\n\nCRITERIA = premium + risk-free. 🏆"
  },
  {
    keywords: ["first time client", "new client", "never ordered before", "first order",
               "worried about quality"],
    answer: "Totally understandable to be cautious! 😊\n\nHere's the thing — your first project is literally **risk-free**. You submit, we build, you see a preview. If you don't love it, you owe nothing.\n\nJust try it — click \"Start a Project\" on the website!"
  },


  // ═══════════════════════════════════
  //  MISC / EXTRAS
  // ═══════════════════════════════════
  {
    keywords: ["free", "free trial", "no cost", "free service", "try for free",
               "without paying", "at no cost"],
    answer: "Here's what's free at CRITERIA:\n\n✅ Creating an account — FREE\n✅ Submitting a project — FREE\n✅ Receiving a watermarked preview — FREE\n✅ Up to 2 revisions before payment — FREE\n\nYou only pay when you're ready to receive the final files. Literally risk-free. 🙌"
  },
  {
    keywords: ["multiple projects", "more than one", "two projects", "several projects",
               "bulk", "many projects"],
    answer: "Absolutely! You can submit multiple projects at once. 🎉\n\nFor bulk orders or recurring work, email **mhpk2010@gmail.com** — we may be able to work out something special for you."
  },
  {
    keywords: ["format", "file format", "what format", "jpeg", "png", "mp4", "pdf",
               "what files do i get", "output format"],
    answer: "Final file formats depend on the service:\n\n🎨 **Graphics** — PNG, JPEG, PDF\n🔤 **Logos** — SVG, PNG, PDF\n🌐 **Websites** — Hosted live link or code files\n🎬 **Videos** — MP4\n📱 **UI/Presentations** — PDF, PPTX, or Figma\n\nNeed a specific format? Mention it in the project form!"
  },
  {
    keywords: ["language", "english", "hindi", "malayalam", "tamil", "can you work",
               "language support", "regional"],
    answer: "CRITERIA communicates primarily in **English**, but we're open to working with clients in other languages where possible. 🌐\n\nFor non-English communication, email **mhpk2010@gmail.com** and we'll figure it out together!"
  },
  {
    keywords: ["guarantee", "quality guarantee", "assured", "promise", "committed",
               "satisfaction", "quality"],
    answer: "Our quality guarantee is built into the model:\n\n✅ See a full preview before paying\n✅ 2 free revision rounds\n✅ Only pay when you're satisfied\n\nIf the preview isn't what you wanted, revise it — free. That's our quality promise. 🏆"
  },
  {
    keywords: ["how many revisions", "revision limit", "unlimited revisions", "more revisions",
               "revision policy"],
    answer: "You get **2 free revisions** before payment. 🔄\n\nNeed more? Email **mhpk2010@gmail.com** — additional revisions beyond the free ones can be discussed on a case-by-case basis."
  },
  {
    keywords: ["final files", "clean files", "no watermark", "final delivery", "receive files",
               "how do i get files", "file delivery"],
    answer: "After you approve the preview and complete payment, your **clean, watermark-free final files** are delivered to you immediately. 📁\n\nNo delay — instant access right after payment."
  },
  {
    keywords: ["can i reuse", "reorder", "repeat project", "same project again",
               "order again", "another time"],
    answer: "Absolutely! You can submit new projects anytime. 🔁\n\nFor repeat clients or ongoing work, email **mhpk2010@gmail.com** — we love building long-term creative relationships!"
  },
  {
    keywords: ["what software", "what tools", "design software", "photoshop", "illustrator",
               "figma", "tools used", "software used"],
    answer: "Our team uses industry-standard tools depending on the project:\n\n🎨 **Photoshop / Illustrator** — Graphics & Logos\n🖥 **Figma** — UI & Presentations\n🎬 **Premiere Pro / After Effects** — Video\n🌐 **Web tools** — Websites\n\nNeed a specific tool? Mention it in your brief!"
  },
  {
    keywords: ["sample work", "see examples", "show me work", "portfolio link", "examples of work",
               "can i see your work"],
    answer: "Check out CRITERIA's portfolio on the website! 🎨\n\nYou'll find examples across graphics, logos, websites, and more. Or just submit a project — the preview itself shows you our quality firsthand!"
  },
  {
    keywords: ["ongoing project", "long term", "monthly work", "subscription", "retainer",
               "regular client", "recurring"],
    answer: "We'd love to work with you long-term! 🤝\n\nFor monthly/retainer arrangements, email **mhpk2010@gmail.com** with your needs and we'll put together a plan that works for both of us."
  },
  {
    keywords: ["startup", "small business", "entrepreneur", "freelancer", "creator",
               "youtuber", "content creator", "influencer"],
    answer: "CRITERIA is perfect for creators and small businesses! 🚀\n\nAffordable pricing, fast turnaround, and a risk-free preview model — exactly what growing brands need.\n\nReady to build something great? Hit **\"Start a Project\"** on the website!"
  },
  {
    keywords: ["student", "school project", "college project", "student discount",
               "academic project"],
    answer: "Students are welcome at CRITERIA! 🎓\n\nOur pricing starts at just ₹80 — very accessible. Submit your project with your requirements and budget, and we'll make it work!"
  },
  {
    keywords: ["ngo", "non profit", "charity", "social cause", "non-profit"],
    answer: "We love supporting good causes! ❤️\n\nFor NGOs or non-profits, email **mhpk2010@gmail.com** with details about your organization and project. We'll see what we can do for you."
  },
  {
    keywords: ["can you handle multiple files", "many deliverables", "package deal",
               "bundle", "combo", "multiple designs"],
    answer: "Yes! You can request multiple deliverables in a single project — just describe everything needed in the project form. 📋\n\nFor large bundles, email **mhpk2010@gmail.com** to get a custom quote."
  },
  {
    keywords: ["what happens if i don't respond", "no response from me", "abandoned project",
               "inactive project", "i forgot my project"],
    answer: "If a project goes inactive after preview delivery, email **mhpk2010@gmail.com** to pick it back up. 📧\n\nWe keep previews for a reasonable period — just reach out and we'll sort it out!"
  },
  {
    keywords: ["competitor", "other studio", "comparing studios", "shopping around",
               "looking at options"],
    answer: "Shop around — seriously! 😄\n\nBut come back when you realize no one else lets you **see the work before paying**. That's the CRITERIA difference.\n\nWhen you're ready: **\"Start a Project\"** on the website. Zero risk!"
  },



  ];

  /* ============================================================
     SMART Q&A MATCHER
  ============================================================ */
  function findAnswer(userText) {
    const q = userText.toLowerCase().trim();

    let bestMatch = null;
    let bestScore = 0;

    for (const entry of QA) {
      let score = 0;
      for (const kw of entry.keywords) {
        if (q.includes(kw)) {
          // Longer keyword = more specific = higher score
          score += kw.length > 5 ? 3 : kw.length > 2 ? 2 : 1;
        }
      }
      if (score > bestScore) {
        bestScore = score;
        bestMatch = entry;
      }
    }

    if (bestMatch && bestScore >= 1) {
      return bestMatch.answer;
    }

    // Fallback
    return "Hmm, I'm not sure about that one. 🤔\n\nTry asking about our **services, pricing, how the preview works**, or **how to start a project** — or email us directly at mhpk2010@gmail.com and a real human will help you out!";
  }

  /* ============================================================
     STATE
  ============================================================ */
  const STORAGE_KEY = 'criteria-ai-chat-state';
  const SESSION_KEY = 'criteria-ai-chat-session-id';
  const FIREBASE_CONFIG = {
    apiKey:            "AIzaSyC5PXHOl3UYhsWImZBKXYXbikYASWVC-7Y",
    authDomain:        "criteria-18e9d.firebaseapp.com",
    projectId:         "criteria-18e9d",
    storageBucket:     "criteria-18e9d.firebasestorage.app",
    messagingSenderId: "427729441325",
    appId:             "1:427729441325:web:43a77167bd1f9fc5c65ea4"
  };

  let isTyping = false;
  let chatState = {
    sessionId: null,
    isOpen: false,
    unread: 0,
    history: []
  };
  let firebaseApp = null;
  let firebaseDb = null;
  let firebaseFns = null;
  let firebaseInitialized = false;

  function getSessionId() {
    let id = localStorage.getItem(SESSION_KEY);
    if (!id) {
      id = 'crit-chat-' + Date.now() + '-' + Math.random().toString(36).slice(2,10);
      localStorage.setItem(SESSION_KEY, id);
    }
    return id;
  }

  function loadLocalState() {
    chatState.sessionId = getSessionId();
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return;
    try {
      const saved = JSON.parse(stored);
      if (saved && saved.sessionId === chatState.sessionId) {
        chatState = {
          sessionId: saved.sessionId,
          isOpen: saved.isOpen || false,
          unread: Number(saved.unread || 0),
          history: Array.isArray(saved.history) ? saved.history : []
        };
      }
    } catch (error) {
      console.warn('Failed to parse saved chat state:', error);
    }
  }

  function saveLocalState() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(chatState));
  }

  async function initFirebase() {
    if (firebaseInitialized) return;
    firebaseInitialized = true;

    try {
      const appModule = await import('https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js');
      const firestoreModule = await import('https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js');
      firebaseApp = appModule.initializeApp(FIREBASE_CONFIG);
      firebaseDb = firestoreModule.getFirestore(firebaseApp);
      firebaseFns = {
        doc: firestoreModule.doc,
        getDoc: firestoreModule.getDoc,
        setDoc: firestoreModule.setDoc,
        serverTimestamp: firestoreModule.serverTimestamp
      };
    } catch (error) {
      console.warn('Firebase chat sync unavailable:', error);
      firebaseDb = null;
      firebaseFns = null;
    }
  }

  async function loadFirestoreState() {
    if (!firebaseDb || !firebaseFns) return;
    try {
      const ref = firebaseFns.doc(firebaseDb, 'chatSessions', chatState.sessionId);
      const snapshot = await firebaseFns.getDoc(ref);
      if (snapshot.exists()) {
        const remote = snapshot.data();
        if (remote && Array.isArray(remote.history) && remote.history.length) {
          chatState.history = remote.history;
          chatState.isOpen = remote.isOpen || chatState.isOpen;
          chatState.unread = typeof remote.unread === 'number' ? remote.unread : chatState.unread;
          saveLocalState();
          restoreMessages();
        }
      }
    } catch (error) {
      console.warn('Failed to load chat state from Firestore:', error);
    }
  }

  async function saveFirestoreState() {
    if (!firebaseDb || !firebaseFns) return;
    try {
      const ref = firebaseFns.doc(firebaseDb, 'chatSessions', chatState.sessionId);
      await firebaseFns.setDoc(ref, {
        sessionId: chatState.sessionId,
        isOpen: chatState.isOpen,
        unread: chatState.unread,
        history: chatState.history,
        updatedAt: firebaseFns.serverTimestamp()
      }, { merge: true });
    } catch (error) {
      console.warn('Failed to save chat state to Firestore:', error);
    }
  }

  function restoreMessages() {
    const msgs = document.getElementById('crit-messages');
    if (!msgs) return;
    msgs.innerHTML = '';
    chatState.history.forEach(entry => {
      appendMessage(entry.role, entry.text);
    });

    if (chatState.isOpen) {
      document.getElementById('crit-bubble')?.classList.add('open');
      setTimeout(() => document.getElementById('crit-input')?.focus(), 300);
    }

    const badge = document.getElementById('crit-unread');
    if (badge) {
      badge.style.display = chatState.unread > 0 ? 'flex' : 'none';
    }
  }

  function addMessageToState(role, text) {
    if (!text) return;
    chatState.history.push({ role, text });
    if (role === 'bot' && !document.getElementById('crit-bubble')?.classList.contains('open')) {
      chatState.unread = Math.min(chatState.unread + 1, 99);
      const badge = document.getElementById('crit-unread');
      if (badge) badge.style.display = 'flex';
    }
    saveLocalState();
    saveFirestoreState();
  }

  loadLocalState();

  /* ============================================================
     BUILD DOM
  ============================================================ */
  function build() {
    const style = document.createElement("style");
    style.textContent = css;
    document.head.appendChild(style);

    const root = document.createElement("div");
    root.id = "crit-bubble";
    root.innerHTML = `
      <div id="crit-window" role="dialog" aria-label="CRITERIA AI chat">
        <div id="crit-header">
          <div class="crit-avatar">C</div>
          <div class="crit-header-text">
            <div class="crit-header-name">CRIT — Studio Assistant</div>
            <div class="crit-header-sub">
              <div class="crit-online-dot"></div>
              Online · questions answered instantly
            </div>
          </div>
          <div class="crit-header-actions">
            <button id="crit-clear" type="button">Clear</button>
          </div>
        </div>
        <div id="crit-messages"></div>
        <div class="crit-quick-wrap" id="crit-quicks"></div>
        <div id="crit-input-row">
          <textarea
            id="crit-input"
            placeholder="Ask about services, pricing, how it works…"
            rows="1"
            aria-label="Message"
          ></textarea>
          <button id="crit-send" aria-label="Send" disabled>
            <svg viewBox="0 0 24 24"><path d="M2 12L22 2L12 22L10 13L2 12Z"/></svg>
          </button>
        </div>
        <div id="crit-footer">CRIT · CRITERIA Studio Assistant</div>
      </div>

      <button id="crit-toggle" aria-label="Toggle chat">
        <span class="crit-icon-chat">
          <svg viewBox="0 0 24 24"><path d="M20 2H4C2.9 2 2 2.9 2 4V22L6 18H20C21.1 18 22 17.1 22 16V4C22 2.9 21.1 2 20 2ZM20 16H6L4 18V4H20V16Z"/></svg>
        </span>
        <span class="crit-icon-close">
          <svg viewBox="0 0 24 24"><path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12 19 6.41Z"/></svg>
        </span>
        <div id="crit-unread">1</div>
      </button>
    `;
    document.body.appendChild(root);

    restoreMessages();
    initFirebase().then(loadFirestoreState);

    /* Quick reply chips */
    const quickWrap = root.querySelector("#crit-quicks");
    QUICK_REPLIES.forEach(q => {
      const btn = document.createElement("button");
      btn.className = "crit-quick";
      btn.textContent = q;
      btn.addEventListener("click", () => {
        quickWrap.style.display = "none";
        sendMessage(q);
      });
      quickWrap.appendChild(btn);
    });
    // Enable horizontal scroll with wheel (no Shift) and simple pointer dragging
    quickWrap.addEventListener('wheel', (e) => {
      // When the pointer is over the quick-replies, convert vertical wheel to horizontal scroll
      if (e.deltaY !== 0) {
        e.preventDefault();
        quickWrap.scrollLeft += e.deltaY;
      } else if (e.deltaX !== 0) {
        // handle horizontal wheel events as-is
        e.preventDefault();
        quickWrap.scrollLeft += e.deltaX;
      }
    }, { passive: false });
    let _isDown = false, _startX = 0, _scrollLeft = 0;
    quickWrap.addEventListener('mousedown', (e) => {
      _isDown = true;
      quickWrap.classList.add('dragging');
      _startX = e.pageX - quickWrap.offsetLeft;
      _scrollLeft = quickWrap.scrollLeft;
    });
    quickWrap.addEventListener('mouseleave', () => { _isDown = false; quickWrap.classList.remove('dragging'); });
    quickWrap.addEventListener('mouseup', () => { _isDown = false; quickWrap.classList.remove('dragging'); });
    quickWrap.addEventListener('mousemove', (e) => {
      if (!_isDown) return;
      e.preventDefault();
      const x = e.pageX - quickWrap.offsetLeft;
      const walk = (x - _startX) * 1; // multiplier
      quickWrap.scrollLeft = _scrollLeft - walk;
    });

    /* Toggle button */
    root.querySelector("#crit-toggle").addEventListener("click", toggleChat);
    root.querySelector("#crit-clear").addEventListener("click", clearChat);

    /* Input */
    const input   = root.querySelector("#crit-input");
    const sendBtn = root.querySelector("#crit-send");

    input.addEventListener("input", () => {
      sendBtn.disabled = input.value.trim() === "";
      input.style.height = "auto";
      input.style.height = Math.min(input.scrollHeight, 100) + "px";
    });
    input.addEventListener("keydown", e => {
      if (e.key === "Enter" && !e.shiftKey) {
        e.preventDefault();
        if (!sendBtn.disabled && !isTyping) doSend();
      }
    });
    sendBtn.addEventListener("click", () => { if (!isTyping) doSend(); });

    /* Greeting after short delay only when there is no saved history */
    if (!chatState.history.length) {
      setTimeout(() => {
        appendMessage("bot",
          "👋 Hi! I'm CRIT, your CRITERIA studio assistant.\n\nAsk me anything — services, pricing, how the preview model works, or how to start a project!"
        );
        const badge = document.getElementById("crit-unread");
        if (badge) badge.style.display = "flex";
      }, 1200);
    }
  }

  /* ============================================================
     TOGGLE
  ============================================================ */
  function toggleChat() {
    const root  = document.getElementById("crit-bubble");
    const badge = document.getElementById("crit-unread");
    root.classList.toggle("open");
    chatState.isOpen = root.classList.contains("open");
    if (chatState.isOpen) {
      chatState.unread = 0;
      if (badge) badge.style.display = "none";
      setTimeout(() => document.getElementById("crit-input").focus(), 300);
    }
    saveLocalState();
    saveFirestoreState();
  }

  function clearChat() {
    chatState.history = [];
    chatState.unread = 0;
    chatState.isOpen = true;
    saveLocalState();
    saveFirestoreState();

    const root = document.getElementById('crit-bubble');
    const msgs = document.getElementById('crit-messages');
    const badge = document.getElementById('crit-unread');
    if (root) root.classList.add('open');
    if (msgs) msgs.innerHTML = '';
    if (badge) badge.style.display = 'none';

    const greeting = "👋 Hi! I'm CRIT, your CRITERIA studio assistant.\n\nAsk me anything — services, pricing, how the preview model works, or how to start a project!";
    appendMessage('bot', greeting);
    addMessageToState('bot', greeting);
    setTimeout(() => document.getElementById('crit-input')?.focus(), 300);
  }

  /* ============================================================
     MESSAGES
  ============================================================ */
  function appendMessage(role, text, extraClass = "") {
    const msgs = document.getElementById("crit-messages");
    const div  = document.createElement("div");
    div.className = `crit-msg ${role}${extraClass ? " " + extraClass : ""}`;
    div.innerHTML = escHtml(text)
      .replace(/\n/g, "<br>")
      .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
      .replace(/`(.*?)`/g, "<code style='background:rgba(255,255,255,0.08);padding:1px 5px;border-radius:4px;font-size:12px'>$1</code>");
    msgs.appendChild(div);
    msgs.scrollTop = msgs.scrollHeight;
  }

  function showTyping() {
    const msgs = document.getElementById("crit-messages");
    const dot  = document.createElement("div");
    dot.className = "crit-typing";
    dot.id = "crit-typing-ind";
    dot.innerHTML = "<span></span><span></span><span></span>";
    msgs.appendChild(dot);
    msgs.scrollTop = msgs.scrollHeight;
  }

  function hideTyping() {
    document.getElementById("crit-typing-ind")?.remove();
  }

  function escHtml(s) {
    return String(s)
      .replace(/&/g,"&amp;").replace(/</g,"&lt;")
      .replace(/>/g,"&gt;").replace(/"/g,"&quot;");
  }

  /* ============================================================
     SEND
  ============================================================ */
  function doSend() {
    const input = document.getElementById("crit-input");
    const text  = input.value.trim();
    if (!text || isTyping) return;
    input.value = "";
    input.style.height = "auto";
    document.getElementById("crit-send").disabled = true;
    sendMessage(text);
  }

  function sendMessage(text) {
    document.getElementById("crit-quicks").style.display = "none";
    appendMessage("user", text);
    addMessageToState("user", text);
    isTyping = true;
    showTyping();

    // Simulate natural typing delay (400–900ms)
    const delay = 400 + Math.random() * 500;

    setTimeout(() => {
      hideTyping();
      const answer = findAnswer(text);
      appendMessage("bot", answer);
      addMessageToState("bot", answer);
      isTyping = false;
    }, delay);
  }

  /* ============================================================
     INIT
  ============================================================ */
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", build);
  } else {
    build();
  }

})();