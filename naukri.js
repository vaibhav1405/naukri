// jobApplyBrave.js
// Run with: OPENAI_API_KEY=your_key_here node jobApplyBrave.js

import puppeteer from "puppeteer";
import fs from "fs";
import OpenAI from "openai";
import dotenv from "dotenv";
import path from "path";
import os from "os";

// Load environment variables
dotenv.config();

// User profile configuration
const userProfile = {
  role: "MERN Stack Developer",
  experience: 4,
  location: "Kota, Rajasthan",
  relocate: true,
  javaExperience: 0,
  pythonExperience: 0,
  gender: "Male",
  currentCTC:"6 Lakh Rupees Per Annum",
  expectedCTC: "8 Lakh",
  Location:"Remote desirable othewise anywhere"
};

// Configuration
const config = {
  maxApplications: 3,
  delayBetweenActions: 2000,
  timeout: 15000
};

/**
 * Gets random delay between actions to mimic human behavior
 * @param {number} min - Minimum delay in ms
 * @param {number} max - Maximum delay in ms
 * @returns {number} Random delay
 */
function getRandomDelay(min = 1000, max = 3000) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

/**
 * Simulates human-like mouse movement
 * @param {Page} page - Puppeteer page instance
 * @param {string} selector - Element selector to move to
 */
async function humanLikeMouseMove(page, selector) {
  try {
    const element = await page.$(selector);
    if (element) {
      const box = await element.boundingBox();
      if (box) {
        // Add some randomness to click position
        const x = box.x + Math.random() * box.width;
        const y = box.y + Math.random() * box.height;
        
        // Move mouse gradually
        await page.mouse.move(x, y, { steps: Math.floor(Math.random() * 10) + 5 });
        await delay(getRandomDelay(100, 300));
      }
    }
  } catch (error) {
    console.log("Mouse movement failed:", error.message);
  }
}

/**
 * Types text with human-like delays and occasional mistakes
 * @param {Page} page - Puppeteer page instance
 * @param {string} selector - Input selector
 * @param {string} text - Text to type
 */
async function humanLikeTyping(page, selector, text) {
  await page.focus(selector);
  
  for (let i = 0; i < text.length; i++) {
    // Random typing speed
    const typingDelay = Math.random() * 200 + 50;
    
    // Occasional typo and correction (5% chance)
    if (Math.random() < 0.05 && i < text.length - 1) {
      const wrongChar = String.fromCharCode(Math.floor(Math.random() * 26) + 97);
      await page.keyboard.type(wrongChar, { delay: typingDelay });
      await delay(getRandomDelay(200, 500));
      await page.keyboard.press('Backspace');
      await delay(getRandomDelay(100, 300));
    }
    
    await page.keyboard.type(text[i], { delay: typingDelay });
    
    // Random pauses (10% chance)
    if (Math.random() < 0.1) {
      await delay(getRandomDelay(300, 800));
    }
  }
}

/**
 * Gets Brave browser executable path based on OS
 * @returns {string} Path to Brave executable
 */
function getBravePath() {
  const platform = os.platform();
  
  switch (platform) {
    case 'win32':
      return 'C:\\Program Files\\BraveSoftware\\Brave-Browser\\Application\\brave.exe';
    case 'darwin':
      return '/Applications/Brave Browser.app/Contents/MacOS/Brave Browser';
    case 'linux':
      return '/usr/bin/brave-browser' || '/opt/brave.com/brave/brave-browser';
    default:
      throw new Error(`Unsupported platform: ${platform}`);
  }
}

/**
 * Validates if OpenAI API key is available
 * @throws {Error} If API key is missing
 */
function validateApiKey() {
  if (!process.env.OPENAI_API_KEY) {
    console.error("Error: OPENAI_API_KEY environment variable is required");
    process.exit(1);
  }
}

/**
 * Creates OpenAI client instance
 * @returns {OpenAI} OpenAI client
 */
function createOpenAIClient() {
  return new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
  });
}

