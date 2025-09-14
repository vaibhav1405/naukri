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
  gender: "Male"
};

// Configuration
const config = {
  maxApplications: 3,
  delayBetweenActions: 2000,
  timeout: 15000
};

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
 * Initializes browser and page with Brave
 * @returns {Object} Browser instance and page
 */
async function initializeBrowser() {
  console.log("🚀 Starting job application process with Brave browser...");
  
  try {
    const bravePath = getBravePath();
    
    const browser = await puppeteer.launch({
      executablePath: bravePath,
      headless: false,
      defaultViewport: null,
      args: [
        '--start-maximized',
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--disable-dev-shm-usage',
        '--disable-accelerated-2d-canvas',
        '--no-first-run',
        '--no-zygote',
        '--disable-gpu',
        '--disable-web-security',
        '--disable-features=VizDisplayCompositor'
      ]
    });
    
    const page = await browser.newPage();
    
    // Set user agent to avoid detection
    await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36');
    
    // Set viewport
    await page.setViewport({ width: 1920, height: 1080 });
    
    return { browser, page };
  } catch (error) {
    console.error("❌ Error initializing Brave browser:", error.message);
    console.log("💡 Make sure Brave browser is installed and the path is correct.");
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
 * Navigates to Naukri jobs page with cookies
 * @param {Page} page - Puppeteer page instance
 * @param {string} type - Tab type to navigate to
 */
async function navigateToJobsPage(page, type) {
  try {
    console.log("📍 Starting navigation to Naukri.com...");
    
    // Go to main page first
    console.log("🔄 Loading main page...");
    await page.goto("https://www.naukri.com", { 
      waitUntil: "networkidle2",
      timeout: 30000
    });
    console.log("✅ Main page loaded successfully");
    
    // Load cookies
    console.log("🍪 Loading cookies...");
    await loadCookies(page);
    console.log("✅ Cookies loaded successfully");
    
    // Navigate to jobs page with cookies applied
    console.log("🔄 Navigating to recommended jobs page...");
    await page.goto("https://www.naukri.com/mnjuser/recommendedjobs", { 
      waitUntil: "networkidle2",
      timeout: 30000
    });
    console.log("✅ Recommended jobs page loaded successfully");
    
    // Wait for initial page load
    await delay(config.delayBetweenActions);
    
    // Handle tab navigation after page loads
    if (type) {
      console.log(`🔍 Looking for tab: ${type}`);
      
      // Wait for tab elements to be present in DOM
      try {
        await page.waitForSelector(".tab-list-item", { 
          visible: true, 
          timeout: 10000 
        });
        console.log("✅ Tab elements are now visible");
      } catch (error) {
        console.log("❌ Tab elements not found within 10 seconds:", error.message);
        return;
      }

      // Additional wait to ensure all tabs are rendered
      await delay(2000);

      if (type === "Applies") {
        console.log("🔄 Attempting to click 'Applies' tab...");
        
        const clicked = await page.evaluate(() => {
          const tabs = Array.from(document.querySelectorAll(".tab-list-item"));
          console.log(`Found ${tabs.length} tab elements`);
          
          tabs.forEach((tab, index) => {
            console.log(`Tab ${index}: "${tab.textContent.trim()}"`);
          });
          
          const appliesTab = tabs.find(div => div.textContent.includes("Applies"));
          
          if (appliesTab) {
            appliesTab.click();
            console.log("Clicked on 'Applies' tab");
            return true;
          } else {
            console.log("No 'Applies' tab found in available tabs");
            return false;
          }
        });

        if (clicked) {
          console.log("✅ Successfully clicked 'Applies' tab");
        } else {
          console.log("❌ Failed to click 'Applies' tab");
        }

      } else if (type === "Preferences") {
        console.log("🔄 Attempting to click 'Preferences' tab...");
        
        const clicked = await page.evaluate(() => {
          const tabs = Array.from(document.querySelectorAll(".tab-list-item"));
          console.log(`Found ${tabs.length} tab elements`);
          
          tabs.forEach((tab, index) => {
            console.log(`Tab ${index}: "${tab.textContent.trim()}"`);
          });
          
          const preferencesTab = tabs.find(div => div.textContent.includes("Preferences"));
          
          if (preferencesTab) {
            preferencesTab.click();
            console.log("Clicked on 'Preferences' tab");
            return true;
          } else {
            console.log("No 'Preferences' tab found in available tabs");
            return false;
          }
        });

        if (clicked) {
          console.log("✅ Successfully clicked 'Preferences' tab");
        } else {
          console.log("❌ Failed to click 'Preferences' tab");
        }

      } else if (type === "You") {
        console.log("🔄 Attempting to click 'You might like' tab...");
        
        const clicked = await page.evaluate(() => {
          const tabs = Array.from(document.querySelectorAll(".tab-list-item"));
          console.log(`Found ${tabs.length} tab elements`);
          
          tabs.forEach((tab, index) => {
            console.log(`Tab ${index}: "${tab.textContent.trim()}"`);
          });
          
          const youTab = tabs.find(div => 
            div.textContent.includes("You might like") || 
            div.textContent.includes("You")
          );
          
          if (youTab) {
            youTab.click();
            console.log("Clicked on 'You might like' tab");
            return true;
          } else {
            console.log("No 'You might like' tab found in available tabs");
            return false;
          }
        });

        if (clicked) {
          console.log("✅ Successfully clicked 'You might like' tab");
        } else {
          console.log("❌ Failed to click 'You might like' tab");
        }

      } else {
        console.log(`⚠️  Unknown tab type: ${type}`);
      }

      // Wait for tab content to load after clicking
      console.log("⏳ Waiting for tab content to load...");
      await delay(config.delayBetweenActions);
      
      // Wait for any potential page updates after tab click
      try {
        await page.waitForLoadState?.('networkidle') || await delay(2000);
        console.log("✅ Tab content loaded successfully");
      } catch (error) {
        console.log("⚠️  Tab content load timeout (continuing anyway):", error.message);
      }
    }

    console.log("🎉 Navigation completed successfully");
    
  } catch (error) {
    console.error("❌ Error during navigation:", error.message);
    console.error("Stack trace:", error.stack);
    throw error;
  }
}

/**
 * Waits for jobs list to load
 * @param {Page} page - Puppeteer page instance
 * @throws {Error} If jobs list doesn't load
 */
async function waitForJobsList(page) {
  try {
    await page.waitForSelector(".list article", { timeout: config.timeout });
  } catch (error) {
    throw new Error("Jobs list not found. Please check if you're logged in.");
  }
}

/**
 * Finds and selects suitable jobs based on criteria
 * @param {Page} page - Puppeteer page instance
 * @returns {Object} Object containing clicked count and job details
 */
async function findAndSelectSuitableJobs(page) {
  console.log("🔍 Searching for suitable jobs...");
  
  const result = await page.evaluate((maxApplications) => {
    const jobs = document.querySelectorAll(".list article");
    let clickedCount = 0;
    const jobDetails = [];

    for (const job of jobs) {
      if (clickedCount >= maxApplications) break;

      const expEl = job.querySelector(".experience");
      const titleEl = job.querySelector(".title");
      
      if (!expEl || !titleEl) continue;

      const expText = expEl.textContent.trim();
      const title = titleEl.textContent.trim();
      const match = expText.match(/(\d+)\s*-\s*(\d+)/);
      
      if (!match) continue;

      const minExp = parseInt(match[1], 10);
      const maxExp = parseInt(match[2], 10);

      // More selective criteria
      if (minExp <= 4 && maxExp >= 3) {
        const checkbox = job.querySelector(".naukicon-ot-checkbox");
        if (checkbox && !checkbox.checked) {
          checkbox.click();
          clickedCount++;
          jobDetails.push({ title, experience: expText });
        }
      }
    }

    return { clickedCount, jobDetails };
  }, config.maxApplications);
  
  return result;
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
 * Clicks the apply button
 * @param {Page} page - Puppeteer page instance
 * @returns {boolean} Whether apply button was clicked successfully
 */
async function clickApplyButton(page) {
  console.log("📤 Clicking apply button...");
  
  const applyClicked = await page.evaluate(() => {
    const applyBtn = document.querySelector(".multi-apply-button");
    if (applyBtn) {
      applyBtn.click();
      return true;
    }
    return false;
  });
  
  return applyClicked;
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
          content: `Here is the chatbot question's HTML content:

${chatbotContent}

Write a deep using id or class JavaScript query selector that selects the correct answer option based on the question. 
Provide only the query (do not add explanations or other text).`
        }
      ],
      max_tokens: 100,
      temperature: 0.3
    });

    return completion.choices[0].message.content.trim();
  } catch (error) {
    console.error("OpenAI API Error:", error);
    return `document.querySelector('button')`; // fallback query
  }
}


