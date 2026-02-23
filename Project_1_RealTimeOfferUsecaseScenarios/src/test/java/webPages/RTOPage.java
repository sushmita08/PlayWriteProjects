package webPages;
import com.microsoft.playwright.Locator;
import com.microsoft.playwright.Page;
import com.microsoft.playwright.options.SelectOption;
import org.json.JSONObject;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import utilities.playwrightUtility;
import io.qameta.allure.Step;
import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.List;
import java.util.Map;
import java.util.Objects;

public class RTOPage extends playwrightUtility{
    private static final Logger logger = LoggerFactory.getLogger(playwrightUtility.class);
    static String loginCookie;


    public RTOPage(Page page1, Page page2){
        this.page1 = page1;
        this.page2 = page2;
    }

    //Define required Locators
    public String identifier="input[id='NSIdentifier']";
    public String addAPIKey = "input[id='NSAPIKey']";
    public String nextClick = "button.add-to-cart-button";
    public String categoryClick = "select#categories";
    public String productClick = "#productContainer > #card1";
    public String skuClick = "select.productColour";
    public String RTOOffer = ".z1-banner-title";
    String landingPage = ".sign_in_up a";

//Start defining the methods
@Step("Initilize NS API")
public synchronized void backToLandingPage()  {
    page1.waitForTimeout(2000);
    Locator anchors = page1.locator(landingPage);
    for (int i = 0; i < anchors.count(); i++) {
        if(anchors.nth(i).innerText().equals("Landing")){
            anchors.nth(i).click();
        }
    }
}
    @Step("Initilize NS API")
    public synchronized void initlizeNSAPI()  {
        page1.locator(identifier).fill(NSIdentifier);
        page1.locator(addAPIKey).fill(NSAPIKey);
        page1.locator(nextClick).click();
        page1.waitForTimeout(10000);
        String connectData = (String) page1.evaluate("() => localStorage.getItem('z1_connectData')");
        JSONObject jsonObject = new JSONObject(connectData);
        profileId = (String) jsonObject.get("profileId");
    }
    @Step("Navigate to Category page and Check event")
    public synchronized Boolean navigateAndCheckCategory(String event){
        addEventListener();
        page1.locator(categoryClick).click();
        page1.selectOption(categoryClick, new SelectOption().setIndex(1));
        page1.waitForTimeout(5000);
        return checkEventFiredOrNot(event);
    }
    @Step("Navigate to Product page and Check event")
    public synchronized Boolean navigateAndCheckProduct(String event){
        addEventListener();
        page1.locator(productClick).click();
        page1.waitForTimeout(5000);
        return checkEventFiredOrNot(event);
    }
    @Step("Navigate to Select SKU and Check event")
    public synchronized Boolean navigateAndCheckSKU(String event) {
        addEventListener();
        page1.locator(skuClick).click();
        page1.selectOption(skuClick, new SelectOption().setIndex(1));
        page1.waitForTimeout(5000);
        return checkEventFiredOrNot(event);
    }
    @Step("API Setup for Post Method")
    private static String getMethodAPI(String apiURL) {
        String profileDataRes = "";
        try {
            URL obj = new URL(apiURL);

            // Open a connection to the URL
            HttpURLConnection connection = (HttpURLConnection) obj.openConnection();
            // Set the request method to GET
            connection.setRequestMethod("GET");
            // Optional: Set request headers (if needed)
            connection.setRequestProperty("User-Agent", "Mozilla/5.0");
            connection.setRequestProperty("Accept", "application/json");
            connection.setRequestProperty("Cookie", loginCookie);

            // Get the response code
            int responseCode = connection.getResponseCode();

            // If the response code is 200 (OK), read and print the response
            if (responseCode == HttpURLConnection.HTTP_OK) { // Success
                BufferedReader in = new BufferedReader(new InputStreamReader(connection.getInputStream()));
                String inputLine;
                StringBuilder response = new StringBuilder();

                while ((inputLine = in.readLine()) != null) {
                    response.append(inputLine);
                }
                in.close();

                // Print the response
                profileDataRes = response.toString();

            }
        } catch (Exception e) {
            logger.error("An error occurred in getMethodAPI: ", e);
        }
        return profileDataRes;
    }
    @Step("API Setup for Post Method")
    private static void postMethodAPI(String APIName, String apiURL, String jsonInputString) {
        try {
            URL url = new URL(apiURL);
            HttpURLConnection connection = (HttpURLConnection) url.openConnection();
            connection.setRequestMethod("POST");
            connection.setRequestProperty("Content-Type", "text/plain;charset=iso-8859-1");
            connection.setRequestProperty("User-Agent", "PostmanRuntime/7.42.0");
            connection.setRequestProperty("Cookie", loginCookie);
            connection.setDoOutput(true);

            // JSON Payload
            try (OutputStream os = connection.getOutputStream()) {
                byte[] input = jsonInputString.getBytes("utf-8");
                os.write(input, 0, input.length);
            }

            int responseCode = connection.getResponseCode();
            if(Objects.equals(APIName, "login") && responseCode == HttpURLConnection.HTTP_OK){
                Map<String, List<String>> header = connection.getHeaderFields();
                loginCookie = header.get("Set-Cookie").toString().replace("[", "").replace("]", "");
                }

        }
        catch (Exception e) {
        logger.error("An error occurred in postMethodAPI: ", e);
    }
    }
    @Step("Get Profile Details")
    public synchronized String getProfileDetails(){
        String url = appURL+"/data/profile/detail?namespace="+NSName+"&pid="+profileId;
        return getMethodAPI(url);
    }