/**
 * Creates delay for human-like interaction
 * @param {number} ms - Milliseconds to delay
 * @returns {Promise} Promise that resolves after delay
 */
async function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * Advanced stealth configuration for browser
 * @param {Page} page - Puppeteer page instance
 */
async function setupStealth(page) {
  // Override webdriver property
  await page.evaluateOnNewDocument(() => {
    Object.defineProperty(navigator, 'webdriver', {
      get: () => undefined,
    });
  });

  // Override plugins
  await page.evaluateOnNewDocument(() => {
    Object.defineProperty(navigator, 'plugins', {
      get: () => [
        {
          0: {
            type: "application/x-google-chrome-pdf",
            suffixes: "pdf",
            description: "Portable Document Format",
            enabledPlugin: Plugin
          },
          description: "Portable Document Format",
          filename: "internal-pdf-viewer",
          length: 1,
          name: "Chrome PDF Plugin"
        }
      ],
    });
  });

  // Override languages
  await page.evaluateOnNewDocument(() => {
    Object.defineProperty(navigator, 'languages', {
      get: () => ['en-US', 'en'],
    });
  });

  // Override permissions
  await page.evaluateOnNewDocument(() => {
    const originalQuery = window.navigator.permissions.query;
    return window.navigator.permissions.query = (parameters) => (
      parameters.name === 'notifications' ?
        Promise.resolve({ state: Notification.permission }) :
        originalQuery(parameters)
    );
  });

  // Override chrome runtime
  await page.evaluateOnNewDocument(() => {
    window.chrome = {
      runtime: {}
    };
  });

  // Add realistic screen properties
  await page.evaluateOnNewDocument(() => {
    Object.defineProperty(screen, 'colorDepth', { get: () => 24 });
    Object.defineProperty(screen, 'pixelDepth', { get: () => 24 });
  });

  // Remove automation indicators
  await page.evaluateOnNewDocument(() => {
    delete window.cdc_adoQpoasnfa76pfcZLmcfl_Array;
    delete window.cdc_adoQpoasnfa76pfcZLmcfl_Promise;
    delete window.cdc_adoQpoasnfa76pfcZLmcfl_Symbol;
  });

  // Mock realistic hardware concurrency
  await page.evaluateOnNewDocument(() => {
    Object.defineProperty(navigator, 'hardwareConcurrency', {
      get: () => 4
    });
  });

  // Mock realistic connection
  await page.evaluateOnNewDocument(() => {
    Object.defineProperty(navigator, 'connection', {
      get: () => ({
        effectiveType: '4g',
        rtt: 100,
        downlink: 10
      })
    });
  });
}

/**
 * Initializes browser and page with enhanced stealth
 * @returns {Object} Browser instance and page
 */
