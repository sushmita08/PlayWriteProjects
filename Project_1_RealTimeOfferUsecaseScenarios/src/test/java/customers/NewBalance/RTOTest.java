package customers.NewBalance;

import io.qameta.allure.Description;
import io.qameta.allure.Severity;
import io.qameta.allure.SeverityLevel;
import org.testng.Assert;
import org.testng.annotations.AfterClass;
import org.testng.annotations.BeforeClass;
import org.testng.annotations.Test;
import utilities.playwrightUtility;
import webPages.*;
import java.io.IOException;

/**
 * This test class contains automated test cases related to the RTO usecase
 * <p>
 * Create a test method. This method should have @Test annotation. Mention priority, description, enabled, severity.
 * Test method name should be Test ID and in Description it should contain Test case ID and Description
 * Call previously created page object methods in the test method. Do not call page objects.
 * All test methods should start with home dashboard navigation. Assertions should be written here.
 * Create a post condition method and add a @AfterClass annotation. Call closeBrowser() method in it.
 *
 * @author - Sushmita Gaikar
 */

public class RTOTest extends playwrightUtility{
    public RTOPage getRTOPage;


    @BeforeClass(alwaysRun = true)
    public void preCondition() throws IOException {
        setupHTML5App();
        fetchAndStoreCustomerConfigs("newbalance_com");
        getRTOPage = new RTOPage(page1,page2);
    }

    @Test(priority = 1, description = "TC-RTO-0001")
    @Severity(SeverityLevel.NORMAL)
    @Description("TC-RTO-0001 Test Group: Perform 5 Clicks and Set Profile In TE QAControl")
    public void TC_RTO_0001() {
        String[] Events = {"view_home","view_category","view_product","view_sku","add_to_cart"};
        getRTOPage.initlizeNSAPI();
//        System.out.println(profileId);

        //Send 5 clicks
        for(int i=0;i<5;i++){
            if (checkEventFiredOrNot(Events[0])) {
                getRTOPage.loginC3();
                getRTOPage.updateTEQAControl(profileId, "");
                Assert.assertTrue(getRTOPage.navigateAndCheckCategory(Events[1]));
                Assert.assertTrue(getRTOPage.navigateAndCheckProduct(Events[2]));
                Assert.assertTrue(getRTOPage.navigateAndCheckSKU(Events[3]));
                Assert.assertTrue(getRTOPage.navigateAndCheckAddToCart(Events[4]));
                page1.waitForTimeout(10000);
                break;
            }else {
                page1.reload();
                page1.waitForTimeout(10000);
            }
        }
    }

    @Test(priority = 2, description = "TC-RTO-0002")
    @Severity(SeverityLevel.NORMAL)
    @Description("TC-RTO-0002 Test Group: Verify pipeline triggered or not and verify epp label")
    public void TC_RTO_0002() {
        Assert.assertTrue(getRTOPage.checkEPPLabel("OTF"));
    }

    @Test(priority = 3, description = "TC-RTO-0003")
    @Severity(SeverityLevel.NORMAL)
    @Description("TC-RTO-0003 Test Group: Verify User Group by checking websocket data")
    public void TC_RTO_0003() {
        Assert.assertTrue(getRTOPage.checkRTOGroup("Test"));
    }

    @Test(priority = 4, description = "TC-RTO-0004")
    @Severity(SeverityLevel.NORMAL)
    @Description("TC-RTO-0004 Test Group: Check RTO offer on UI")
    public void TC_RTO_0004() {
        Assert.assertTrue(getRTOPage.checkRTOOffer());
    }

    @Test(priority = 5, description = "TC-RTO-0005")
    @Severity(SeverityLevel.NORMAL)
    @Description("TC-RTO-0005 Test Group: Verify RTO_Issuance in profile Details")
    public void TC_RTO_0005() {
        Assert.assertTrue(getRTOPage.verifyRTO_issuance(useCaseName,"Test"));
    }

    @Test(priority = 6, description = "TC-RTO-0006")
    @Severity(SeverityLevel.NORMAL)
    @Description("TC-RTO-0006 Control Group: Perform 5 Clicks and Set Profile In TE QAControl")
    public void TC_RTO_0006() {
        String[] Events = {"view_home","view_category","view_product","view_sku","add_to_cart"};
        getRTOPage.backToLandingPage();
        page1.waitForTimeout(3000);
        getRTOPage.initlizeNSAPI();
//        System.out.println(profileId);

        //Send 5 clicks
        for(int i=0;i<5;i++){
            if (checkEventFiredOrNot(Events[0])) {
                getRTOPage.updateTEQAControl("", profileId);
                Assert.assertTrue(getRTOPage.navigateAndCheckCategory(Events[1]));
                Assert.assertTrue(getRTOPage.navigateAndCheckProduct(Events[2]));
                Assert.assertTrue(getRTOPage.navigateAndCheckSKU(Events[3]));
                Assert.assertTrue(getRTOPage.navigateAndCheckAddToCart(Events[4]));
                page1.waitForTimeout(10000);
                break;
            }else {
                page1.reload();
                page1.waitForTimeout(10000);
            }
        }
    }

    @Test(priority = 7, description = "TC-RTO-0007")
    @Severity(SeverityLevel.NORMAL)
    @Description("TC-RTO-0007 Control Group: Verify pipeline triggered or not and verify epp label")
    public void TC_RTO_0007() {
        Assert.assertTrue(getRTOPage.checkEPPLabel("OTF"));
    }

    @Test(priority = 8, description = "TC-RTO-0008")
    @Severity(SeverityLevel.NORMAL)
    @Description("TC-RTO-0008 Control Group: Verify User Group by checking websocket data")
    public void TC_RTO_0008() {
        Assert.assertTrue(getRTOPage.checkRTOGroup("Control"));
    }

    @Test(priority = 9, description = "TC-RTO-0009")
    @Severity(SeverityLevel.NORMAL)
    @Description("TC-RTO-0009 Control Group: Verify RTO_Issuance in profile Details")
    public void TC_RTO_0009() {
        Assert.assertTrue(getRTOPage.verifyRTO_issuance(useCaseName,"Control"));
    }

    @AfterClass(alwaysRun = true)
    public void postCondition() {
        tearDown();
    }


}