/**
 * Handles chatbot interaction if present
 * @param {Page} page - Puppeteer page instance
 * @param {OpenAI} client - OpenAI client instance
 */

// async function handleChatbotInteraction(page, client) {
//   try {
//     console.log("🤖 Waiting for chatbot...");
//     await page.waitForSelector(".chatbot_MessageContainer", { 
//       timeout: config.timeout 
//     });

//     const chatbotContent = await page.$eval(
//       ".chatbot_MessageContainer",
//       (el) => el.innerText
//     );

//     console.log("❓ Chatbot question:", chatbotContent);

//     const response = await generateAIResponse(chatbotContent, client);
//     console.log("💬 Generated response:", response);

//     await sendChatbotResponse(page, response);

//   } catch (error) {
//     console.log("⚠️ No chatbot interaction required or timeout occurred.");
//   }
// }
async function handleChatbotInteraction(page, client) {
  try {
    console.log("🤖 Waiting for chatbot...");
    await page.waitForSelector(".chatbot_MessageContainer", { 
      timeout: config.timeout 
    });

    const chatbotContent = await page.$eval(
      ".chatbot_MessageContainer",
      (el) => el.innerHTML
    );

    console.log("❓ Chatbot question HTML:", chatbotContent);

    let query = await generateChatBotAIResponse(chatbotContent, client);
query = query.replace(/^```(?:javascript)?\s*/, "").replace(/\s*```$/, "");

    console.log("🧩 Query to select option:", query);

    await page.evaluate((query) => {
      eval(query);
    }, query);

  } catch (error) {
    console.log("⚠️ No chatbot interaction required or timeout occurred.");
  }
}