async function initializeBrowser() {
  console.log("🚀 Starting job application process with enhanced stealth...");
  
  try {
    const bravePath = getBravePath();
            // '--start-maximized',

    const browser = await puppeteer.launch({
      executablePath: bravePath,
      headless: false,
      defaultViewport: null,
      ignoreDefaultArgs: ['--enable-automation', '--enable-blink-features=AutomationControlled'],
      args: [
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--disable-dev-shm-usage',
        '--disable-accelerated-2d-canvas',
        '--no-first-run',
        '--no-zygote',
        '--disable-gpu',
        '--disable-web-security',
        '--disable-features=VizDisplayCompositor,AutomationControlled',
        '--flag-switches-begin',
        '--disable-ipc-flooding-protection',
        '--flag-switches-end',
        '--disable-background-timer-throttling',
        '--disable-backgrounding-occluded-windows',
        '--disable-renderer-backgrounding',
        '--disable-field-trial-config',
        '--disable-back-forward-cache',
        '--disable-background-networking',
        '--enable-features=NetworkService,NetworkServiceInProcess',
        '--disable-features=TranslateUI',
        '--hide-scrollbars',
        '--disable-ipc-flooding-protection',
        '--mute-audio',
        '--no-default-browser-check',
        '--no-first-run',
        '--disable-default-apps',
        '--disable-popup-blocking',
        '--disable-prompt-on-repost',
        '--disable-hang-monitor',
        '--disable-sync',
        '--disable-extensions-file-access-check',
        '--disable-extensions-http-throttling',
        '--aggressive-cache-discard',
        '--memory-pressure-off'
      ]
    });
    
    const page = await browser.newPage();
    
    // Apply stealth configurations
    await setupStealth(page);
    
    // Set realistic user agent
    const userAgents = [
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/119.0.0.0 Safari/537.36',
      'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
    ];
    await page.setUserAgent(userAgents[Math.floor(Math.random() * userAgents.length)]);
    
    // Set realistic viewport with slight randomization
    // const viewports = [
    //   { width: 1920, height: 1080 },
    //   { width: 1366, height: 768 },
    //   { width: 1536, height: 864 },
    //   { width: 1440, height: 900 }
    // ];
    // const viewport = viewports[Math.floor(Math.random() * viewports.length)];
    const viewport = { width: 1366, height: 768 }
    await page.setViewport(viewport);
    
    // Set extra headers
    await page.setExtraHTTPHeaders({
      'Accept-Language': 'en-US,en;q=0.9',
      'Accept-Encoding': 'gzip, deflate, br',
      'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,image/apng,*/*;q=0.8',
      'Upgrade-Insecure-Requests': '1',
      'Cache-Control': 'max-age=0'
    });
    
    return { browser, page };
  } catch (error) {
    console.error("❌ Error initializing browser:", error.message);
    throw error;
  }
}

/**
 * Loads saved cookies from file
 * @param {Page} page - Puppeteer page instance
 */
async function loadCookies(page) {
  if (fs.existsSync("cookies.json")) {
    const cookies = JSON.parse(fs.readFileSync("cookies.json", "utf-8"));
    for (const cookie of cookies) {
      try {
        await page.setCookie(cookie);
      } catch (error) {
        console.log(`⚠️ Could not set cookie: ${cookie.name}`);
      }
    }
    console.log("🍪 Cookies loaded from cookies.json");
  }
}

/**
 * Saves current cookies to file
 * @param {Page} page - Puppeteer page instance
 */
async function saveCookies(page) {
  const cookies = await page.cookies();
  fs.writeFileSync("cookies.json", JSON.stringify(cookies, null, 2));
  console.log("💾 Cookies saved to cookies.json");
}

/**
 * Simulates human-like browsing behavior
 * @param {Page} page - Puppeteer page instance
 */
async function simulateHumanBehavior(page) {
  // Random mouse movements
  const movements = Math.floor(Math.random() * 3) + 1;
  for (let i = 0; i < movements; i++) {
    const x = Math.floor(Math.random() * 1200) + 100;
    const y = Math.floor(Math.random() * 800) + 100;
    await page.mouse.move(x, y, { steps: Math.floor(Math.random() * 10) + 5 });
    await delay(getRandomDelay(500, 1500));
  }
  
  // Random scrolling
  const scrolls = Math.floor(Math.random() * 3) + 1;
  for (let i = 0; i < scrolls; i++) {
    const scrollDistance = Math.floor(Math.random() * 500) + 200;
    await page.mouse.wheel({ deltaY: scrollDistance });
    await delay(getRandomDelay(1000, 2000));
  }
}

/**
 * Navigates to Naukri jobs page with human-like behavior
 * @param {Page} page - Puppeteer page instance
 * @param {string} type - Tab type to navigate to
 */