    @Step("Check RTO_issuance in profile info")
    public synchronized boolean verifyRTO_issuance(String ucName, String group){
        String profileData = getProfileDetails();
        JSONObject data = new JSONObject(profileData);
        JSONObject rto_issuance = new JSONObject(data.getString("rto_issuance"));
        return rto_issuance.getString("rto_name").equals(ucName) && rto_issuance.getString("group").equals(group);
    }


    @Step("Login C3")
    public synchronized void loginC3(){
            String url = appURL.replace("/c3", "") + "/login?namespace="+NSName + "&qa=true";
            String requestPayload = "{\"userid\":\"" + NSUserId + "\",\"password\":\"" + password + "\"}";
        postMethodAPI("login",url,requestPayload);
    }
    @Step("Update TE for QA Control test and control group")
    public synchronized void updateTEQAControl(String targetProfileId, String controlProfileId){
        String url =appURL +"/data/campaign/update?namespace="+NSName+"&jid="+RTOTEJid+"&qa=true"; // Replace with the API URL
        String requestPayload = RTOTEPayload
                .replace("targetProfileId", targetProfileId)
                .replace("controlProfileId", controlProfileId);
        postMethodAPI("",url,requestPayload);
        publishTE();
    }

    @Step("Publish TE")
    public synchronized void publishTE(){
            String url = appURL +"/data/campaign/publish?namespace=" + NSName+ "&jid="+RTOTEJid; // Replace with the API URL
        postMethodAPI( "",url,"");
    }
    @Step("Navigate to Select SKU and Check event")
    public synchronized Boolean navigateAndCheckAddToCart(String event) {
        page1.locator(nextClick).click();
        page1.waitForTimeout(5000);
        return checkEventFiredOrNot(event);
    }
    @Step("Check event fired or not")
    public synchronized boolean checkEPPLabel(String expectedLabel){
        JSONObject jsonObject = new JSONObject(websocketMsgEpp);
        String message = jsonObject.getString("message");  // This is another JSON string
        JSONObject messageObject = new JSONObject(message);
        String eppLabel = messageObject.getString("eppLabel");
        return Objects.equals(eppLabel, expectedLabel);
    }
    @Step("Check RTO Offer")
    public synchronized Boolean checkRTOOffer() {
        page1.waitForTimeout(5000);
        return isElementPresent(RTOOffer);
    }
    @Step("Check RTO Offer")
    public synchronized boolean checkRTOGroup(String group) {
    page1.waitForTimeout(2000);
        JSONObject jsonObject = new JSONObject(wsBannerData);
        String message = jsonObject.getString("message");
        return message.contains(group);
    }
}
