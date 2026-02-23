package utilities;

import com.microsoft.playwright.*;
import io.qameta.allure.Step;
import org.json.JSONArray;
import org.testng.annotations.BeforeSuite;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import java.awt.*;
import java.io.FileInputStream;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Paths;
import java.util.Properties;
import org.json.JSONObject;

/**
 * The PlaywrightUtility class represents a collection of reusable functions.
 * This class provides a set of helper methods to streamline interactions with the different browsers,
 * It includes generic methods and can be used as a functions for other classes.
 * Note - This class is extend for Every Test and Page class.
 * @author Sushmita Gaikar
 * @since 2024
 */
public class playwrightUtility {

    String customerConfigPath = "./src/main/resources/customerConfig.json";
    String mainConfigPath = "./src/main/resources/config.properties";
    String eventAPI = "/api/v1/event";

    protected Page page1;
    protected Page page2;
    Playwright playwright;
    Browser browser;
    public BrowserContext browserContext;
    private static final Logger logger = LoggerFactory.getLogger(playwrightUtility.class);

    public static FileInputStream fis;
    public static FileInputStream data;
    public static Properties prop;
    public static String browserType;
    public static String password;
    public static boolean headless;
    public static String appURL;
    public static String HTML5URL;

    public static String NSUserId;
    public static String NSAPIKey;
    public static String NSIdentifier;
    public static String NSName;
    public static String RTOTEJid;
    public static String RTOTEPayload;

    static int screenWidth = 0;
    static int screenHeight = 0;
    String eventResponseBody = null;
    public static String websocketMsgEpp;
    public static String wsBannerData;
    public static String useCaseName;

    public static JSONArray eventPayloadArray = new JSONArray();
    String eventPayload;
    public static String profileId;

    String userID = "//input[@data-dojo-attach-point='userid']";
    String pwd = "//input[@data-dojo-attach-point='passwd']";
    String loginBtn = "//div[@data-dojo-attach-point='_onLoginBtn']";


    @Step("Setup HTML5 App")
    public Page setupHTML5App() {
        playwright = Playwright.create();
        switch (browserType) {
            case "chrome":
                browser = playwright.chromium().launch(new BrowserType.LaunchOptions().setChannel("chrome").setHeadless(headless));
                break;
            case "chromium":
                browser = playwright.chromium().launch(new BrowserType.LaunchOptions().setHeadless(headless));
            case "firefox":
                browser = playwright.firefox().launch(new BrowserType.LaunchOptions().setHeadless(headless));
                break;
            case "safari":
                browser = playwright.webkit().launch(new BrowserType.LaunchOptions().setHeadless(headless));
                break;
            default:
                break;
        }
        Dimension screenSize = Toolkit.getDefaultToolkit().getScreenSize();
        screenWidth = (int) screenSize.getWidth();
        screenHeight = (int) screenSize.getHeight();
        browserContext = browser.newContext(new Browser.NewContextOptions().setViewportSize(screenWidth, screenHeight));
        page1 = browserContext.newPage();
        addEventListener();
        addWSListener();
        page1.navigate(HTML5URL);
        return page1;
    }
    @Step("Open c3")
    public void openc3() {
        page2 = browserContext.newPage();
        page2.navigate(appURL);
    }

    @Step("Login")
    public synchronized void login() {
        page2.locator(userID).fill(NSUserId);
        page2.locator(pwd).fill(password);
        page2.locator(loginBtn).click();
    }

    @Step("Read Config file")
    public synchronized void readConfigFile(String path) throws IOException {
        fis = new FileInputStream(path);
        prop = new Properties();
        prop.load(fis);
    }

    @BeforeSuite
    @Step("Before Suite - Set Properties")
    protected synchronized void setProperties() throws IOException {
        readConfigFile(mainConfigPath);
        browserType = prop.getProperty("browserName");
        headless = Boolean.parseBoolean(prop.getProperty("headless"));
        appURL = prop.getProperty("AppURL");
        HTML5URL = prop.getProperty("HTML5URL");
        password = prop.getProperty("password");

    }


    @Step("Fetch and Store NS config in utility")
    protected synchronized void fetchAndStoreCustomerConfigs(String key) throws IOException {
        String content = new String(Files.readAllBytes(Paths.get(customerConfigPath)));
        JSONObject jsonObject = new JSONObject(content);
        JSONObject ns = jsonObject.getJSONObject(key);
        NSAPIKey = ns.getString("APIKey");
        NSIdentifier = ns.getString("Identifier");
        NSUserId = ns.getString("userId");
        NSName = ns.getString("namespace");
        RTOTEJid = ns.getString("RTOTEJid");
        RTOTEPayload = ns.getString("RTOTEPayload");
        useCaseName = ns.getString("useCaseName");
    }


    @Step("Add Event Listener")
    public synchronized void addEventListener()  {
        // Add listener to capture network requests
        page1.onRequest(request -> {
            if (request.url().contains(eventAPI)) {
                eventResponseBody = request.postData();
                try {
                    JSONArray jsonArray = new JSONArray(eventResponseBody);
                    eventPayloadArray.put(jsonArray);
                }catch (Exception e) {
                    logger.error("An error occurred: ", e);
                }
            }
        });
    }

    @Step("Add WebSocket Listener")
    public synchronized void addWSListener(){
        page1.onWebSocket(ws -> {
            ws.onFrameReceived(frameData ->{
                if(frameData.text().contains("eppLabel")){
                    websocketMsgEpp = frameData.text();
                }if(frameData.text().contains("group")){
                    wsBannerData = frameData.text();
                }
            });
        });
        }

    @Step("Check event fired or not")
    public synchronized boolean checkEventFiredOrNot(String expectedEvent) {
        eventPayload=null;
            for (int i = 0; i < eventPayloadArray.length(); i++) {
                JSONArray innerArray = eventPayloadArray.getJSONArray(i);
                // Loop through each JSONObject in the inner JSONArray
                for (int j = 0; j < innerArray.length(); j++) {
                    JSONObject jsonObject = innerArray.getJSONObject(j);
                    if (jsonObject.getString("event").equals(expectedEvent) && jsonObject.getString("profileId").equals(profileId)) {
                        eventPayload = String.valueOf(jsonObject);
//                        System.out.println(profileId + " : " +eventPayload);
                        return true;
                    }
                }
            }
        return false;
    }

    @Step("Is Element Present")
    public synchronized boolean isElementPresent(String div){
        Locator el = page1.locator(div);
        if (el.count() > 0) {
            return true;
        } else {
            return false;
        }
    }


    @Step("Close Browser")
    public synchronized void tearDown() {
        page1.context().browser().close();
//        page1.pause();
//        page2.context().browser().close();
    }
}