async function navigateToJobsPage(page, type) {
  try {
    console.log("📍 Starting navigation to Naukri.com...");
    
    // Simulate typing URL instead of direct navigation occasionally
    if (Math.random() < 0.3) {
      await page.goto("about:blank");
      await page.keyboard.press('F6'); // Focus address bar
      await delay(getRandomDelay(500, 1000));
      await humanLikeTyping(page, 'body', 'naukri.com');
      await delay(getRandomDelay(500, 1000));
      await page.keyboard.press('Enter');
      await page.waitForNavigation({ waitUntil: 'networkidle2', timeout: 30000 });
    } else {
      await page.goto("https://www.naukri.com", { 
        waitUntil: "networkidle2",
        timeout: 30000
      });
    }
    
    console.log("✅ Main page loaded successfully");
    
    // Simulate human browsing behavior
    await simulateHumanBehavior(page);
    
    // Load cookies
    await loadCookies(page);
    
    // Add random delay before navigating to jobs page
    await delay(getRandomDelay(1000, 2000));
    
    await page.goto("https://www.naukri.com/mnjuser/recommendedjobs", { 
      waitUntil: "networkidle2",
      timeout: 30000
    });
    console.log("✅ Recommended jobs page loaded successfully");
    
    // More human behavior simulation
    await simulateHumanBehavior(page);
    
    // Handle tab navigation
    if (type) {
      console.log(`🔍 Looking for tab: ${type}`);
      
      try {
        await page.waitForSelector(".tab-list-item", { 
          visible: true, 
          timeout: 10000 
        });
        
        // Add human-like delay before clicking tab
        await delay(getRandomDelay(1000, 2000));
        
        const tabSelector = `.tab-list-item:has-text("${type}")`;
        await humanLikeMouseMove(page, tabSelector);
        
        const clicked = await page.evaluate((type) => {
          const tabs = Array.from(document.querySelectorAll(".tab-list-item"));
          let targetTab = null;
          
          if (type === "Applies") {
            targetTab = tabs.find(div => div.textContent.includes("Applies"));
          } else if (type === "Preferences") {
            targetTab = tabs.find(div => div.textContent.includes("Preferences"));
          } else if (type === "You") {
            targetTab = tabs.find(div => 
              div.textContent.includes("You might like") || 
              div.textContent.includes("You")
            );
          }
          
          if (targetTab) {
            targetTab.click();
            return true;
          }
          return false;
        }, type);

        if (clicked) {
          console.log(`✅ Successfully clicked '${type}' tab`);
          await delay(getRandomDelay(2000, 4000));
        } else {
          console.log(`❌ Failed to click '${type}' tab`);
        }
      } catch (error) {
        console.log("❌ Tab navigation failed:", error.message);
      }
    }

    console.log("🎉 Navigation completed successfully");
    
  } catch (error) {
    console.error("❌ Error during navigation:", error.message);
    throw error;
  }
}

/**
 * Waits for jobs list to load
 * @param {Page} page - Puppeteer page instance
 */
async function waitForJobsList(page) {
  try {
    await page.waitForSelector(".list article", { timeout: config.timeout });
  } catch (error) {
    throw new Error("Jobs list not found. Please check if you're logged in.");
  }
}

/**
 * Finds and selects suitable jobs with human-like interaction
 * @param {Page} page - Puppeteer page instance
 * @returns {Object} Object containing clicked count and job details
 */
async function findAndSelectSuitableJobs(page) {
  console.log("🔍 Searching for suitable jobs...");
  
  const jobs = await page.$$(".list article");
  let clickedCount = 0;
  const jobDetails = [];
  
  for (const job of jobs) {
    if (clickedCount >= config.maxApplications) break;
    
    try {
      const expEl = await job.$(".experience");
      const titleEl = await job.$(".title");
      
      if (!expEl || !titleEl) continue;
      
      const expText = await expEl.evaluate(el => el.textContent.trim());
      const title = await titleEl.evaluate(el => el.textContent.trim());
      const match = expText.match(/(\d+)\s*-\s*(\d+)/);
      
      if (!match) continue;
      
      const minExp = parseInt(match[1], 10);
      const maxExp = parseInt(match[2], 10);
      
      if (minExp <= 4 && maxExp >= 3) {
        const checkbox = await job.$(".naukicon-ot-checkbox");
        if (checkbox) {
          const isChecked = await checkbox.evaluate(el => el.checked);
          if (!isChecked) {
            // Human-like interaction
            await humanLikeMouseMove(page, ".naukicon-ot-checkbox");
            await delay(getRandomDelay(500, 1500));
            await checkbox.click();
            await delay(getRandomDelay(800, 2000));
            
            clickedCount++;
            jobDetails.push({ title, experience: expText });
          }
        }
      }
    } catch (error) {
      console.log("Error processing job:", error.message);
      continue;
    }
  }
  
  return { clickedCount, jobDetails };
}