//   document.querySelector('.chatbot_MessageContainer input[type="radio"][id="Yes"]');
/**
 * Sends response to chatbot
 * @param {Page} page - Puppeteer page instance
 * @param {string} response - Response to send
 */
async function sendChatbotResponse(page, response) {
  const inputSelector = "textarea#chatbotInput";
  
  if (await page.$(inputSelector)) {
    await page.type(inputSelector, response, { delay: 50 });
    
    await delay(1000); // Brief pause before sending
    
    const sendBtn = await page.$("#sendBtn");
    if (sendBtn) {
      await sendBtn.click();
      console.log("✅ Response sent successfully!");
    }
  } else {
    console.log("⚠️ Could not find chatbot input field.");
  }
}

/**
 * Main application function
 */
async function runJobApplication(type) {
  let browser;
  
  try {
    // Validate prerequisites
    validateApiKey();
    const client = createOpenAIClient();
    
    // Initialize browser
    const { browser: browserInstance, page } = await initializeBrowser();
    browser = browserInstance;
    
    // Navigate to jobs page
    await navigateToJobsPage(page, type);
    
    // Wait for jobs to load
    await waitForJobsList(page);
    
    // Find and select suitable jobs
    const { clickedCount, jobDetails } = await findAndSelectSuitableJobs(page);
    
    if (clickedCount === 0) {
      console.log("❌ No suitable jobs found matching criteria.");
      return;
    }
    
    displaySelectedJobs(jobDetails);
    
    await delay(config.delayBetweenActions);
    
    // Uncomment these lines to enable apply button clicking and chatbot interaction
    const applyClicked = await clickApplyButton(page);
    // 
    if (!applyClicked) {
      console.log("⚠️ Apply button not found.");
      return;
    }
    
    await handleChatbotInteraction(page, client);
    
    console.log("🎉 Application process completed!");
    console.log("💡 Browser left open for manual review.");
    
    // Save cookies for future sessions
    await saveCookies(page);
    
  } catch (error) {
    console.error("❌ Error occurred:", error.message);
  } finally {
    // Don't close browser automatically - let user review
    console.log("🔍 Please review the applications manually before closing.");
  }
}

// Run the application
(async () => {
  await runJobApplication("You");
})();