/**
 * Displays selected jobs information
 * @param {Array} jobDetails - Array of selected job details
 */
function displaySelectedJobs(jobDetails) {
  console.log(`✅ Selected ${jobDetails.length} jobs:`);
  jobDetails.forEach((job, index) => {
    console.log(`   ${index + 1}. ${job.title} (${job.experience})`);
  });
}

/**
 * Clicks the apply button with human-like behavior
 * @param {Page} page - Puppeteer page instance
 * @returns {boolean} Whether apply button was clicked successfully
 */
async function clickApplyButton(page) {
  console.log("📤 Clicking apply button...");
  
  try {
    await page.waitForSelector(".multi-apply-button", { timeout: 5000 });
    await humanLikeMouseMove(page, ".multi-apply-button");
    await delay(getRandomDelay(1000, 2000));
    
    const applyClicked = await page.evaluate(() => {
      const applyBtn = document.querySelector(".multi-apply-button");
      if (applyBtn) {
        applyBtn.click();
        return true;
      }
      return false;
    });
    
    if (applyClicked) {
      await delay(getRandomDelay(2000, 4000));
    }
    
    return applyClicked;
  } catch (error) {
    console.log("Apply button interaction failed:", error.message);
    return false;
  }
}

/**
 * Generates AI response for chatbot questions
 * @param {string} chatbotContent - The chatbot question content
 * @param {OpenAI} client - OpenAI client instance
 * @returns {string} Generated response
 */

async function generateAIResponse(chatbotContent, client) {
  try {
    const completion = await client.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content: `You are helping write professional responses to job application chatbot questions. 
          Be honest, concise, and professional. If asked about skills you don't have, be truthful but show willingness to learn.`
        },
        {
          role: "user",
          content: `Profile:
- Role: ${userProfile.role}
- Experience: ${userProfile.experience} years
- Location: ${userProfile.location}
- Open to relocation: ${userProfile.relocate ? 'Yes' : 'No'}
- Java experience: ${userProfile.javaExperience} years
- Python experience: ${userProfile.pythonExperience} years

Chatbot Question: ${chatbotContent}

Provide a professional, honest response (max 100 words):`
        }
      ],
      max_tokens: 150,
      temperature: 0.7
    });

    return completion.choices[0].message.content.trim();
  } catch (error) {
    console.error("OpenAI API Error:", error);
    return "I am interested in this position and believe my experience aligns well with the requirements.";
  }
}

/**
 * Generates AI response for chatbot questions as a query selector
 * @param {string} chatbotContent - The chatbot question HTML content
 * @param {OpenAI} client - OpenAI client instance
 * @returns {string} JavaScript query selector to choose the correct option
 */
async function generateChatBotAIResponse(chatbotContent, client) {
  try {
    const completion = await client.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content: `You are helping automate interactions with a job application chatbot. 
You will be given the chatbot's HTML content containing the question and possible answers. 
Analyze the HTML and output a JavaScript statement that selects the correct answer option. 
Use document.querySelector or similar methods, and ensure the selector targets the right button, link, or input.`
        },
        {
          role: "user",
          content: `Profile:I’m a Male MERN Stack Developer from Kota, Rajasthan with 4 years of experience, currently earning ₹6 Lakh per annum and 
          seeking a remote position (preferred) or an opportunity anywhere with an expected CTC of ₹8 Lakh; 
          I have no experience in Java or Python and am open to relocating.

          Is case of textbox, do proper focus and then write
          
          Here is the chatbot question's HTML content:

${chatbotContent}

Write a JavaScript query selector that selects the correct answer option based on the question. 
Provide only the query selector statement (do not add explanations or other text).`
        }
      ],
      max_tokens: 100,
      temperature: 0.3
    });

    return completion.choices[0].message.content.trim();
  } catch (error) {
    console.error("OpenAI API Error:", error);
    return `document.querySelector('button')`;
  }
}

/**
 * Handles chatbot interaction if present
 * @param {Page} page - Puppeteer page instance
 * @param {OpenAI} client - OpenAI client instance
 */
async function handleChatbotInteraction(page, client) {
  try {
    console.log("🤖 Waiting for chatbot...");
    await page.waitForSelector(".chatbot_MessageContainer", { 
      timeout: config.timeout 
    });

    const chatbotContent = await page.$eval(
      ".chatbot_MessageContainer ul li:last-child",
      (el) => el.innerText
    );
    
    const replyContent = await page.$eval(
      ".chatbot_MessageContainer ul + div",
      (el) => el.innerHTML
    );

    const QuestionString = `Question - ${chatbotContent} Options - ${replyContent}`
    let type = ""
    if(replyContent.includes("radio")){
      type = "radio"
    }else if()
    // const latestMessage = document.querySelector('.chatbot_MessageContainer ul li:last-child');

    // const firstDivAfterUl = document.querySelector('.chatbot_MessageContainer ul + div');

    console.log("❓ Chatbot question detected");
    console.log(QuestionString)
    let query = await generateChatBotAIResponse(QuestionString, client);
    console.log(query)
    query = query.replace(/^```(?:javascript)?\s*/, "").replace(/\s*```$/, "");

    console.log("🧩 Executing chatbot response...");
    
    // Add human-like delay before responding
    await delay(getRandomDelay(2000, 5000));

    await page.evaluate((query) => {
      try {
        const element = eval(query);
        if (element) {
          element.click();
        }
      } catch (e) {
        console.log("Query execution failed:", e);
      }
    }, query);


    const SendButton = document.querySelector(".sendMsg")
    // send Message 
      await page.evaluate((SendButton) => {
      try {
        const element = eval(SendButton);
        if (element) {
          element.click();
        }
      } catch (e) {
        console.log("SendButton execution failed:", e);
      }
    }, SendButton);

    console.log("✅ Chatbot response submitted");

  } catch (error) {
    console.log("⚠️ No chatbot interaction required or timeout occurred.");
  }
}

/**
 * Main application function
 */
async function runJobApplication(type) {
  let browser;
  
  try {
    validateApiKey();
    const client = createOpenAIClient();
    
    const { browser: browserInstance, page } = await initializeBrowser();
    browser = browserInstance;
    
    await navigateToJobsPage(page, type);
    await waitForJobsList(page);
    
    const { clickedCount, jobDetails } = await findAndSelectSuitableJobs(page);
    
    if (clickedCount === 0) {
      console.log("❌ No suitable jobs found matching criteria.");
      return;
    }
    
    displaySelectedJobs(jobDetails);
    
    // Human-like pause before applying
    await delay(getRandomDelay(3000, 6000));
    
    const applyClicked = await clickApplyButton(page);
    
    if (!applyClicked) {
      console.log("⚠️ Apply button not found.");
      return;
    }
    
    await handleChatbotInteraction(page, client);
    
    console.log("🎉 Application process completed!");
    console.log("💡 Browser left open for manual review.");
    
    await saveCookies(page);
    
  } catch (error) {
    console.error("❌ Error occurred:", error.message);
  } finally {
    console.log("🔍 Please review the applications manually before closing.");
  }
}

// Run the application
(async () => {

  await runJobApplication("Applies");

})();